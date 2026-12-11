"use client";

import { useEffect, useRef, useState } from "react";
import { clamp, isCoarse, onScroll, pointer, reducedMotion, useInView, useLoop } from "@/lib/motion";
import { PropArt, type PropKind } from "./Props";

export type FloatItem = {
  kind: PropKind;
  /** position inside the section, CSS values (e.g. "4%", "-2rem") */
  top?: string;
  bottom?: string;
  left?: string;
  right?: string;
  /** width in px on desktop (phones get ~60%) */
  size: number;
  /** resting tilt in degrees */
  rot?: number;
  /** scroll drift: 0 = none, 0.3 = drifts against the scroll */
  depth?: number;
  /** pop-in delay in ms */
  delay?: number;
  /** hide on phones */
  desktopOnly?: boolean;
  /** camera head turns toward the cursor */
  track?: boolean;
};

/**
 * Background "stickers" for a section: they pop in with a burst the first
 * time the section scrolls into view, then bob gently and drift with the
 * scroll. Sits behind the section's content (the section isolates it).
 * Everything moves with transforms only; nothing runs while off screen.
 */
export default function FloatLayer({ items }: { items: FloatItem[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const live = useInView(ref, "80px");
  const [shown, setShown] = useState(false);
  const heads = useRef<(SVGGElement | null)[]>([]);
  const boxes = useRef<(HTMLDivElement | null)[]>([]);

  // pop once, when a good part of the section is on screen
  useEffect(() => {
    const el = ref.current;
    if (!el || shown) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -25% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [shown]);

  // scroll drift: write each box's own transform (a CSS variable on the layer
  // would make every shape inside every illustration recompute its style)
  useEffect(() => {
    if (reducedMotion()) return;
    let last = NaN;
    return onScroll(() => {
      const el = ref.current;
      if (!el || !live) return;
      const r = el.getBoundingClientRect();
      const v = Math.round(-(r.top + r.height / 2 - innerHeight / 2));
      if (v === last) return;
      last = v;
      items.forEach((it, i) => {
        const b = boxes.current[i];
        if (b) b.style.transform = `translate3d(0, ${(v * (it.depth ?? 0.15)).toFixed(1)}px, 0)`;
      });
    });
  }, [live, items]);

  // camera heads follow the cursor (mouse only)
  const tracking = items.some((i) => i.track);
  useEffect(() => {
    heads.current = items.map((it, i) => (it.track ? (boxes.current[i]?.querySelector<SVGGElement>(".pr-head") ?? null) : null));
  }, [items, shown]);
  useLoop(live && shown && tracking && !isCoarse() && !reducedMotion(), () => {
    items.forEach((it, i) => {
      const head = heads.current[i];
      const box = boxes.current[i];
      if (!head || !box || !pointer.active) return;
      const r = box.getBoundingClientRect();
      // the camera faces right; aim its lens at the pointer
      const dx = pointer.px - (r.left + r.width * 0.45);
      const dy = pointer.py - (r.top + r.height * 0.6);
      const flip = dx < 0;
      const ang = clamp((Math.atan2(dy, Math.abs(dx)) * 180) / Math.PI, -28, 28);
      const want = `scaleX(${flip ? -1 : 1}) rotate(${ang.toFixed(1)}deg)`;
      if (head.dataset.t !== want) {
        head.dataset.t = want;
        head.style.transform = want;
      }
    });
  });

  return (
    <div ref={ref} className={`flt-layer ${shown ? "is-shown" : ""} ${live ? "is-live" : ""}`} aria-hidden>
      {items.map((it, i) => (
        <div
          key={i}
          ref={(n) => void (boxes.current[i] = n)}
          className={`flt ${it.desktopOnly ? "flt--desk" : ""} ${it.track ? "flt--track" : ""}`}
          style={
            {
              top: it.top,
              bottom: it.bottom,
              left: it.left,
              right: it.right,
              "--w": `${it.size}px`,
              "--tilt": `${it.rot ?? 0}deg`,
              "--delay": `${it.delay ?? i * 120}ms`,
              "--bob": `${5.5 + ((i * 1.7) % 3)}s`,
            } as React.CSSProperties
          }
        >
          <div className="flt__pop">
            <div className="flt__bob">
              <PropArt kind={it.kind} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
