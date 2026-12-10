"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { DICTS, type Dict } from "@/lib/i18n";
import { emitScroll, reducedMotion } from "@/lib/motion";
import { scanReveals } from "@/lib/reveal";
import type { Lang } from "@/lib/types";

type LangCtx = { lang: Lang; t: Dict; setLang: (l: Lang) => void };
const Ctx = createContext<LangCtx>({ lang: "en", t: DICTS.en, setLang: () => {} });

export const useLang = () => useContext(Ctx);

export function Providers({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const saved = localStorage.getItem("abro-lang") as Lang | null;
    if (saved && saved in DICTS) setLangState(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    localStorage.setItem("abro-lang", l);
    setLangState(l);
  }, []);

  // Smooth scroll on desktop, native on touch. Either way every effect
  // reads the same scroll signal.
  useEffect(() => {
    if (reducedMotion()) {
      let last = window.scrollY;
      const on = () => {
        emitScroll(window.scrollY, window.scrollY - last);
        last = window.scrollY;
      };
      window.addEventListener("scroll", on, { passive: true });
      return () => window.removeEventListener("scroll", on);
    }
    const lenis = new Lenis({ autoRaf: true, lerp: 0.11, anchors: { offset: -40 } });
    lenis.on("scroll", (l: Lenis) => emitScroll(l.scroll, l.velocity));
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    return () => lenis.destroy();
  }, []);

  // Scroll reveals: rescan after every navigation (content can stream in late)
  const path = usePathname();
  useEffect(() => {
    const raf = requestAnimationFrame(scanReveals);
    const t1 = setTimeout(scanReveals, 400);
    const t2 = setTimeout(scanReveals, 1500);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [path]);

  return <Ctx.Provider value={{ lang, t: DICTS[lang], setLang }}>{children}</Ctx.Provider>;
}
