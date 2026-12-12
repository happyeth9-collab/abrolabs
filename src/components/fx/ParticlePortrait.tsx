"use client";

import { useEffect, useRef } from "react";
import { drawMark } from "@/lib/mark";
import { clamp, dpr, ease, isCoarse, loadImage, pointer, reducedMotion, useInView, useLoop, useNear } from "@/lib/motion";

type Props = { src?: string; colors: [string, string]; className?: string; label?: string };

/**
 * A photo becomes a cloud of points in 3D: brightness sets depth, the
 * cloud turns with the cursor, assembles as it enters the screen and
 * scatters around the pointer. Pixels are written straight into an
 * ImageData buffer, so thousands of points stay cheap.
 */
export default function ParticlePortrait({ src, colors, className, label }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const inView = useInView(wrap, "0px");
  const near = useNear(wrap);
  const P = useRef({
    n: 0,
    x: new Float32Array(0),
    y: new Float32Array(0),
    z: new Float32Array(0),
    sx: new Float32Array(0),
    sy: new Float32Array(0),
    sz: new Float32Array(0),
    col: new Uint32Array(0),
    w: 0,
    h: 0,
    img: null as ImageData | null,
    buf: null as Uint32Array | null,
    form: 0,
    ry: 0,
    rx: 0,
  });

  useEffect(() => {
    if (!near) return;
    let alive = true;
    const el = wrap.current!;
    let lastKey = "";
    const build = async () => {
      const source = src ? await loadImage(src).catch(() => null) : null;
      if (!alive) return;
      const s = P.current;
      const r = Math.min(dpr(), 1.25);
      const w = Math.round(el.clientWidth * r);
      const h = Math.round(el.clientHeight * r);
      const key = `${w}x${h}`;
      if (key === lastKey) return;
      lastKey = key;
      const c = cv.current!;
      c.width = w;
      c.height = h;
      s.w = w;
      s.h = h;
      const ctx = c.getContext("2d")!;
      s.img = ctx.createImageData(w, h);
      s.buf = new Uint32Array(s.img.data.buffer);

      // sample the source on a grid
      const G = isCoarse() ? 96 : 140;
      const off = document.createElement("canvas");
      off.width = off.height = G;
      const o = off.getContext("2d", { willReadFrequently: true })!;
      if (source) {
        const k = Math.max(G / source.width, G / source.height);
        o.drawImage(source, (G - source.width * k) / 2, (G - source.height * k) / 2, source.width * k, source.height * k);
      } else {
        drawMark(o, G / 2, G / 2, G * 0.95, colors);
      }
      const d = o.getImageData(0, 0, G, G).data;
      const xs: number[] = [];
      const ys: number[] = [];
      const zs: number[] = [];
      const cs: number[] = [];
      for (let y = 0; y < G; y++)
        for (let x = 0; x < G; x++) {
          const i = (y * G + x) * 4;
          const a = d[i + 3];
          const lum = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255;
          if (a < 40 || (source && lum < 0.08)) continue;
          xs.push(x / G - 0.5);
          ys.push(y / G - 0.5);
          zs.push((source ? lum - 0.5 : Math.sin(x * 0.2) * 0.05) * 0.35);
          // ABGR for little-endian Uint32 writes
          cs.push((255 << 24) | (d[i + 2] << 16) | (d[i + 1] << 8) | d[i]);
        }
      const n = xs.length;
      s.n = n;
      s.x = Float32Array.from(xs);
      s.y = Float32Array.from(ys);
      s.z = Float32Array.from(zs);
      s.col = Uint32Array.from(cs);
      // scattered start positions (a loose sphere)
      s.sx = new Float32Array(n);
      s.sy = new Float32Array(n);
      s.sz = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const th = Math.random() * Math.PI * 2;
        const ph = Math.acos(2 * Math.random() - 1);
        const rr = 0.6 + Math.random() * 0.9;
        s.sx[i] = Math.sin(ph) * Math.cos(th) * rr;
        s.sy[i] = Math.sin(ph) * Math.sin(th) * rr;
        s.sz[i] = Math.cos(ph) * rr;
      }
    };
    build();
    let tm: ReturnType<typeof setTimeout>;
    const ro = new ResizeObserver(() => {
      clearTimeout(tm);
      tm = setTimeout(build, 150);
    });
    ro.observe(el);
    return () => {
      alive = false;
      clearTimeout(tm);
      ro.disconnect();
    };
  }, [src, colors, near]);

  useLoop(inView, (time) => {
    const s = P.current;
    const c = cv.current;
    if (!c || !s.n || !s.buf || !s.img) return;
    const ctx = c.getContext("2d")!;
    const rect = c.getBoundingClientRect();
    // assemble as the element scrolls into the middle of the screen
    const vis = clamp(1 - Math.abs(rect.top + rect.height / 2 - innerHeight / 2) / (innerHeight * 0.75), 0, 1);
    s.form += ((reducedMotion() ? 1 : vis) - s.form) * 0.075;
    const f = ease(clamp(s.form * 1.25, 0, 1));

    const tyRot = pointer.active && !isCoarse() ? pointer.x * 0.6 : Math.sin(time * 0.4) * 0.5;
    const txRot = pointer.active && !isCoarse() ? pointer.y * 0.25 : 0;
    s.ry += (tyRot - s.ry) * 0.05;
    s.rx += (txRot - s.rx) * 0.05;
    const cy = Math.cos(s.ry);
    const sy = Math.sin(s.ry);
    const cx = Math.cos(s.rx);
    const sx = Math.sin(s.rx);

    const { w, h, buf } = s;
    buf.fill(0);
    const scale = Math.min(w, h) * 0.92;
    const camZ = 2.2;
    const mx = (pointer.px - rect.left) * (w / rect.width);
    const my = (pointer.py - rect.top) * (h / rect.height);
    const R2 = (w * 0.08) ** 2;
    const breathe = Math.sin(time * 1.3) * 0.004;

    for (let i = 0; i < s.n; i++) {
      // blend scattered → formed
      let x = s.sx[i] + (s.x[i] - s.sx[i]) * f;
      let y = s.sy[i] + (s.y[i] - s.sy[i]) * f;
      let z = s.sz[i] + (s.z[i] * (1 + breathe * 40) - s.sz[i]) * f;
      // rotate Y then X
      const x1 = x * cy + z * sy;
      const z1 = -x * sy + z * cy;
      const y1 = y * cx - z1 * sx;
      const z2 = y * sx + z1 * cx;
      x = x1;
      y = y1;
      z = z2;
      const p = camZ / (camZ - z);
      let px = w / 2 + x * scale * p;
      let py = h / 2 + y * scale * p;
      // scatter near the pointer
      const dx = px - mx;
      const dy = py - my;
      const d2 = dx * dx + dy * dy;
      if (d2 < R2) {
        const k = (1 - d2 / R2) * 22;
        const dd = Math.sqrt(d2) || 1;
        px += (dx / dd) * k;
        py += (dy / dd) * k;
      }
      const ix = px | 0;
      const iy = py | 0;
      if (ix < 0 || iy < 0 || ix >= w - 1 || iy >= h - 1) continue;
      const o = iy * w + ix;
      const col = s.col[i];
      buf[o] = col;
      if (p > 0.97) {
        buf[o + 1] = col;
        buf[o + w] = col;
        buf[o + w + 1] = col;
      }
    }
    ctx.putImageData(s.img, 0, 0);
  }, "half");

  return (
    <div ref={wrap} className={className} role={label ? "img" : undefined} aria-label={label}>
      <canvas ref={cv} style={{ width: "100%", height: "100%", display: "block" }} />
    </div>
  );
}
