"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { clamp, dpr, isCoarse, pointer, reducedMotion, themeInk, useInView, useLoop } from "@/lib/motion";

const PAD = 220;
const COUNT = 9;
const SEG = 16;

type Props = { href: string; children: ReactNode; colors: [string, string]; className?: string };

/**
 * A button that grows tendrils toward the cursor and grabs it when you
 * get close. While it's engaged the whole page darkens around it
 * (the fixed .venom-veil layer; only it is restyled, never <html>).
 */
export default function VenomButton({ href, children, colors, className = "" }: Props) {
  const wrap = useRef<HTMLSpanElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const inView = useInView(wrap, "0px");
  const s = useRef({
    e: 0,
    tips: Array.from({ length: COUNT }, () => ({ x: 0, y: 0, vx: 0, vy: 0 })),
    seeds: Array.from({ length: COUNT }, (_, i) => ((i * 7919) % 97) / 9.7),
    w: 0,
    h: 0,
    r: 1,
    init: false,
    cleared: false,
    last: "",
    veil: null as HTMLElement | null,
  });

  useEffect(() => {
    const el = wrap.current!;
    const resize = () => {
      const st = s.current;
      const r = dpr();
      const w = el.offsetWidth + PAD * 2;
      const h = el.offsetHeight + PAD * 2;
      // resizing a canvas clears and reallocates it — only do it on real changes
      if (w === st.w && h === st.h && r === st.r) return;
      st.r = r;
      st.w = w;
      st.h = h;
      const c = cv.current!;
      c.width = Math.round(w * r);
      c.height = Math.round(h * r);
      st.cleared = false;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    return () => {
      ro.disconnect();
      const veil = document.querySelector<HTMLElement>(".venom-veil");
      if (veil) {
        veil.style.opacity = "0";
        veil.style.visibility = "hidden";
      }
    };
  }, []);

  useLoop(inView && !reducedMotion(), (time) => {
    const st = s.current;
    const c = cv.current;
    const el = wrap.current;
    if (!c || !el) return;
    const ctx = c.getContext("2d")!;
    const br = el.getBoundingClientRect();
    const bw = br.width;
    const bh = br.height;
    // button centre in canvas space
    const ox = PAD + bw / 2;
    const oy = PAD + bh / 2;
    const coarse = isCoarse();
    // cursor in canvas space
    const cx = pointer.px - br.left + PAD;
    const cy = pointer.py - br.top + PAD;
    const dist = Math.hypot(cx - ox, cy - oy) - Math.max(bw, bh) / 2;
    const target = coarse ? 0.35 : pointer.active ? clamp(1 - dist / 200, 0, 1) : 0;
    st.e += (target - st.e) * 0.08;
    const e = st.e;

    const eStr = e < 0.01 ? "0" : e.toFixed(2);
    if (eStr !== st.last) {
      st.last = eStr;
      el.style.setProperty("--e", eStr);
      if (!coarse) {
        const veil = (st.veil ??= document.querySelector<HTMLElement>(".venom-veil"));
        if (veil) {
          veil.style.opacity = String(+eStr * 0.85);
          veil.style.visibility = eStr === "0" ? "hidden" : "visible";
        }
      }
    }
    if (!coarse && st.veil && eStr !== "0") {
      st.veil.style.setProperty("--vx", `${pointer.px}px`);
      st.veil.style.setProperty("--vy", `${pointer.py}px`);
    }

    if (e < 0.01) {
      // nothing to draw: clear once, then idle
      if (st.init || !st.cleared) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, c.width, c.height);
        st.cleared = true;
      }
      st.init = false;
      return;
    }
    st.cleared = false;
    ctx.setTransform(st.r, 0, 0, st.r, 0, 0);
    ctx.clearRect(0, 0, st.w, st.h);

    const grabbed = dist < 30 && !coarse;
    for (let i = 0; i < COUNT; i++) {
      const tip = st.tips[i];
      const seed = st.seeds[i];
      // anchor on the button's rounded edge
      const a = (i / COUNT) * Math.PI * 2 + seed * 0.1;
      const ax = ox + Math.cos(a) * (bw / 2 - 6);
      const ay = oy + Math.sin(a) * (bh / 2 - 4);
      // where the tip wants to be
      let tx: number;
      let ty: number;
      if (coarse) {
        const reach = 26 + Math.sin(time * 1.4 + seed) * 12;
        tx = ax + Math.cos(a + Math.sin(time + seed) * 0.4) * reach;
        ty = ay + Math.sin(a + Math.sin(time + seed) * 0.4) * reach;
      } else {
        const toC = Math.atan2(cy - ay, cx - ax);
        const facing = (Math.cos(toC - a) + 1) / 2; // 1 when the anchor faces the cursor
        const reach = e * (0.25 + 0.75 * facing);
        const wrapR = grabbed ? 14 : 0;
        const wx = cx + Math.cos(seed * 3 + time * 2) * wrapR;
        const wy = cy + Math.sin(seed * 3 + time * 2) * wrapR;
        tx = ax + (wx - ax) * reach + Math.sin(time * 2.1 + seed) * 10 * (1 - reach);
        ty = ay + (wy - ay) * reach + Math.cos(time * 1.7 + seed) * 10 * (1 - reach);
      }
      if (!st.init) {
        tip.x = ax;
        tip.y = ay;
      }
      // springy follow, each tendril a little different
      const k = 0.07 + (seed % 1) * 0.06;
      tip.vx = (tip.vx + (tx - tip.x) * k) * 0.78;
      tip.vy = (tip.vy + (ty - tip.y) * k) * 0.78;
      tip.x += tip.vx;
      tip.y += tip.vy;

      drawTendril(ctx, ax, ay, tip.x, tip.y, time, seed, e, colors);
    }
    st.init = true;
  }, "half");

  return (
    <span ref={wrap} className={`venom ${className}`}>
      <canvas ref={cv} className="venom__canvas" style={{ inset: -PAD }} aria-hidden />
      <Link href={href} className="venom__btn">
        <span className="venom__label">{children}</span>
        <span className="venom__arrow" aria-hidden>
          →
        </span>
      </Link>
    </span>
  );
}

function drawTendril(
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  tx: number,
  ty: number,
  t: number,
  seed: number,
  e: number,
  colors: [string, string],
) {
  const dx = tx - ax;
  const dy = ty - ay;
  const len = Math.hypot(dx, dy);
  if (len < 2) return;
  const nx = -dy / len;
  const ny = dx / len;
  const left: [number, number][] = [];
  const right: [number, number][] = [];
  const base = 7 * e + 2;
  for (let j = 0; j <= SEG; j++) {
    const u = j / SEG;
    // S-curve wiggle that travels down the tendril
    const wig = Math.sin(u * 7 - t * 5 + seed * 4) * Math.sin(u * Math.PI) * Math.min(18, len * 0.12);
    const px = ax + dx * u + nx * wig;
    const py = ay + dy * u + ny * wig;
    const wdt = base * Math.pow(1 - u, 1.4) + 0.6;
    left.push([px + nx * wdt, py + ny * wdt]);
    right.push([px - nx * wdt, py - ny * wdt]);
  }
  ctx.beginPath();
  ctx.moveTo(left[0][0], left[0][1]);
  for (let j = 1; j < left.length; j++) ctx.lineTo(left[j][0], left[j][1]);
  for (let j = right.length - 1; j >= 0; j--) ctx.lineTo(right[j][0], right[j][1]);
  ctx.closePath();
  const g = ctx.createLinearGradient(ax, ay, tx, ty);
  g.addColorStop(0, colors[1]);
  g.addColorStop(0.6, colors[0]);
  g.addColorStop(1, themeInk());
  ctx.fillStyle = g;
  ctx.fill();
  // glowing tip
  ctx.beginPath();
  ctx.arc(tx, ty, 2.2, 0, Math.PI * 2);
  ctx.fillStyle = themeInk();
  ctx.fill();
}
