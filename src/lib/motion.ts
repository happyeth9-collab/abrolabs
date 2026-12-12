"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

/* ------------------------------------------------------------------ */
/* One shared scroll signal for every effect: no per-component scroll  */
/* listeners, no React re-renders on scroll.                           */
/* ------------------------------------------------------------------ */

export type ScrollState = { y: number; v: number };
type Sub = (s: ScrollState) => void;

const subs = new Set<Sub>();
const state: ScrollState = { y: 0, v: 0 };

let scrollingUntil = 0;
/** True while the page is moving (and ~180ms after): decorative loops back off. */
export const isScrolling = () => typeof performance !== "undefined" && performance.now() < scrollingUntil;

export function emitScroll(y: number, v: number) {
  if (y !== state.y) scrollingUntil = performance.now() + 180;
  state.y = y;
  state.v = v;
  subs.forEach((fn) => fn(state));
}

export function onScroll(fn: Sub) {
  subs.add(fn);
  fn(state);
  return () => {
    subs.delete(fn);
  };
}

export function getScroll() {
  return state;
}

/* Pointer, normalised to -1..1 from viewport centre. */
export const pointer = { x: 0, y: 0, px: 0, py: 0, active: false };
if (typeof window !== "undefined") {
  window.addEventListener(
    "pointermove",
    (e) => {
      pointer.px = e.clientX;
      pointer.py = e.clientY;
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      pointer.active = true;
    },
    { passive: true },
  );
}

/* Media queries are read once and kept in sync — effect loops call these
   every frame, and matchMedia() itself is not free. */
function mq(query: string) {
  if (typeof window === "undefined") return () => false;
  const m = window.matchMedia(query);
  let v = m.matches;
  m.addEventListener?.("change", (e) => (v = e.matches));
  return () => v;
}

export const reducedMotion = mq("(prefers-reduced-motion: reduce)");
export const isCoarse = mq("(pointer: coarse)");
const isSmall = mq("(max-width: 720px)");

/** Current theme ink colour (text colour) for canvases; cached, updated on toggle. */
let ink = "";
export function themeInk() {
  if (typeof window === "undefined") return "#0f111a";
  if (!ink) ink = getComputedStyle(document.documentElement).getPropertyValue("--ink").trim() || "#0f111a";
  return ink;
}
if (typeof window !== "undefined") window.addEventListener("abro-theme", () => (ink = ""));

/** Device pixel ratio capped for speed (phones report 3+). */
export const dpr = () =>
  typeof window === "undefined" ? 1 : Math.min(window.devicePixelRatio || 1, isCoarse() || isSmall() ? 1.25 : 1.75);

/** True while the element is on (or near) screen. */
export function useInView<T extends Element>(ref: RefObject<T | null>, margin = "200px") {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  return inView;
}

/**
 * Becomes true once the element gets within `margin` of the screen and stays
 * true — gate expensive one-time setup (scene builds, textures) on this so
 * nothing below the fold costs anything at page load.
 */
export function useNear<T extends Element>(ref: RefObject<T | null>, margin = "900px") {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: margin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin, near]);
  return near;
}

/**
 * A requestAnimationFrame loop that only runs while `active` is true.
 * The callback gets elapsed seconds and the frame delta.
 */
export function useLoop(active: boolean, cb: (t: number, dt: number) => void, whileScrolling: "full" | "half" | "pause" = "full") {
  const cbRef = useRef(cb);
  cbRef.current = cb;
  useEffect(() => {
    if (!active) return;
    let raf = 0;
    let last = performance.now();
    const start = last;
    let odd = false;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      // decorative loops give the frame budget to scrolling
      if (whileScrolling !== "full" && isScrolling()) {
        odd = !odd;
        if (whileScrolling === "pause" || odd) return;
      }
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      cbRef.current((now - start) / 1000, dt);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, whileScrolling]);
}

/** Progress (0..1) of an element scrolling through the viewport. */
export function sectionProgress(el: Element, mode: "through" | "sticky" = "through") {
  const r = el.getBoundingClientRect();
  const vh = window.innerHeight;
  if (mode === "sticky") {
    // 0 when the top hits the viewport top, 1 when the bottom hits the viewport bottom
    const total = r.height - vh;
    return total <= 0 ? 0 : clamp(-r.top / total, 0, 1);
  }
  return clamp((vh - r.top) / (vh + r.height), 0, 1);
}

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Load an image with CORS so canvas can read its pixels. */
export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = src;
  });
}
