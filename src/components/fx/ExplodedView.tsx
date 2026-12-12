"use client";

import { useEffect, useRef } from "react";
import { MARK, STROKE, pieceCenter, pieceDir, piecePath } from "@/lib/mark";
import { clamp, ease, isCoarse, onScroll, reducedMotion } from "@/lib/motion";
import { useLang } from "../Providers";

// Per-piece spin and how far it travels (in viewBox units)
const SPIN: Record<string, number> = { apex: -18, l1: -32, r1: 28, l2: 22, bar: -14, inner: 40, r2: -26, nodeL: 12, nodeR: -12 };
const DIST: Record<string, number> = { apex: 46, l1: 62, r1: 62, l2: 70, bar: 58, inner: 50, r2: 70, nodeL: 52, nodeR: 52 };

/**
 * "How we build": a normal-flow section (no pinning, no extra scroll).
 * The logo breaks into the nine parts of a project while the section is on
 * screen; the list explains each part. The row nearest the middle of the
 * screen (or the hovered/tapped one) lights up its piece of the logo.
 */
export default function ExplodedView() {
  const { t } = useLang();
  const sec = useRef<HTMLElement>(null);
  const pieces = useRef<(SVGGElement | null)[]>([]);
  const labels = useRef<(HTMLDivElement | null)[]>([]);
  const rows = useRef<(HTMLLIElement | null)[]>([]);
  const meter = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const hover = useRef(-1);
  const apply = useRef<(force?: boolean) => void>(() => {});

  useEffect(() => {
    const k = window.innerWidth < 600 ? 0.62 : isCoarse() ? 0.8 : 1;
    // row centres relative to the section top, measured on resize only
    let centres: number[] = [];
    const measure = () => {
      const el = sec.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top;
      centres = rows.current.map((r) => {
        if (!r) return 0;
        const b = r.getBoundingClientRect();
        return b.top - top + b.height / 2;
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (sec.current) ro.observe(sec.current);

    let lastE = -1;
    let lastActive = -2;
    const run = (force = false) => {
      const el = sec.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      if (!force && (r.bottom < -100 || r.top > vh + 100)) return;
      // 0 as the section enters from below … 1 as it leaves at the top
      const p = clamp((vh - r.top) / (vh + r.height), 0, 1);
      const e = reducedMotion() ? 0.7 : ease(clamp((p - 0.06) / 0.22, 0, 1)) * ease(clamp((0.94 - p) / 0.2, 0, 1));

      // active part: hovered row, else the row nearest the middle of the screen
      let active = hover.current;
      if (active < 0 && e > 0.3) {
        const mid = vh * 0.5 - r.top;
        let best = Infinity;
        centres.forEach((c, i) => {
          const d = Math.abs(c - mid);
          if (d < best) {
            best = d;
            active = i;
          }
        });
        if (best > vh * 0.45) active = -1;
      }

      if (force || Math.abs(e - lastE) > 0.001) {
        lastE = e;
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
        const together = Math.round((1 - e) * 100);
        if (meter.current) meter.current.textContent = String(together).padStart(3, "0");
        if (bar.current) bar.current.style.transform = `scaleX(${1 - e})`;
      }

      if (active !== lastActive) {
        lastActive = active;
        MARK.forEach((_, i) => {
          const on = i === active;
          const dim = active >= 0 && !on;
          pieces.current[i]?.classList.toggle("is-on", on);
          pieces.current[i]?.classList.toggle("is-dim", dim);
          labels.current[i]?.classList.toggle("is-on", on);
          rows.current[i]?.classList.toggle("is-on", on);
        });
      }
    };
    apply.current = run;
    const off = onScroll(() => run());
    return () => {
      off();
      ro.disconnect();
    };
  }, []);

  const setHover = (i: number) => {
    hover.current = i;
    apply.current(true);
  };

  return (
    <section ref={sec} className="exploded" id="process">
      <div className="exploded__inner">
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
              {t.exploded.a} <span className="exploded__grad">{t.exploded.b}</span>
            </p>
            <ol className="exploded__list" onPointerLeave={() => setHover(-1)}>
              {MARK.map((p, i) => (
                <li
                  key={p.id}
                  ref={(node) => void (rows.current[i] = node)}
                  className="exploded__row"
                  tabIndex={0}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setHover(i)}
                  onClick={() => setHover(i)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(-1)}
                >
                  <span className="mono exploded__num">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{t.exploded.pieces[p.id]}</h3>
                  <p>{t.exploded.desc[p.id as keyof typeof t.exploded.desc]}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="exploded__aside">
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
      </div>
    </section>
  );
}
