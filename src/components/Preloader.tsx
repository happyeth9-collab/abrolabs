"use client";

import { useEffect, useRef, useState } from "react";
import LogoMark from "./LogoMark";
import { useLang } from "./Providers";

/**
 * The mark's pieces fly in and lock together while a counter runs,
 * then the screen splits open. Shown once per browser session.
 */
export default function Preloader() {
  const { t } = useLang();
  const [phase, setPhase] = useState<"on" | "out" | "gone">("on");
  const numRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (sessionStorage.getItem("abro-loaded")) {
      setPhase("gone");
      return;
    }
    document.documentElement.classList.add("is-loading");
    const start = performance.now();
    const MIN = 1600;
    const MAX = 3200;
    let loaded = document.readyState === "complete";
    const onLoad = () => (loaded = true);
    window.addEventListener("load", onLoad);
    let raf = 0;
    let shown = 0;
    const tick = (now: number) => {
      const el = now - start;
      const target = loaded ? Math.min(1, el / MIN) : Math.min(0.9, el / MAX);
      shown += (target - shown) * 0.12;
      if (numRef.current) numRef.current.textContent = String(Math.round(shown * 100)).padStart(3, "0");
      if ((loaded && el >= MIN && shown > 0.995) || el > MAX) {
        if (numRef.current) numRef.current.textContent = "100";
        setPhase("out");
        sessionStorage.setItem("abro-loaded", "1");
        document.documentElement.classList.remove("is-loading");
        setTimeout(() => setPhase("gone"), 1100);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("load", onLoad);
      document.documentElement.classList.remove("is-loading");
    };
  }, []);

  if (phase === "gone") return null;
  return (
    <div className={`preloader ${phase === "out" ? "is-out" : ""}`} aria-hidden>
      <div className="preloader__half preloader__half--top" />
      <div className="preloader__half preloader__half--bottom" />
      <div className="preloader__core">
        <LogoMark size={120} id="pl" className="preloader__mark" />
        <div className="preloader__meta">
          <span className="mono">{t.loader}</span>
          <span className="mono preloader__num" ref={numRef}>
            000
          </span>
        </div>
      </div>
    </div>
  );
}
