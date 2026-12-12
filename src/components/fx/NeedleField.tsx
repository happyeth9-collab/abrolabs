"use client";

import { useEffect, useRef } from "react";
import { dpr, isCoarse, pointer, reducedMotion, themeInk, useInView, useLoop } from "@/lib/motion";

const BUCKETS = 8;

/**
 * Hero background: a grid of small compass needles that all turn to look at
 * the cursor, like iron filings around a magnet. Needles near the cursor grow
 * and glow in the brand colours. On phones (no cursor) they follow a slowly
 * wandering point, and your finger while you touch.
 *
 * Cheap on purpose: one 2D canvas, needles batched into a few colour buckets
 * (one stroke call each), nothing drawn when nothing moves, stopped off screen.
 */
export default function NeedleField({ colors, className }: { colors: [string, string]; className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const inView = useInView(wrap, "0px");
  const s = useRef({
    w: 0,
    h: 0,
    r: 1,
    gap: 48,
    xs: new Float32Array(0),
    ys: new Float32Array(0),
    ang: new Float32Array(0),
    // smoothed attractor position + strength
    tx: 0,
    ty: 0,
    ax: 0,
    ay: 0,
    on: 0,
    lastAx: -1,
    lastAy: -1,
    acc: 0,
    styles: [] as string[],
    ink: "",
    touch: false,
    settle: 0,
  });

  // layout: needles on a grid
  useEffect(() => {
    const el = wrap.current!;
    const c = cv.current!;
    let tm: ReturnType<typeof setTimeout>;
    const build = () => {
      const st = s.current;
      const r = Math.min(dpr(), 1.25);
      const w = el.clientWidth;
      const h = el.clientHeight;
      st.w = w;
      st.h = h;
      st.r = r;
      c.width = Math.round(w * r);
      c.height = Math.round(h * r);
      st.gap = w < 700 ? 34 : 46;
      const cols = Math.ceil(w / st.gap) + 1;
      const rows = Math.ceil(h / st.gap) + 1;
      const n = cols * rows;
      st.xs = new Float32Array(n);
      st.ys = new Float32Array(n);
      st.ang = new Float32Array(n);
      const ox = (w - (cols - 1) * st.gap) / 2;
      const oy = (h - (rows - 1) * st.gap) / 2;
      let k = 0;
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
          st.xs[k] = ox + x * st.gap;
          st.ys[k] = oy + y * st.gap;
          st.ang[k] = Math.PI * 0.25; // all resting at the same diagonal
          k++;
        }
      if (!st.ax) {
        st.ax = st.tx = w * 0.7;
        st.ay = st.ty = h * 0.45;
      }
      st.lastAx = -1; // force a redraw
    };
    build();
    const ro = new ResizeObserver(() => {
      clearTimeout(tm);
      tm = setTimeout(build, 150);
    });
    ro.observe(el);
    // finger on phones (only the moments it is down)
    const down = () => (s.current.touch = true);
    const up = () => (s.current.touch = false);
    window.addEventListener("touchstart", down, { passive: true });
    window.addEventListener("touchend", up, { passive: true });
    return () => {
      clearTimeout(tm);
      ro.disconnect();
      window.removeEventListener("touchstart", down);
      window.removeEventListener("touchend", up);
    };
  }, []);

  // colour ramp: far = faint ink, near = accent → accent2
  useEffect(() => {
    const build = () => {
      const st = s.current;
      st.ink = themeInk();
      st.styles = Array.from({ length: BUCKETS }, (_, i) => {
        const t = i / (BUCKETS - 1);
        if (t < 0.35) return withAlpha(st.ink, 0.1 + t * 0.35);
        return mix(colors[0], colors[1], (t - 0.35) / 0.65, 0.45 + t * 0.55);
      });
      st.lastAx = -1;
    };
    build();
    window.addEventListener("abro-theme", build);
    return () => window.removeEventListener("abro-theme", build);
  }, [colors]);

  useLoop(inView, (time, dt) => {
    const st = s.current;
    const c = cv.current;
    const el = wrap.current;
    if (!c || !el || !st.xs.length) return;
    const coarse = isCoarse();
    // phones: ~30 fps is plenty for this
    if (coarse) {
      st.acc += dt;
      if (st.acc < 1 / 30) return;
      st.acc = 0;
    }

    const rect = el.getBoundingClientRect();
    const px = pointer.px - rect.left;
    const py = pointer.py - rect.top;
    const inside = px > -80 && py > -80 && px < st.w + 80 && py < st.h + 80;
    const live = pointer.active && inside && (!coarse || st.touch);
    if (live) {
      st.tx = px;
      st.ty = py;
    } else if ((!pointer.active || coarse) && !reducedMotion()) {
      // wander slowly when there is no cursor (phones, or before the mouse moves);
      // a desktop cursor outside the hero just leaves the needles where they are
      st.tx = st.w * (0.62 + Math.sin(time * 0.35) * 0.28);
      st.ty = st.h * (0.45 + Math.sin(time * 0.53 + 1.3) * 0.3);
    }
    const follow = live ? 0.22 : 0.04;
    st.ax += (st.tx - st.ax) * follow;
    st.ay += (st.ty - st.ay) * follow;
    st.on += ((live ? 1 : 0.55) - st.on) * 0.06;

    // nothing moved: let the needles finish turning for a few frames, then idle
    const moved = Math.abs(st.ax - st.lastAx) > 0.3 || Math.abs(st.ay - st.lastAy) > 0.3;
    if (moved) st.settle = 20;
    else if (st.settle > 0) st.settle--;
    else return;
    st.lastAx = st.ax;
    st.lastAy = st.ay;

    const ctx = c.getContext("2d")!;
    ctx.setTransform(st.r, 0, 0, st.r, 0, 0);
    ctx.clearRect(0, 0, st.w, st.h);

    const R = Math.max(st.w, st.h) * 0.55;
    const len0 = st.gap * 0.26;
    const { xs, ys, ang } = st;
    const n = xs.length;
    const paths = Array.from({ length: BUCKETS }, () => new Path2D());
    const turn = live ? 0.35 : 0.12;
    for (let i = 0; i < n; i++) {
      const dx = st.ax - xs[i];
      const dy = st.ay - ys[i];
      const d = Math.sqrt(dx * dx + dy * dy) || 1;
      // ease each needle toward the attractor (shortest way round)
      const target = Math.atan2(dy, dx);
      let diff = target - ang[i];
      diff -= Math.round(diff / (Math.PI * 2)) * Math.PI * 2;
      ang[i] += diff * turn;
      const near = Math.max(0, 1 - d / R) * st.on;
      const L = len0 * (1 + near * near * 1.6);
      const ca = Math.cos(ang[i]) * L;
      const sa = Math.sin(ang[i]) * L;
      const b = Math.min(BUCKETS - 1, Math.floor(near * near * BUCKETS * 1.1));
      const p = paths[b];
      p.moveTo(xs[i] - ca * 0.5, ys[i] - sa * 0.5);
      p.lineTo(xs[i] + ca * 0.5, ys[i] + sa * 0.5);
    }
    ctx.lineCap = "round";
    for (let b = 0; b < BUCKETS; b++) {
      ctx.strokeStyle = st.styles[b];
      ctx.lineWidth = 1.4 + (b / BUCKETS) * 1.6;
      ctx.stroke(paths[b]);
    }
    // soft halo at the attractor
    const g = ctx.createRadialGradient(st.ax, st.ay, 0, st.ax, st.ay, st.gap * 2.2);
    g.addColorStop(0, withAlpha(colors[0], 0.22 * st.on));
    g.addColorStop(1, withAlpha(colors[0], 0));
    ctx.fillStyle = g;
    ctx.fillRect(st.ax - st.gap * 2.2, st.ay - st.gap * 2.2, st.gap * 4.4, st.gap * 4.4);
  }, "pause");

  return (
    <div ref={wrap} className={className} aria-hidden>
      <canvas ref={cv} style={{ width: "100%", height: "100%", display: "block" }} />
    </div>
  );
}

function rgb(c: string) {
  const v = c.trim().replace("#", "");
  const h = v.length === 3 ? v.split("").map((x) => x + x).join("") : v;
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function withAlpha(c: string, a: number) {
  const [r, g, b] = rgb(c);
  return `rgba(${r},${g},${b},${a.toFixed(3)})`;
}
function mix(a: string, b: string, t: number, alpha: number) {
  const A = rgb(a);
  const B = rgb(b);
  const m = A.map((v, i) => Math.round(v + (B[i] - v) * t));
  return `rgba(${m[0]},${m[1]},${m[2]},${alpha.toFixed(3)})`;
}
