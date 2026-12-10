"use client";

import { useEffect, useRef } from "react";
import { clamp } from "@/lib/motion";
import { useLang } from "../Providers";

/**
 * Drag the divider: left of it is the raw idea (wireframe + notes),
 * right of it is the finished product. Two complete layouts, one clip.
 */
export default function BeforeAfter() {
  const { t } = useLang();
  const box = useRef<HTMLDivElement>(null);
  const pos = useRef(0.5);
  const dragging = useRef(false);

  const set = (v: number) => {
    pos.current = clamp(v, 0, 1);
    box.current?.style.setProperty("--split", `${pos.current * 100}%`);
  };

  useEffect(() => {
    const el = box.current!;
    // Gentle hint: sweep once when it first comes into view
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const sweep = (now: number) => {
          if (dragging.current) return;
          const k = Math.min((now - start) / 1600, 1);
          set(0.5 + Math.sin(k * Math.PI * 2) * 0.18 * (1 - k));
          if (k < 1) requestAnimationFrame(sweep);
        };
        requestAnimationFrame(sweep);
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const fromEvent = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    set((e.clientX - r.left) / r.width);
  };

  return (
    <div
      ref={box}
      className="ba"
      style={{ ["--split" as string]: "50%" }}
      onPointerDown={(e) => {
        dragging.current = true;
        (e.target as Element).setPointerCapture?.(e.pointerId);
        box.current!.classList.add("is-drag");
        fromEvent(e);
      }}
      onPointerMove={(e) => dragging.current && fromEvent(e)}
      onPointerUp={() => {
        dragging.current = false;
        box.current!.classList.remove("is-drag");
      }}
      onPointerCancel={() => (dragging.current = false)}
    >
      {/* AFTER (full layer underneath) */}
      <div className="ba__layer ba__after" aria-label={t.ba.after}>
        <div className="mock">
          <div className="mock__bar">
            <i />
            <i />
            <i />
            <span>clinic.example.et</span>
          </div>
          <div className="mock__body">
            <div className="mock__nav">
              <b>Your Clinic</b>
              <span>Services</span>
              <span>Doctors</span>
              <span>Book</span>
            </div>
            <div className="mock__hero">
              <div>
                <span className="mock__pill">Open today · 24h emergency</span>
                <h4>Care that comes to you.</h4>
                <p>Book a specialist in under a minute — in Amharic, Afaan Oromo or English.</p>
                <div className="mock__btns">
                  <span className="mock__btn">Book appointment</span>
                  <span className="mock__btn mock__btn--ghost">Call now</span>
                </div>
              </div>
              <div className="mock__card">
                <span className="mock__avatar" />
                <div>
                  <b>Next available</b>
                  <small>Today · 14:30 · Surgery</small>
                </div>
                <div className="mock__chart">
                  {[40, 62, 48, 80, 66, 92, 74].map((h, i) => (
                    <i key={i} style={{ height: `${h}%` }} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
        <span className="ba__tag ba__tag--after mono">{t.ba.after}</span>
      </div>

      {/* BEFORE (clipped on top) */}
      <div className="ba__layer ba__before" aria-label={t.ba.before}>
        <div className="sketch">
          <div className="sketch__bar">
            <span>[ browser ]</span>
            <span>???.et</span>
          </div>
          <div className="sketch__body">
            <div className="sketch__nav">
              <span className="box">LOGO?</span>
              <span>menu · menu · menu</span>
            </div>
            <div className="sketch__hero">
              <div>
                <span className="sketch__line w60" />
                <span className="sketch__line w90 big" />
                <span className="sketch__line w70 big" />
                <span className="sketch__line w80" />
                <div className="sketch__btns">
                  <span className="box">BUTTON</span>
                  <span className="box">call??</span>
                </div>
              </div>
              <div className="box sketch__img">
                <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                  <line x1="0" y1="0" x2="100" y2="100" />
                  <line x1="100" y1="0" x2="0" y2="100" />
                </svg>
                <span>photo here</span>
              </div>
            </div>
            <pre className="sketch__code">{`// TODO: booking form
// support 3 languages?
// must be FAST on 3G
<Hero title={...} />`}</pre>
            <span className="sketch__note n1">make it feel trustworthy</span>
            <span className="sketch__note n2">← too slow on mobile</span>
          </div>
        </div>
        <span className="ba__tag mono">{t.ba.before}</span>
      </div>

      <div
        className="ba__handle"
        role="slider"
        tabIndex={0}
        aria-label={`${t.ba.before} / ${t.ba.after}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={50}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") set(pos.current - 0.05);
          if (e.key === "ArrowRight") set(pos.current + 0.05);
        }}
      >
        <span className="ba__knob">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
            <path d="M9 6l-6 6 6 6M15 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <span className="ba__drag mono">{t.ba.drag}</span>
      </div>
    </div>
  );
}
