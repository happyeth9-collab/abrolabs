"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useLoop, pointer, useInView } from "@/lib/motion";
import type { SiteData } from "@/lib/types";
import { pick } from "@/lib/types";
import Footer from "./Footer";
import { useLang } from "./Providers";
import { SectionHead } from "./Section";

/** All projects as a list; hovering a row floats its cover beside the cursor. */
export default function WorkIndex({ data }: { data: SiteData }) {
  const { t, lang } = useLang();
  const { projects: all, services, settings } = data;
  const [cat, setCat] = useState("");
  // ?cat=cctv preselects a category (links from the services panels)
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("cat");
    if (c) setCat(c);
  }, []);
  const choose = (c: string) => {
    setCat(c);
    const u = new URL(window.location.href);
    if (c) u.searchParams.set("cat", c);
    else u.searchParams.delete("cat");
    window.history.replaceState(null, "", u);
  };
  const projects = cat ? all.filter((p) => p.service === cat) : all;
  const svcName = (slug: string | null) => {
    const s = services.find((x) => x.slug === slug);
    return s ? pick(s, "title", lang) : "";
  };
  const list = useRef<HTMLDivElement>(null);
  const float = useRef<HTMLDivElement>(null);
  const imgs = useRef<(HTMLDivElement | null)[]>([]);
  const st = useRef({ x: 0, y: 0, on: -1, shown: 0 });
  const inView = useInView(list);

  useLoop(inView, () => {
    const f = float.current;
    if (!f) return;
    const s = st.current;
    s.x += (pointer.px - s.x) * 0.16;
    s.y += (pointer.py - s.y) * 0.16;
    s.shown += ((s.on >= 0 ? 1 : 0) - s.shown) * 0.15;
    f.style.transform = `translate3d(${s.x + 24}px, ${s.y - 120}px, 0) scale(${0.85 + s.shown * 0.15})`;
    f.style.opacity = s.shown.toFixed(3);
  });

  const show = (i: number) => {
    st.current.on = i;
    imgs.current.forEach((el, k) => el?.classList.toggle("is-on", k === i));
  };

  return (
    <>
      <main className="workpage">
        <section className="workpage__hero">
          <p className="mono">EXP—W / {t.work.label}</p>
          <h1 className="workpage__title">{t.work.allTitle}</h1>
          <p className="workpage__sub">{t.work.allSub}</p>
        </section>

        <section className="sec" ref={list}>
          <SectionHead index="W1" label={t.work.label} aside={`${all.length} ${t.work.count}`} />
          <div className="workfilter" role="group" aria-label={t.work.service}>
            {[{ slug: "", label: t.work.filterAll, n: all.length }, ...services.map((s) => ({ slug: s.slug, label: pick(s, "title", lang), n: all.filter((p) => p.service === s.slug).length }))].map((c) => (
              <button key={c.slug || "all"} className={cat === c.slug ? "is-on" : ""} onClick={() => choose(c.slug)} aria-pressed={cat === c.slug}>
                {c.label}
                <span className="mono">{c.n}</span>
              </button>
            ))}
          </div>
          {projects.length === 0 && (
            <div className="workempty">
              <p>{t.work.empty}</p>
              <a href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`} className="btn btn--ghost">
                {settings.phone}
              </a>
            </div>
          )}
          <div className="worklist" onPointerLeave={() => show(-1)}>
            {projects.map((p, i) => (
              <Link
                key={p.id}
                href={`/work/${p.slug}`}
                className="workrow"
                onPointerEnter={(e) => e.pointerType === "mouse" && show(i)}
              >
                <span className="mono workrow__n">{String(i + 1).padStart(2, "0")}</span>
                <span className="workrow__thumb">
                  {p.image_url ? <img src={p.image_url} alt="" loading="lazy" decoding="async" /> : <span className={`gen gen-${i % 5}`} />}
                </span>
                <span className="workrow__title">{pick(p, "title", lang)}</span>
                <span className="workrow__cat">{svcName(p.service) || p.category}</span>
                <span className="mono workrow__year">{p.year ?? "—"}</span>
                <span className="workrow__arrow" aria-hidden>
                  →
                </span>
              </Link>
            ))}
          </div>
        </section>

        <div ref={float} className="workfloat" aria-hidden>
          {projects.map((p, i) => (
            <div key={p.id + cat} ref={(n) => void (imgs.current[i] = n)} className="workfloat__img">
              {p.image_url ? <img src={p.image_url} alt="" loading="lazy" decoding="async" /> : <span className={`gen gen-${i % 5}`}>{pick(p, "title", lang).slice(0, 1)}</span>}
            </div>
          ))}
        </div>
      </main>
      <Footer settings={settings} />
    </>
  );
}
