"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo } from "react";
import type { SiteData } from "@/lib/types";
import { pick } from "@/lib/types";
import ContactForm from "./ContactForm";
import Footer, { Socials } from "./Footer";
import { useLang } from "./Providers";
import { SectionHead, SocialIcon } from "./Section";
import BeforeAfter from "./fx/BeforeAfter";
import DitherBurst from "./fx/DitherBurst";
import ExplodedView from "./fx/ExplodedView";
import ImageAccordion from "./fx/ImageAccordion";
import SpiralGallery from "./fx/SpiralGallery";
import VenomButton from "./fx/VenomButton";

// Heavier canvases load only in the browser, after the first paint
const LiquidText = dynamic(() => import("./fx/LiquidText"), { ssr: false });
const AsciiVideo = dynamic(() => import("./fx/AsciiVideo"), { ssr: false });
const DepthParallax = dynamic(() => import("./fx/DepthParallax"), { ssr: false });
const ParticlePortrait = dynamic(() => import("./fx/ParticlePortrait"), { ssr: false });

export default function Home({ data }: { data: SiteData }) {
  const { t, lang } = useLang();
  const { settings: S, services, projects, team } = data;
  const colors = useMemo<[string, string]>(() => [S.accent, S.accent2], [S.accent, S.accent2]);
  const on = S.sections;
  const tel = S.phone.replace(/[^\d+]/g, "");
  const liquidLines = useMemo<[string, string]>(() => ["አብሮ · abro", t.liquid.line], [t.liquid.line]);
  const leaders = team.filter((m) => m.group === "leader");

  return (
    <>
      <main className="home">
        {/* ─────────────── HERO ─────────────── */}
        <section className="hero">
          <div className="hero__grid" aria-hidden />
          <DitherBurst colors={colors} className="hero__fx" />
          <div className="hero__inner">
            <p className="mono hero__eyebrow">
              <span className="dot is-live" /> {t.hero.eyebrow}
            </p>
            <h1 className="hero__title">
              <span className="line">
                <span>{t.hero.l1}</span>
              </span>
              <span className="line">
                <em>{t.hero.l2}</em>
              </span>
            </h1>
            <p className="hero__sub">{t.hero.sub}</p>
            <div className="hero__ctas">
              <VenomButton href="#contact" colors={colors}>
                {t.hero.cta}
              </VenomButton>
              <Link href="#work" className="link-arrow">
                {t.hero.cta2} <span aria-hidden>↘</span>
              </Link>
            </div>
          </div>

          <aside className="define" lang="am">
            <p className="define__word">
              አብሮ <span className="mono">/ab·ro/</span>
            </p>
            <p className="define__def" lang={lang}>
              <i className="mono">{t.define.pos}</i> {t.define.def}
            </p>
          </aside>

          <div className="hero__foot mono">
            <span>9.0300° N, 38.7400° E</span>
            <span className="hero__scroll">{t.hero.scroll} ↓</span>
            <span>EST. ADDIS ABABA</span>
          </div>
        </section>

        {/* ─────────────── MARQUEE ─────────────── */}
        <div className="marquee" aria-hidden>
          <div className="marquee__track">
            {[0, 1].map((k) => (
              <span key={k}>
                {services.map((s) => (
                  <span key={s.id}>
                    {pick(s, "title", lang)} <b>✦</b>
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>

        {/* ─────────────── LIQUID ─────────────── */}
        {on.liquid && (
          <section className="sec sec--liquid">
            <SectionHead index="01" label={t.liquid.label} aside="LIQUID · v = scroll" />
            <LiquidText lines={liquidLines} colors={colors} className="liquid" />
            <div className="facts">
              {t.facts.map(([n, l]) => (
                <div key={l} className="fact">
                  <b>{n}</b>
                  <span>{l}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ─────────────── EXPLODED ─────────────── */}
        {on.exploded && <ExplodedView />}

        {/* ─────────────── SERVICES ─────────────── */}
        {on.services && (
          <section className="sec" id="services">
            <SectionHead index="03" label={t.services.label} title={t.services.title} aside={t.services.hint} />
            <ImageAccordion services={services} projects={projects} />
          </section>
        )}

        {/* ─────────────── BEFORE / AFTER ─────────────── */}
        {on.beforeAfter && (
          <section className="sec">
            <SectionHead index="04" label={t.ba.label} title={t.ba.title} aside="DRAG ⟷" />
            <BeforeAfter />
          </section>
        )}

        {/* ─────────────── WORK ─────────────── */}
        {on.work && (
          <section className="sec sec--work" id="work">
            <SectionHead index="05" label={t.work.label} aside={`${projects.length} ${t.work.count}`} />
            <SpiralGallery projects={projects} services={services}>
              <h2 className="spiral__title">{t.work.title}</h2>
              <p className="mono spiral__note">{t.work.note}</p>
            </SpiralGallery>
            <div className="sec__cta">
              <Link href="/work" className="btn btn--ghost">
                {t.work.all} <span aria-hidden>→</span>
              </Link>
            </div>
          </section>
        )}

        {/* ─────────────── ASCII ─────────────── */}
        {on.ascii && (
          <section className="sec">
            <SectionHead index="06" label={t.ascii.label} title={t.ascii.title} aside="RAMP · .,:;-=+*xoX#%@" />
            <AsciiVideo src={S.ascii_video_url || undefined} colors={colors} />
          </section>
        )}

        {/* ─────────────── DEPTH ─────────────── */}
        {on.depth && (
          <section className="sec">
            <SectionHead index="07" label={t.depth.label} title={t.depth.title} aside="2D → 2.5D" />
            <DepthParallax image={S.depth_image_url || undefined} depth={S.depth_map_url || undefined} colors={colors} />
          </section>
        )}

        {/* ─────────────── TEAM ─────────────── */}
        {on.team && (
          <section className="sec team-teaser">
            <SectionHead index="08" label={t.team.label} aside="POINT CLOUD · 3D" />
            <div className="team-teaser__grid">
              <ParticlePortrait
                src={S.portrait_url || leaders[0]?.photo_url || undefined}
                colors={colors}
                className="team-teaser__cloud"
                label={leaders[0]?.name ?? "AbroLabs"}
              />
              <div className="team-teaser__text">
                <h2 className="shead__title">{t.team.title}</h2>
                <p>{t.team.sub}</p>
                <ul className="team-teaser__roles">
                  {team.slice(0, 6).map((m) => (
                    <li key={m.id}>
                      <span className="mono">{t.groups[m.group]}</span>
                      {pick(m, "role", lang)}
                    </li>
                  ))}
                </ul>
                <Link href="/team" className="btn btn--ghost">
                  {t.team.cta} <span aria-hidden>→</span>
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* ─────────────── CONTACT ─────────────── */}
        {on.contact && (
          <section className="sec contact" id="contact">
            <SectionHead index="09" label={t.contact.label} aside="OPEN CHANNEL" />
            <div className="contact__grid">
              <div>
                <h2 className="contact__title">{t.contact.title}</h2>
                <p className="mono contact__label">{t.contact.call}</p>
                <a href={`tel:${tel}`} className="contact__phone">
                  <SocialIcon name="phone" /> {S.phone}
                </a>
                <p className="mono contact__label">{t.contact.or}</p>
                <Socials settings={S} className="socials--big" />
                <div className="contact__venom">
                  <VenomButton href={S.telegram || `tel:${tel}`} colors={colors}>
                    Telegram
                  </VenomButton>
                </div>
              </div>
              <ContactForm services={services} settings={S} />
            </div>
          </section>
        )}
      </main>
      <Footer settings={S} />
    </>
  );
}
