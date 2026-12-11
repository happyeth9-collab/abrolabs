"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LANG_SHORT } from "@/lib/i18n";
import { onScroll } from "@/lib/motion";
import { LANGS } from "@/lib/types";
import LogoMark, { Wordmark } from "./LogoMark";
import { useLang } from "./Providers";

export function LangSwitch({ className = "" }: { className?: string }) {
  const { lang, setLang } = useLang();
  return (
    <div className={`langswitch ${className}`} role="group" aria-label="Language">
      {LANGS.map((l) => (
        <button key={l} className={l === lang ? "is-on" : ""} onClick={() => setLang(l)} aria-pressed={l === lang} lang={l}>
          {LANG_SHORT[l]}
        </button>
      ))}
    </div>
  );
}

/** Light is the default; the choice is remembered per visitor. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const { t } = useLang();
  const toggle = () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.classList.add("theme-switching");
    root.dataset.theme = next;
    try {
      localStorage.setItem("abro-theme", next);
    } catch {}
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next === "dark" ? "#07080d" : "#f6f5f1");
    window.dispatchEvent(new Event("abro-theme"));
    setTimeout(() => root.classList.remove("theme-switching"), 450);
  };
  return (
    <button className={`themetoggle ${className}`} onClick={toggle} aria-label={t.theme.toggle} title={t.theme.toggle}>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden>
        {/* sun (shown in light mode) */}
        <g className="themetoggle__sun">
          <circle cx="12" cy="12" r="4.2" />
          <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
        </g>
        {/* moon (shown in dark mode) */}
        <path className="themetoggle__moon" d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
      </svg>
    </button>
  );
}

export default function Nav() {
  const { t } = useLang();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    let lastY = 0;
    return onScroll(({ y }) => {
      const el = ref.current;
      if (!el) return;
      // big jumps are programmatic (menu / anchor links): keep the bar visible
      const d = y - lastY;
      if (d > 2 && d < 250 && y > 300) el.classList.add("is-hidden");
      else if (d >= 250) el.classList.remove("is-hidden");
      if (y < lastY - 2 || y < 300) el.classList.remove("is-hidden");
      el.classList.toggle("is-solid", y > 40);
      lastY = y;
    });
  }, []);

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open);
  }, [open]);

  // Same-page anchors: one controlled scroll instead of Next's native jump + Lenis correction.
  const goAnchor = (e: React.MouseEvent<HTMLAnchorElement>, href: string, fromMenu: boolean) => {
    if (!href.startsWith("#")) return;
    const el = document.querySelector<HTMLElement>(href);
    if (!el) return;
    e.preventDefault();
    e.stopPropagation();
    if (fromMenu) {
      document.documentElement.classList.remove("menu-open");
      setOpen(false);
    }
    const lenis = (window as unknown as { __lenis?: { scrollTo: (t: HTMLElement, o?: object) => void } }).__lenis;
    // from the menu: jump while the closing menu still covers the page
    if (lenis) lenis.scrollTo(el, { offset: -40, immediate: fromMenu, force: true, duration: 1.2 });
    else el.scrollIntoView({ behavior: fromMenu ? "auto" : "smooth" });
    history.replaceState(history.state, "", href);
  };

  const home = path === "/" ? "" : "/";
  const links = [
    ["/work", t.nav.work],
    [`${home}#services`, t.nav.services],
    [`${home}#process`, t.nav.process],
    ["/team", t.nav.team],
    [`${home}#contact`, t.nav.contact],
  ];

  return (
    <>
      <header className="nav" ref={ref}>
        <Link href="/" className="nav__brand" aria-label="AbroLabs home">
          <LogoMark size={30} id="nav" />
          <Wordmark />
        </Link>
        <nav className="nav__links" aria-label="Main">
          {links.map(([href, label], i) => (
            <Link key={href} href={href} className="nav__link" onClick={(e) => goAnchor(e, href, false)}>
              <span className="mono">0{i + 1}</span>
              {label}
            </Link>
          ))}
        </nav>
        <div className="nav__right">
          <ThemeToggle />
          <LangSwitch />
          <button className="nav__burger" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="menu">
            <span className="sr-only">{open ? t.nav.close : t.nav.menu}</span>
            <i />
            <i />
          </button>
        </div>
      </header>

      <div id="menu" className={`menu ${open ? "is-open" : ""}`} aria-hidden={!open}>
        <nav className="menu__links">
          {links.map(([href, label], i) => (
            <Link key={href} href={href} onClick={(e) => {
                if (href.startsWith("#")) goAnchor(e, href, true);
                else setOpen(false);
              }} style={{ ["--i" as string]: i }} tabIndex={open ? 0 : -1}>
              <span className="mono">0{i + 1}</span>
              {label}
            </Link>
          ))}
        </nav>
        <LangSwitch className="menu__lang" />
      </div>
    </>
  );
}
