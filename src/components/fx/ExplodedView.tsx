"use client";

import { useEffect, useRef } from "react";
import { MARK, STROKE, pieceCenter, pieceDir, piecePath } from "@/lib/mark";
import { clamp, ease, isCoarse, onScroll, reducedMotion } from "@/lib/motion";
import { useLang } from "../Providers";

// Per-piece spin and how far it travels (in viewBox units)
const SPIN: Record<string, number> = { apex: -18, l1: -32, r1: 28, l2: 22, bar: -14, inner: 40, r2: -26, nodeL: 12, nodeR: -12 };
const DIST: Record<string, number> = { apex: 46, l1: 62, r1: 62, l2: 70, bar: 58, inner: 50, r2: 70, nodeL: 52, nodeR: 52 };

// Scroll map (0..1 through the pinned part): break apart, walk the 9 parts, snap back together
const OPEN = 0.1;
const CLOSE = 0.9;

/**
 * "How we build": the logo breaks into the nine parts of a project. While
 * it is apart, scrolling steps through the parts one by one: the active
 * piece lights up and a card explains what the client gets.
 */
export default function ExplodedView() {
  const { t } = useLang();
  const sec = useRef<HTMLElement>(null);
  const pieces = useRef<(SVGGElement | null)[]>([]);
  const labels = useRef<(HTMLDivElement | null)[]>([]);
  const cards = useRef<(HTMLElement | null)[]>([]);
  const steps = useRef<(HTMLLIElement | null)[]>([]);
  const meter = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const k = window.innerWidth < 600 ? 0.62 : isCoarse() ? 0.8 : 1;
    let last = -1;
    let lastActive = -2;
    return onScroll(() => {
      const el = sec.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      if (r.bottom < -100 || r.top > vh + 100) return;
      const total = r.height - vh;
      const p = total <= 0 ? 0 : clamp(-r.top / total, 0, 1);
      if (Math.abs(p - last) < 0.0005) return;
      last = p;

      // apart quickly, stay apart while the parts are explained, together at the end
      const e = reducedMotion() ? 0.7 : ease(clamp(p / OPEN, 0, 1)) * ease(clamp((1 - p) / (1 - CLOSE), 0, 1));
      const walk = clamp((p - OPEN * 0.6) / (CLOSE - OPEN * 0.6), 0, 0.9999);
      const active = e > 0.3 ? Math.floor(walk * MARK.length) : -1;

      MARK.forEach((pc, i) => {
        const g = pieces.current[i];
        const lb = labels.current[i];
        const [dx, dy] = pieceDir(pc);
        const d = DIST[pc.id] * e * k;
        const [cx, cy] = pieceCenter(pc);
        if (g) g.setAttribute("transform", `translate(${dx * d} ${dy * d}) rotate(${SPIN[pc.id] * e} ${cx} ${cy})`);
        if (lb) {
          const ld = d + (k < 1 ? 8 : 18) * e;
          lb.style.transform = `translate(${((dx * ld) / 320) * 100}cqw, ${((dy * ld) / 320) * 100}cqw)`;
          lb.style.opacity = String(clamp((e - 0.35) * 2.5, 0, 1));
        }
      });

      if (active !== lastActive) {
        lastActive = active;
        MARK.forEach((_, i) => {
          const on = i === active;
          const dim = active >= 0 && !on;
          pieces.current[i]?.classList.toggle("is-on", on);
          pieces.current[i]?.classList.toggle("is-dim", dim);
          labels.current[i]?.classList.toggle("is-on", on);
          labels.current[i]?.classList.toggle("is-dim", dim);
          cards.current[i]?.classList.toggle("is-on", on);
          steps.current[i]?.classList.toggle("is-on", on);
          steps.current[i]?.classList.toggle("is-done", active >= 0 && i < active);
        });
        // before and after the walk, show the intro card
        cards.current[MARK.length]?.classList.toggle("is-on", active < 0);
      }

      const together = Math.round((1 - e) * 100);
      if (meter.current) meter.current.textContent = String(together).padStart(3, "0");
      if (bar.current) bar.current.style.transform = `scaleX(${1 - e})`;
    });
  }, []);

  // Tap a step: scroll to the point where that part is explained
  const goTo = (i: number) => {
    const el = sec.current;
    if (!el) return;
    const total = el.offsetHeight - window.innerHeight;
    const p = OPEN * 0.6 + ((i + 0.5) / MARK.length) * (CLOSE - OPEN * 0.6);
    const y = el.getBoundingClientRect().top + window.scrollY + total * p;
    const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
    if (lenis) lenis.scrollTo(y, { duration: 0.9 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  const n = MARK.length;
  return (
    <section ref={sec} className="exploded" id="process">
      <div className="exploded__sticky">
        <div className="exploded__head">
          <span className="mono">02 / {t.exploded.label}</span>
          <span className="mono exploded__meter">
            <span className="exploded__bar">
              <span ref={bar} />
            </span>
            <span ref={meter}>100</span>% ASSEMBLED
          </span>
        </div>

        <div className="exploded__body">
          <div className="exploded__text">
            <h2 className="exploded__title">{t.exploded.title}</h2>
            <p className="exploded__sub">
              {t.exploded.a} {t.exploded.b}
            </p>

            <div className="exploded__cards" aria-live="polite">
              {MARK.map((p, i) => (
                <article key={p.id} ref={(node) => void (cards.current[i] = node)} className="exploded__card">
                  <span className="mono exploded__num">
                    {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
                  </span>
                  <h3>{t.exploded.pieces[p.id]}</h3>
                  <p>{t.exploded.desc[p.id as keyof typeof t.exploded.desc]}</p>
                </article>
              ))}
              <article ref={(node) => void (cards.current[n] = node)} className="exploded__card exploded__card--intro is-on">
                <span className="mono exploded__num">{t.exploded.steps} ↓</span>
                <h3 className="exploded__grad">{t.exploded.b}</h3>
              </article>
            </div>

            <ol className="exploded__steps">
              {MARK.map((p, i) => (
                <li key={p.id} ref={(node) => void (steps.current[i] = node)}>
                  <button onClick={() => goTo(i)}>
                    <span className="mono">{String(i + 1).padStart(2, "0")}</span>
                    {t.exploded.pieces[p.id]}
                  </button>
                </li>
              ))}
            </ol>
          </div>

          <div className="exploded__stage">
            <svg viewBox="-60 -60 320 320" className="exploded__svg" aria-hidden>
              <defs>
                <linearGradient id="ex-g" x1="30" y1="20" x2="175" y2="175" gradientUnits="userSpaceOnUse">
                  <stop offset="0" stopColor="var(--accent)" />
                  <stop offset="1" stopColor="var(--accent2)" />
                </linearGradient>
              </defs>
              {/* faint ghost of the assembled mark */}
              <g opacity="0.18">
                {MARK.map((p) =>
                  p.kind === "node" ? (
                    <circle key={p.id} cx={p.cx} cy={p.cy} r={p.r} fill="none" stroke="currentColor" strokeWidth="0.6" strokeDasharray="2 3" />
                  ) : (
                    <path key={p.id} d={piecePath(p)!} fill="none" stroke="currentColor" strokeWidth="0.6" strokeDasharray="2 3" />
                  ),
                )}
              </g>
              {MARK.map((p, i) => (
                <g key={p.id} ref={(node) => void (pieces.current[i] = node)} className="exploded__piece">
                  {p.kind === "node" ? (
                    <circle cx={p.cx} cy={p.cy} r={p.r} fill="url(#ex-g)" />
                  ) : (
                    <path d={piecePath(p)!} fill="none" stroke="url(#ex-g)" strokeWidth={STROKE} strokeLinecap="round" strokeLinejoin="round" />
                  )}
                </g>
              ))}
            </svg>
            <div className="exploded__labels">
              {MARK.map((p, i) => {
                const [cx, cy] = pieceCenter(p);
                const [dx] = pieceDir(p);
                return (
                  <div
                    key={p.id}
                    ref={(node) => void (labels.current[i] = node)}
                    className={`exploded__label ${dx < -0.15 ? "is-left" : dx > 0.15 ? "is-right" : ""}`}
                    style={{ left: `${((cx + 60) / 320) * 100}%`, top: `${((cy + 60) / 320) * 100}%`, opacity: 0 }}
                  >
                    <span className="mono">{String(i + 1).padStart(2, "0")}</span>
                    {t.exploded.pieces[p.id]}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
