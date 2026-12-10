"use client";

import { useEffect, useRef } from "react";
import { MARK, STROKE, pieceCenter, pieceDir, piecePath } from "@/lib/mark";
import { clamp, isCoarse, onScroll, reducedMotion, sectionProgress } from "@/lib/motion";
import { useLang } from "../Providers";

// Per-piece spin and how far it travels (in viewBox units)
const SPIN: Record<string, number> = { apex: -18, l1: -32, r1: 28, l2: 22, bar: -14, inner: 40, r2: -26, nodeL: 12, nodeR: -12 };
const DIST: Record<string, number> = { apex: 46, l1: 62, r1: 62, l2: 70, bar: 58, inner: 50, r2: 70, nodeL: 52, nodeR: 52 };

export default function ExplodedView() {
  const { t } = useLang();
  const sec = useRef<HTMLElement>(null);
  const pieces = useRef<(SVGGElement | null)[]>([]);
  const labels = useRef<(HTMLDivElement | null)[]>([]);
  const capA = useRef<HTMLParagraphElement>(null);
  const capB = useRef<HTMLParagraphElement>(null);
  const meter = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const k = window.innerWidth < 600 ? 0.62 : isCoarse() ? 0.8 : 1;
    let last = -1;
    return onScroll(() => {
      const el = sec.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > window.innerHeight + 100) return;
      const p = sectionProgress(el, "sticky");
      if (Math.abs(p - last) < 0.0005) return;
      last = p;
      // apart in the middle of the scroll, together at both ends
      const raw = clamp((p - 0.08) / 0.84, 0, 1);
      const e = reducedMotion() ? 0.6 : Math.sin(raw * Math.PI) ** 0.8;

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
      if (capA.current) capA.current.style.opacity = String(clamp(1 - Math.abs(p - 0.32) * 4.5, 0, 1));
      if (capB.current) capB.current.style.opacity = String(clamp((p - 0.72) * 5, 0, 1));
      const together = Math.round((1 - e) * 100);
      if (meter.current) meter.current.textContent = String(together).padStart(3, "0");
      if (bar.current) bar.current.style.transform = `scaleX(${1 - e})`;
    });
  }, []);

  return (
    <section ref={sec} className="exploded" id="process">
      <div className="exploded__sticky">
        <div className="exploded__head">
          <span className="mono">EXP—02 / {t.exploded.label}</span>
          <span className="mono exploded__meter">
            <span className="exploded__bar">
              <span ref={bar} />
            </span>
            <span ref={meter}>100</span>% ASSEMBLED
          </span>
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
            <g opacity="0.08">
              {MARK.map((p) =>
                p.kind === "node" ? (
                  <circle key={p.id} cx={p.cx} cy={p.cy} r={p.r} fill="none" stroke="#fff" strokeWidth="0.6" strokeDasharray="2 3" />
                ) : (
                  <path key={p.id} d={piecePath(p)!} fill="none" stroke="#fff" strokeWidth="0.6" strokeDasharray="2 3" />
                ),
              )}
            </g>
            {MARK.map((p, i) => (
              <g key={p.id} ref={(n) => void (pieces.current[i] = n)}>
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
                  ref={(n) => void (labels.current[i] = n)}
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

        <div className="exploded__captions">
          <p ref={capA} className="exploded__cap" style={{ opacity: 0 }}>
            {t.exploded.a}
          </p>
          <p ref={capB} className="exploded__cap exploded__cap--b" style={{ opacity: 0 }}>
            {t.exploded.b}
          </p>
        </div>
      </div>
    </section>
  );
}
