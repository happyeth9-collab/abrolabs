"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { getScroll, reducedMotion, useInView, useLoop } from "@/lib/motion";
import type { Project, Service } from "@/lib/types";
import { pick } from "@/lib/types";
import { useLang } from "../Providers";
import ServiceArt from "./ServiceArt";

const MIN_ORBIT = 6;

/**
 * Projects orbit the headline on a rising helix. Cards in front pass
 * over the headline, cards behind pass under it. Hover to slow down.
 */
export default function SpiralGallery({ projects, services, children }: { projects: Project[]; services: Service[]; children: ReactNode }) {
  const { lang, t } = useLang();
  const stage = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLElement | null)[]>([]);
  const inView = useInView(stage);
  const st = useRef({ rot: 0, rise: 0, speed: 1, hover: false, front: [] as boolean[], w: 0, h: 0 });
  // size read once per resize, not every frame
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      st.current.w = el.clientWidth;
      st.current.h = el.clientHeight;
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // Real projects first; while there are only a few, services fill the orbit (clearly badged)
  const fill = services.slice(0, Math.max(0, MIN_ORBIT - projects.length));
  const n = projects.length + fill.length;

  useLoop(inView, (_t, dt) => {
    const el = stage.current;
    if (!el) return;
    const s = st.current;
    const still = reducedMotion();
    s.speed += ((s.hover ? 0.12 : 1) - s.speed) * 0.05;
    const sy = getScroll().y;
    s.rot += dt * 0.22 * s.speed * (still ? 0 : 1);
    s.rise += dt * 0.018 * s.speed * (still ? 0 : 1);

    const { w, h } = s;
    if (!w) return;
    const Rx = Math.min(w * (w < 600 ? 0.34 : 0.42), 560);
    const Rz = Math.min(w * 0.22, 300);
    const H = h * 0.78;
    const scrollTwist = sy * 0.0012;

    for (let i = 0; i < n; i++) {
      const c = cards.current[i];
      if (!c) continue;
      const phase = (((i / n + s.rise) % 1) + 1) % 1;
      const theta = phase * Math.PI * 2 * 1.25 + s.rot + scrollTwist;
      const x = Math.sin(theta) * Rx;
      const z = Math.cos(theta) * Rz;
      const y = (0.5 - phase) * H;
      // fade at the top/bottom of the helix so wrap-around is invisible
      const edge = Math.min(phase, 1 - phase);
      const fade = Math.min(1, edge * 7);
      const depth = (z / Rz + 1) / 2; // 0 back … 1 front
      c.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px)`;
      c.style.opacity = (fade * (0.35 + depth * 0.65)).toFixed(3);
      const front = z > 0;
      if (s.front[i] !== front) {
        s.front[i] = front;
        c.style.zIndex = front ? "3" : "1";
        c.classList.toggle("is-back", !front);
      }
    }
  });

  return (
    <div
      ref={stage}
      className="spiral"
      onPointerEnter={(e) => e.pointerType === "mouse" && (st.current.hover = true)}
      onPointerLeave={() => (st.current.hover = false)}
    >
      <div className="spiral__orbit">
        <div className="spiral__center">{children}</div>
        {projects.map((p, i) => {
          const title = pick(p, "title", lang);
          return (
            <Link key={p.id} ref={(node) => void (cards.current[i] = node)} href={`/work/${p.slug}`} className="spiral__card">
              <div className={`spiral__img ${p.image_url ? "" : `gen gen-${i % 5}`}`}>
                {p.image_url ? <img src={p.image_url} alt="" loading="lazy" decoding="async" /> : <span>{title.slice(0, 1)}</span>}
                <span className="spiral__badge mono">{t.work.badgeProject}</span>
              </div>
              <div className="spiral__meta">
                <span className="mono">{p.category}</span>
                <b>{title}</b>
                <span className="mono spiral__visit">{t.work.story} →</span>
              </div>
            </Link>
          );
        })}
        {fill.map((s, k) => {
          const i = projects.length + k;
          return (
            <Link key={s.id} ref={(node) => void (cards.current[i] = node)} href={`/work?cat=${s.slug}`} className="spiral__card spiral__card--service">
              <div className="spiral__img">
                {s.image_url ? <img src={s.image_url} alt="" loading="lazy" decoding="async" /> : <ServiceArt kind={s.slug} />}
                <span className="spiral__badge spiral__badge--service mono">{t.work.badgeService}</span>
              </div>
              <div className="spiral__meta">
                <span className="mono">{s.tag}</span>
                <b>{pick(s, "title", lang)}</b>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
