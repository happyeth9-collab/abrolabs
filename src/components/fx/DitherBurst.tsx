"use client";

import { useEffect, useRef } from "react";
import { drawMark } from "@/lib/mark";
import { clamp, dpr, ease, isCoarse, loadImage, onScroll, pointer, reducedMotion, useInView, useLoop } from "@/lib/motion";

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const BUCKETS = 10;

type Props = { colors: [string, string]; src?: string; className?: string };

/**
 * The mark (or any image) drawn as ordered-dither dots. Scrolling past
 * bursts every dot outward into a streak of light.
 */
export default function DitherBurst({ colors, src, className }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const inView = useInView(wrap, "100px");
  const s = useRef({
    n: 0,
    hx: new Float32Array(0),
    hy: new Float32Array(0),
    dx: new Float32Array(0),
    dy: new Float32Array(0),
    sp: new Float32Array(0),
    ox: new Float32Array(0),
    oy: new Float32Array(0),
    bucket: new Uint8Array(0),
    starts: [] as number[],
    styles: [] as string[],
    w: 0,
    h: 0,
    r: 1,
    dot: 2,
    burst: 0,
    target: 0,
    lmx: 0,
    lmy: 0,
    drawn: false,
    vel: 0,
    secH: 0,
    gone: false,
    packed: new Uint32Array(BUCKETS),
    img: null as ImageData | null,
    buf: null as Uint32Array | null,
  });

  // Build the dot field
  useEffect(() => {
    const cv = canvas.current!;
    const el = wrap.current!;
    let cancelled = false;
    let img: HTMLImageElement | null = null;

    const build = async () => {
      if (src && !img) img = await loadImage(src).catch(() => null);
      if (cancelled) return;
      const st = s.current;
      // dots and streaks don't need retina resolution: half the pixels to fill
      const r = Math.min(dpr(), 1.25);
      const w = el.clientWidth;
      const h = el.clientHeight;
      cv.width = Math.round(w * r);
      cv.height = Math.round(h * r);
      st.w = w;
      st.h = h;
      st.r = r;

      const coarse = isCoarse();
      const step = coarse ? 5 : 4;
      st.dot = coarse ? 2.2 : 2;
      const size = Math.min(w * 0.92, h * 0.86, 640);
      const off = document.createElement("canvas");
      const g = Math.ceil(size / step);
      off.width = off.height = g;
      const o = off.getContext("2d", { willReadFrequently: true })!;
      if (img) {
        const k = Math.max(g / img.width, g / img.height);
        o.drawImage(img, (g - img.width * k) / 2, (g - img.height * k) / 2, img.width * k, img.height * k);
      } else {
        drawMark(o, g / 2, g / 2, g, ["#fff", "#fff"]);
      }
      const data = o.getImageData(0, 0, g, g).data;

      const hx: number[] = [];
      const hy: number[] = [];
      const bk: number[] = [];
      const x0 = w / 2 - size / 2;
      const y0 = h / 2 - size / 2;
      for (let y = 0; y < g; y++) {
        for (let x = 0; x < g; x++) {
          const i = (y * g + x) * 4;
          const a = data[i + 3] / 255;
          const lum = ((data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114) / 255) * a;
          if (lum > BAYER[(y % 4) * 4 + (x % 4)] * 0.92) {
            hx.push(x0 + x * step);
            hy.push(y0 + y * step);
            bk.push(Math.min(BUCKETS - 1, Math.floor(((x + y) / (2 * g)) * BUCKETS)));
          }
        }
      }
      const n = hx.length;
      // Sort by colour bucket so each bucket is one contiguous range
      const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => bk[a] - bk[b]);
      st.n = n;
      st.hx = Float32Array.from(order, (i) => hx[i]);
      st.hy = Float32Array.from(order, (i) => hy[i]);
      st.bucket = Uint8Array.from(order, (i) => bk[i]);
      st.starts = Array.from({ length: BUCKETS + 1 }, () => n);
      for (let i = n - 1; i >= 0; i--) st.starts[st.bucket[i]] = i;
      for (let k = BUCKETS - 1; k >= 0; k--) st.starts[k] = Math.min(st.starts[k], st.starts[k + 1]);
      st.dx = new Float32Array(n);
      st.dy = new Float32Array(n);
      st.sp = new Float32Array(n);
      st.ox = new Float32Array(n);
      st.oy = new Float32Array(n);
      const cx = w / 2;
      const cy = h / 2;
      for (let i = 0; i < n; i++) {
        const a = Math.atan2(st.hy[i] - cy, st.hx[i] - cx) + (Math.random() - 0.5) * 0.5;
        st.dx[i] = Math.cos(a);
        st.dy[i] = Math.sin(a);
        st.sp[i] = 0.35 + Math.random() * Math.random() * 1.4;
      }
      st.drawn = false;
      st.secH = 0;
      st.styles = Array.from({ length: BUCKETS }, (_, i) => mix(colors[0], colors[1], i / (BUCKETS - 1)));
      // same colours packed as RGBA pixels (little-endian) for the burst buffer
      st.packed = Uint32Array.from({ length: BUCKETS }, (_, i) => {
        const [r, g, bl] = mixRgb(colors[0], colors[1], i / (BUCKETS - 1));
        return ((255 << 24) | (bl << 16) | (g << 8) | r) >>> 0;
      });
      st.img = cv.getContext("2d")!.createImageData(cv.width, cv.height);
      st.buf = new Uint32Array(st.img.data.buffer);
    };

    build();
    let t: ReturnType<typeof setTimeout>;
    const ro = new ResizeObserver(() => {
      clearTimeout(t);
      t = setTimeout(build, 120);
    });
    ro.observe(el);
    return () => {
      cancelled = true;
      ro.disconnect();
    };
  }, [colors, src]);

  // Scroll → burst amount
  useEffect(() => {
    return onScroll(({ y, v }) => {
      const st = s.current;
      const h = (st.secH ||= wrap.current?.closest("section")?.clientHeight ?? window.innerHeight);
      st.target = clamp(y / (h * 0.8), 0, 1);
      st.vel = v;
    });
  }, []);

  useLoop(inView, () => {
    const st = s.current;
    const ctx = canvas.current?.getContext("2d");
    if (!ctx || !st.n) return;
    st.burst += (st.target - st.burst) * (reducedMotion() ? 1 : 0.14);
    const b = ease(st.burst);

    // Fully burst and faded out: clear once, then do nothing until it comes back
    if (st.burst > 0.995) {
      if (!st.gone) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.current!.width, canvas.current!.height);
        st.gone = true;
      }
      return;
    }
    if (st.gone) {
      st.gone = false;
      st.drawn = false;
    }

    const rect = canvas.current!.getBoundingClientRect();
    const mx = pointer.px - rect.left;
    const my = pointer.py - rect.top;
    const R = 90;


    // fade out at the end of the burst on the compositor
    const alpha = 1 - clamp((st.burst - 0.7) / 0.3, 0, 1);
    canvas.current!.style.opacity = alpha.toFixed(3);

    const reach = Math.max(st.w, st.h) * 0.9;
    const streak = 30 + Math.abs(st.vel) * 4;

    const { hx, hy, dx, dy, sp, ox, oy, starts } = st;
    // Mouse repulsion (spring back home)
    const usePtr = pointer.active && b < 0.3;
    for (let i = 0; i < st.n; i++) {
      let tx = 0;
      let ty = 0;
      if (usePtr) {
        const ddx = hx[i] - mx;
        const ddy = hy[i] - my;
        const d2 = ddx * ddx + ddy * ddy;
        if (d2 < R * R) {
          const d = Math.sqrt(d2) || 1;
          const f = (1 - d / R) * 26;
          tx = (ddx / d) * f;
          ty = (ddy / d) * f;
        }
      }
      ox[i] += (tx - ox[i]) * 0.15;
      oy[i] += (ty - oy[i]) * 0.15;
    }

    // Idle frame (nothing moved, nothing settling): keep the last image
    let maxOff = 0;
    for (let i = 0; i < st.n; i += 7) maxOff = Math.max(maxOff, Math.abs(ox[i]) + Math.abs(oy[i]));
    const still = Math.abs(st.target - st.burst) < 0.0005 && maxOff < 0.05 && mx === st.lmx && my === st.lmy;
    st.lmx = mx;
    st.lmy = my;
    if (still && st.drawn) return;
    st.drawn = true;

    const dot = st.dot;
    if (b < 0.01) {
      // at rest: crisp dither squares
      ctx.setTransform(st.r, 0, 0, st.r, 0, 0);
      ctx.clearRect(0, 0, st.w, st.h);
      for (let k = 0; k < BUCKETS; k++) {
        ctx.beginPath();
        for (let i = starts[k]; i < starts[k + 1]; i++) ctx.rect(hx[i] + ox[i], hy[i] + oy[i], dot, dot);
        ctx.fillStyle = st.styles[k];
        ctx.fill();
      }
      return;
    }

    // bursting: plot each streak as a short run of pixels straight into a
    // buffer — thousands of stroked canvas paths per frame were the jank
    const { img, buf, packed } = st;
    if (!img || !buf) return;
    const W = img.width;
    const H = img.height;
    const dr = st.r;
    buf.fill(0);
    for (let k = 0; k < BUCKETS; k++) {
      const col = packed[k];
      for (let i = starts[k]; i < starts[k + 1]; i++) {
        const d = b * sp[i] * reach;
        const L = Math.min(d, b * sp[i] * streak * 3) * dr;
        const x = (hx[i] + ox[i] + dx[i] * d) * dr;
        const y = (hy[i] + oy[i] + dy[i] * d) * dr;
        const n = Math.min(8, 1 + ((L / 2.5) | 0));
        const sx = (dx[i] * L) / n;
        const sy = (dy[i] * L) / n;
        for (let j = 0; j <= n; j++) {
          const px = (x - sx * j) | 0;
          const py = (y - sy * j) | 0;
          if (px < 0 || py < 0 || px >= W - 1 || py >= H - 1) continue;
          const o = py * W + px;
          buf[o] = col;
          if (j === 0) {
            // brighter 2×2 head
            buf[o + 1] = col;
            buf[o + W] = col;
            buf[o + W + 1] = col;
          }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  });

  return (
    <div ref={wrap} className={className} aria-hidden>
      <canvas ref={canvas} style={{ width: "100%", height: "100%", display: "block" }} />
    </div>
  );
}

function hex(c: string) {
  const v = c.replace("#", "");
  const n = parseInt(v.length === 3 ? v.split("").map((x) => x + x).join("") : v, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mixRgb(a: string, b: string, t: number) {
  const A = hex(a);
  const B = hex(b);
  return A.map((v, i) => Math.round(v + (B[i] - v) * t));
}
export function mix(a: string, b: string, t: number) {
  const A = hex(a);
  const B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",")})`;
}
