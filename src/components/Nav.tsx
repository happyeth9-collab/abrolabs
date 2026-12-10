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
      el.classList.toggle("is-hidden", y > 300 && y > lastY + 2);
      if (y < lastY - 2 || y < 300) el.classList.remove("is-hidden");
      el.classList.toggle("is-solid", y > 40);
      lastY = y;
    });
  }, []);

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open);
  }, [open]);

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
            <Link key={href} href={href} className="nav__link">
              <span className="mono">0{i + 1}</span>
              {label}
            </Link>
          ))}
        </nav>
        <div className="nav__right">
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
            <Link key={href} href={href} onClick={() => setOpen(false)} style={{ ["--i" as string]: i }} tabIndex={open ? 0 : -1}>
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
