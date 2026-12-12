"use client";

import { useEffect, useRef } from "react";
import { createQuad, type Quad } from "@/lib/gl";
import { clamp, dpr, onScroll, pointer, reducedMotion, useInView, useLoop } from "@/lib/motion";

const FRAG = `
uniform sampler2D uTex;
uniform float uTime, uVel, uHover;
uniform vec2 uMouse, uRes;
uniform vec3 uA, uB, uInk;
void main(){
  vec2 uv = vUv;
  float asp = uRes.x / uRes.y;
  float v = uVel;
  // flowing liquid driven by scroll speed
  float w1 = sin(uv.y * 14.0 + uTime * 1.7) * 0.010 * v;
  float w2 = sin(uv.x * 7.0 - uTime * 1.2 + uv.y * 4.0) * 0.008 * v;
  // ripple around the cursor
  vec2 d = (uv - uMouse) * vec2(asp, 1.0);
  float dist = length(d);
  float rip = exp(-dist * dist * 22.0) * sin(dist * 46.0 - uTime * 7.0) * 0.022 * uHover;
  vec2 o = vec2(w1 + rip, w2 + rip * 0.7);
  float split = 0.003 + 0.006 * v + 0.01 * uHover * exp(-dist * 8.0);
  float r = texture2D(uTex, uv + o + vec2(split, 0.0)).r;
  float g = texture2D(uTex, uv + o).r;
  float b = texture2D(uTex, uv + o - vec2(split, 0.0)).r;
  float a = max(r, max(g, b));
  vec3 grad = mix(uA, uB, clamp(uv.x + sin(uTime * .4) * .2, 0.0, 1.0));
  vec3 col = uInk * g + uA * max(r - g, 0.0) * 1.6 + uB * max(b - g, 0.0) * 1.6;
  col = mix(col, grad * a, clamp(v * 0.35 + uHover * 0.15, 0.0, 0.6));
  gl_FragColor = vec4(col, a);
}`;

type Props = { lines: [string, string]; colors: [string, string]; className?: string };

export default function LiquidText({ lines, colors, className }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const inView = useInView(wrap);
  const q = useRef<Quad | null>(null);
  const tex = useRef<WebGLTexture | null>(null);
  const st = useRef({ vel: 0, target: 0, hover: 0, mx: 0.5, my: 0.5 });

  useEffect(() => {
    const canvas = cv.current!;
    const quad = createQuad(canvas, FRAG);
    if (!quad) return;
    q.current = quad;
    const text = document.createElement("canvas");

    const paint = async () => {
      await document.fonts.ready;
      const r = Math.min(dpr(), 1.5);
      const w = wrap.current!.clientWidth;
      const h = wrap.current!.clientHeight;
      quad.resize(Math.round(w * r), Math.round(h * r));
      text.width = Math.round(w * r);
      text.height = Math.round(h * r);
      const c = text.getContext("2d")!;
      c.fillStyle = "#000";
      c.fillRect(0, 0, text.width, text.height);
      c.fillStyle = "#fff";
      c.textAlign = "center";
      c.textBaseline = "middle";
      const css = getComputedStyle(document.documentElement);
      const display = css.getPropertyValue("--font-display").trim() || "sans-serif";
      const eth = css.getPropertyValue("--font-ethiopic").trim();
      const fam = `${display}, ${eth}, sans-serif`;
      // Big line: fit to width
      let size = h * r * 0.5;
      c.font = `600 ${size}px ${fam}`;
      const m1 = c.measureText(lines[0]).width;
      if (m1 > text.width * 0.9) size *= (text.width * 0.9) / m1;
      c.font = `600 ${size}px ${fam}`;
      c.fillText(lines[0], text.width / 2, text.height * 0.42);
      let size2 = Math.min(size * 0.26, h * r * 0.12);
      c.font = `400 ${size2}px ${fam}`;
      const m2 = c.measureText(lines[1]).width;
      if (m2 > text.width * 0.9) {
        size2 *= (text.width * 0.9) / m2;
        c.font = `400 ${size2}px ${fam}`;
      }
      c.fillText(lines[1], text.width / 2, text.height * 0.42 + size * 0.62);
      if (tex.current) quad.update(tex.current, 0, text);
      else tex.current = quad.texture(0, text);
      quad.gl.uniform1i(quad.uniform("uTex"), 0);
      quad.gl.uniform2f(quad.uniform("uRes"), w, h);
      const rgb = (hx: string) => {
        const n = parseInt(hx.slice(1), 16);
        return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255] as const;
      };
      quad.gl.uniform3f(quad.uniform("uA"), ...rgb(colors[0]));
      quad.gl.uniform3f(quad.uniform("uB"), ...rgb(colors[1]));
      // ink follows the theme (dark text on paper, light text in dark mode)
      const ink = css.getPropertyValue("--ink").trim() || "#0f111a";
      quad.gl.uniform3f(quad.uniform("uInk"), ...rgb(ink.length === 4 ? "#" + [...ink.slice(1)].map((ch) => ch + ch).join("") : ink));
      draw(0);
    };
    const draw = (t: number) => {
      const s = st.current;
      quad.gl.uniform1f(quad.uniform("uTime"), t);
      quad.gl.uniform1f(quad.uniform("uVel"), s.vel);
      quad.gl.uniform1f(quad.uniform("uHover"), s.hover);
      quad.gl.uniform2f(quad.uniform("uMouse"), s.mx, s.my);
      quad.draw();
    };
    (canvas as unknown as { __draw: typeof draw }).__draw = draw;

    paint();
    window.addEventListener("abro-theme", paint);
    let tm: ReturnType<typeof setTimeout>;
    const ro = new ResizeObserver(() => {
      clearTimeout(tm);
      tm = setTimeout(paint, 150);
    });
    ro.observe(wrap.current!);
    return () => {
      window.removeEventListener("abro-theme", paint);
      ro.disconnect();
      quad.destroy();
      q.current = null;
      tex.current = null;
    };
  }, [lines, colors]);

  useEffect(
    () =>
      onScroll(({ v }) => {
        st.current.target = clamp(Math.abs(v) / 25, 0, 1.6);
      }),
    [],
  );

  useLoop(inView && !reducedMotion(), (t) => {
    const s = st.current;
    const canvas = cv.current as unknown as { __draw?: (t: number) => void } | null;
    if (!canvas?.__draw || !wrap.current) return;
    s.vel += (Math.max(s.target, 0.18) - s.vel) * 0.06;
    s.target *= 0.92;
    const r = wrap.current.getBoundingClientRect();
    const inside = pointer.px > r.left && pointer.px < r.right && pointer.py > r.top && pointer.py < r.bottom;
    s.hover += ((inside ? 1 : 0) - s.hover) * 0.06;
    if (inside) {
      s.mx += ((pointer.px - r.left) / r.width - s.mx) * 0.2;
      s.my += (1 - (pointer.py - r.top) / r.height - s.my) * 0.2;
    }
    canvas.__draw(t);
  });

  return (
    <div ref={wrap} className={className}>
      <canvas ref={cv} style={{ width: "100%", height: "100%", display: "block" }} aria-hidden />
      <p className="sr-only">
        {lines[0]} — {lines[1]}
      </p>
    </div>
  );
}
