"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { onScroll, sectionProgress } from "@/lib/motion";
import type { Project, Service, Settings } from "@/lib/types";
import { pick } from "@/lib/types";
import Footer from "./Footer";
import { useLang } from "./Providers";
import { SectionHead } from "./Section";

/** YouTube / TikTok links become embeds; anything else plays as a file. */
function videoEmbed(url: string): string | null {
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0&modestbranding=1`;
  const tt = url.match(/tiktok\.com\/.*\/video\/(\d+)/);
  if (tt) return `https://www.tiktok.com/embed/v2/${tt[1]}`;
  return null;
}

const list = (s: string | null) =>
  (s ?? "")
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);

export default function ProjectPage({ project: p, next, settings, index, service }: { project: Project; next: Project | null; settings: Settings; index: number; service?: Service }) {
  const { t, lang } = useLang();
  const cover = useRef<HTMLDivElement>(null);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const gallery = (p.gallery ?? []).filter(Boolean);
  const body = pick(p, "body", lang);
  const embed = p.video_url ? videoEmbed(p.video_url) : null;
  const tall = p.video_url?.includes("tiktok") || p.video_url?.includes("/shorts/");

  // Cover: slow zoom-out + lift while scrolling past
  useEffect(
    () =>
      onScroll(() => {
        const el = cover.current;
        if (!el) return;
        const k = sectionProgress(el);
        const img = el.firstElementChild as HTMLElement | null;
        if (img) img.style.transform = `scale(${1.18 - k * 0.18}) translateY(${(k - 0.5) * -6}%)`;
      }),
    [],
  );

  const step = useCallback(
    (d: number) => setLightbox((i) => (i === null ? i : (i + d + gallery.length) % gallery.length)),
    [gallery.length],
  );
  useEffect(() => {
    if (lightbox === null) return;
    const on = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", on);
    document.documentElement.classList.add("menu-open");
    return () => {
      window.removeEventListener("keydown", on);
      document.documentElement.classList.remove("menu-open");
    };
  }, [lightbox, step]);

  const facts: [string, string | null][] = [
    [t.work.client, p.client],
    [t.work.location, p.location],
    [t.work.year, p.year],
    [t.work.service, service ? pick(service, "title", lang) : null],
    [t.work.category, p.category],
  ];

  return (
    <>
      <main className="project">
        <header className="project__head">
          <Link href="/work" className="link-arrow project__back">
            ← {t.work.all}
          </Link>
          <p className="mono project__idx">
            CASE—{String(index + 1).padStart(2, "0")} · {p.category}
          </p>
          <h1 className="project__title">{pick(p, "title", lang)}</h1>
          {pick(p, "summary", lang) && <p className="project__summary">{pick(p, "summary", lang)}</p>}
          <dl className="project__facts">
            {facts
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k}>
                  <dt className="mono">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
          </dl>
          {p.url && (
            <a href={p.url} target="_blank" rel="noreferrer" className="btn project__live">
              {t.work.visit} <span aria-hidden>↗</span>
            </a>
          )}
        </header>

        <div ref={cover} className={`project__cover ${p.image_url ? "" : `gen gen-${index % 5}`}`}>
          {p.image_url ? <img src={p.image_url} alt={pick(p, "title", lang)} decoding="async" fetchPriority="high" /> : <span>{pick(p, "title", lang).slice(0, 1)}</span>}
        </div>

        {(body || list(p.services).length > 0 || list(p.tech).length > 0) && (
          <section className="sec project__story">
            <SectionHead index="C1" label={t.work.story} />
            <div className="project__storygrid">
              <div className="project__body">
                {body.split(/\n{2,}/).map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
              <aside className="project__tags">
                {list(p.services).length > 0 && (
                  <div>
                    <p className="mono">{t.work.services}</p>
                    <ul>
                      {list(p.services).map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {list(p.tech).length > 0 && (
                  <div>
                    <p className="mono">{t.work.tech}</p>
                    <ul className="project__chips">
                      {list(p.tech).map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </aside>
            </div>
          </section>
        )}

        {p.video_url && (
          <section className="sec">
            <SectionHead index="C2" label={t.work.video} />
            <div className={`project__video ${tall ? "is-tall" : ""}`}>
              {embed ? (
                <iframe src={embed} title={pick(p, "title", lang)} loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen />
              ) : (
                <video src={p.video_url} poster={p.image_url ?? undefined} controls playsInline preload="metadata" />
              )}
            </div>
          </section>
        )}

        {gallery.length > 0 && (
          <section className="sec">
            <SectionHead index="C3" label={t.work.gallery} aside={`${gallery.length} ${t.work.images}`} />
            <div className="project__gallery">
              {gallery.map((src, i) => (
                <button key={src + i} className="project__shot" onClick={() => setLightbox(i)} style={{ ["--i" as string]: i }}>
                  <img src={src} alt="" loading="lazy" decoding="async" />
                </button>
              ))}
            </div>
          </section>
        )}

        {next && (
          <Link href={`/work/${next.slug}`} className="project__next">
            <span className="mono">{t.work.next}</span>
            <span className="project__nexttitle">{pick(next, "title", lang)}</span>
            <span className="project__nextarrow" aria-hidden>
              →
            </span>
          </Link>
        )}
      </main>

      {lightbox !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" onClick={() => setLightbox(null)}>
          <img src={gallery[lightbox]} alt="" onClick={(e) => e.stopPropagation()} />
          <span className="mono lightbox__n">
            {lightbox + 1} / {gallery.length}
          </span>
          {gallery.length > 1 && (
            <>
              <button
                className="lightbox__nav lightbox__nav--prev"
                aria-label="Previous"
                onClick={(e) => {
                  e.stopPropagation();
                  step(-1);
                }}
              >
                ←
              </button>
              <button
                className="lightbox__nav lightbox__nav--next"
                aria-label="Next"
                onClick={(e) => {
                  e.stopPropagation();
                  step(1);
                }}
              >
                →
              </button>
            </>
          )}
          <button className="lightbox__close" aria-label="Close">
            ✕
          </button>
        </div>
      )}
      <Footer settings={settings} />
    </>
  );
}
