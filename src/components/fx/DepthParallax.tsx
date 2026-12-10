"use client";

import { useEffect, useRef } from "react";
import { createQuad } from "@/lib/gl";
import { drawMark } from "@/lib/mark";
import { dpr, isCoarse, loadImage, pointer, reducedMotion, useInView, useLoop } from "@/lib/motion";
import { useLang } from "../Providers";

const FRAG = `
uniform sampler2D uImg, uDepth;
uniform vec2 uMouse, uRes, uImgRes;
uniform float uStr;
vec2 cover(vec2 uv){
  float ra = uRes.x / uRes.y, ri = uImgRes.x / uImgRes.y;
  vec2 s = ra > ri ? vec2(1.0, ri / ra) : vec2(ra / ri, 1.0);
  return (uv - 0.5) * s * 0.94 + 0.5;
}
void main(){
  vec2 uv = cover(vUv);
  // a few steps of parallax occlusion keep edges clean
  vec2 o = vec2(0.0);
  for (int i = 0; i < 4; i++) {
    float d = texture2D(uDepth, uv + o).r;
    o = uMouse * (d - 0.4) * uStr;
  }
  vec4 c = texture2D(uImg, uv + o);
  float vig = smoothstep(1.2, 0.35, length((vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0)));
  gl_FragColor = vec4(c.rgb * (0.55 + 0.45 * vig), 1.0);
}`;

type Props = { image?: string; depth?: string; colors: [string, string] };

export default function DepthParallax({ image, depth, colors }: Props) {
  const { t } = useLang();
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const inView = useInView(wrap);
  const draw = useRef<((mx: number, my: number) => void) | null>(null);
  const m = useRef({ x: 0, y: 0, tx: 0, ty: 0, tilt: false });

  useEffect(() => {
    const quad = createQuad(cv.current!, FRAG);
    if (!quad) return;
    let alive = true;
    let cleanup = () => {};
    const { gl } = quad;

    (async () => {
      let img: TexImageSource;
      let dep: TexImageSource;
      let iw: number;
      let ih: number;
      const custom = image && depth ? await Promise.all([loadImage(image), loadImage(depth)]).catch(() => null) : null;
      if (custom) {
        [img, dep] = custom;
        iw = custom[0].naturalWidth;
        ih = custom[0].naturalHeight;
      } else {
        const s = isCoarse() ? 0.6 : 1;
        iw = Math.round(1400 * s);
        ih = Math.round(900 * s);
        img = scene(iw, ih, false, colors);
        dep = scene(iw, ih, true, colors);
      }
      if (!alive) return;
      quad.texture(0, img);
      quad.texture(1, dep);
      gl.uniform1i(quad.uniform("uImg"), 0);
      gl.uniform1i(quad.uniform("uDepth"), 1);
      gl.uniform2f(quad.uniform("uImgRes"), iw, ih);
      gl.uniform1f(quad.uniform("uStr"), 0.045);

      const resize = () => {
        const r = dpr();
        const w = wrap.current!.clientWidth;
        const h = wrap.current!.clientHeight;
        quad.resize(Math.round(w * r), Math.round(h * r));
        gl.uniform2f(quad.uniform("uRes"), w, h);
        draw.current?.(m.current.x, m.current.y);
      };
      draw.current = (mx, my) => {
        gl.uniform2f(quad.uniform("uMouse"), mx, my);
        quad.draw();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(wrap.current!);
      cleanup = () => ro.disconnect();
    })();

    return () => {
      alive = false;
      cleanup();
      draw.current = null;
      quad.destroy();
    };
  }, [image, depth, colors]);

  // Phone tilt
  useEffect(() => {
    if (!isCoarse()) return;
    const on = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      m.current.tilt = true;
      m.current.tx = Math.max(-1, Math.min(1, e.gamma / 25));
      m.current.ty = Math.max(-1, Math.min(1, (e.beta - 45) / 25));
    };
    window.addEventListener("deviceorientation", on);
    return () => window.removeEventListener("deviceorientation", on);
  }, []);

  const askTilt = () => {
    const D = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
    D.requestPermission?.().catch(() => {});
  };

  useLoop(inView, (time) => {
    const s = m.current;
    if (!draw.current) return;
    if (!s.tilt) {
      if (pointer.active && !isCoarse()) {
        s.tx = pointer.x;
        s.ty = -pointer.y;
      } else if (!reducedMotion()) {
        s.tx = Math.sin(time * 0.5) * 0.8;
        s.ty = Math.cos(time * 0.37) * 0.4;
      }
    }
    const nx = s.x + (s.tx - s.x) * 0.08;
    const ny = s.y + (s.ty - s.y) * 0.08;
    if (Math.abs(nx - s.x) + Math.abs(ny - s.y) < 0.0002) return; // nothing moved: skip the frame
    s.x = nx;
    s.y = ny;
    draw.current(s.x, s.tilt ? -s.y : s.y);
  });

  return (
    <div ref={wrap} className="depth" onClick={askTilt}>
      <canvas ref={cv} aria-hidden />
      <span className="depth__hint mono">{t.depth.hint}</span>
      <span className="depth__corner mono">Z-BUFFER · 4 STEP POM</span>
    </div>
  );
}

/** The built-in scene, drawn twice: once in colour, once as a depth map. */
function scene(w: number, h: number, depth: boolean, colors: [string, string]) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const x = c.getContext("2d")!;
  const gray = (v: number) => `rgb(${v * 255},${v * 255},${v * 255})`;
  const hz = h * 0.6;

  // sky
  if (depth) {
    x.fillStyle = "#000";
  } else {
    const g = x.createLinearGradient(0, 0, 0, hz);
    g.addColorStop(0, "#05060b");
    g.addColorStop(1, "#111433");
    x.fillStyle = g;
  }
  x.fillRect(0, 0, w, h);

  // distant planet
  const pr = h * 0.42;
  if (depth) {
    x.fillStyle = gray(0.12);
  } else {
    const g = x.createRadialGradient(w * 0.68, h * 0.3, pr * 0.1, w * 0.62, h * 0.36, pr);
    g.addColorStop(0, colors[1]);
    g.addColorStop(0.7, "#1b1240");
    g.addColorStop(1, "rgba(10,10,30,0)");
    x.fillStyle = g;
  }
  x.beginPath();
  x.arc(w * 0.62, h * 0.36, pr, 0, Math.PI * 2);
  x.fill();

  // stars
  if (!depth) {
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 160; i++) {
      x.fillStyle = `rgba(236,234,228,${rnd() * 0.7})`;
      x.fillRect(rnd() * w, rnd() * hz, 1.5, 1.5);
    }
  }

  // floor
  if (depth) {
    const g = x.createLinearGradient(0, hz, 0, h);
    g.addColorStop(0, gray(0.15));
    g.addColorStop(1, gray(0.95));
    x.fillStyle = g;
    x.fillRect(0, hz, w, h - hz);
  } else {
    const g = x.createLinearGradient(0, hz, 0, h);
    g.addColorStop(0, "#0a0c1c");
    g.addColorStop(1, "#04050a");
    x.fillStyle = g;
    x.fillRect(0, hz, w, h - hz);
    x.strokeStyle = colors[0];
    x.lineWidth = 1.2;
    for (let i = -20; i <= 20; i++) {
      x.globalAlpha = 0.35;
      x.beginPath();
      x.moveTo(w / 2 + i * w * 0.012, hz);
      x.lineTo(w / 2 + i * w * 0.12, h);
      x.stroke();
    }
    for (let j = 1; j < 14; j++) {
      const yy = hz + (h - hz) * Math.pow(j / 14, 1.8);
      x.globalAlpha = 0.12 + (j / 14) * 0.35;
      x.beginPath();
      x.moveTo(0, yy);
      x.lineTo(w, yy);
      x.stroke();
    }
    x.globalAlpha = 1;
  }

  // the mark, standing on the floor
  const ms = h * 0.62;
  if (depth) {
    drawMark(x, w * 0.42, h * 0.5, ms, [gray(0.58), gray(0.66)]);
  } else {
    x.save();
    x.shadowColor = colors[0];
    x.shadowBlur = 60;
    drawMark(x, w * 0.42, h * 0.5, ms, colors);
    x.restore();
    // reflection
    x.save();
    x.globalAlpha = 0.18;
    x.translate(0, h + ms * 0.75);
    x.scale(1, -1);
    drawMark(x, w * 0.42, h * 0.5, ms, colors);
    x.restore();
  }

  // foreground nodes
  const nodes: [number, number, number, number][] = [
    [0.12, 0.78, 0.09, 0.95],
    [0.86, 0.66, 0.065, 0.85],
    [0.74, 0.9, 0.04, 1],
    [0.22, 0.28, 0.035, 0.7],
  ];
  for (const [nx, ny, nr, nd] of nodes) {
    const r = nr * h;
    if (depth) {
      const g = x.createRadialGradient(nx * w, ny * h, 0, nx * w, ny * h, r);
      g.addColorStop(0, gray(nd));
      g.addColorStop(1, gray(nd - 0.12));
      x.fillStyle = g;
    } else {
      const g = x.createRadialGradient(nx * w - r * 0.35, ny * h - r * 0.4, r * 0.05, nx * w, ny * h, r);
      g.addColorStop(0, "#dfe6ff");
      g.addColorStop(0.35, colors[0]);
      g.addColorStop(1, "#140b3a");
      x.fillStyle = g;
    }
    x.beginPath();
    x.arc(nx * w, ny * h, r, 0, Math.PI * 2);
    x.fill();
  }

  if (depth) {
    // soften depth edges so the displacement doesn't tear
    const b = document.createElement("canvas");
    b.width = w;
    b.height = h;
    const bx = b.getContext("2d")!;
    bx.filter = "blur(8px)";
    bx.drawImage(c, 0, 0);
    return b;
  }
  return c;
}
