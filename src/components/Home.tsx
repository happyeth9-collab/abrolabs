"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo } from "react";
import { socialUrl } from "@/lib/social";
import type { SiteData } from "@/lib/types";
import { pick } from "@/lib/types";
import ContactForm from "./ContactForm";
import Footer, { Socials } from "./Footer";
import { useLang } from "./Providers";
import { SectionHead, SocialIcon } from "./Section";
import BeforeAfter from "./fx/BeforeAfter";
import DitherBurst from "./fx/DitherBurst";
import ExplodedView from "./fx/ExplodedView";
import FloatLayer, { type FloatItem } from "./fx/FloatLayer";
import NeedleField from "./fx/NeedleField";
import ImageAccordion from "./fx/ImageAccordion";
import SpiralGallery from "./fx/SpiralGallery";
import VenomButton from "./fx/VenomButton";

// Heavier canvases load only in the browser, after the first paint
const LiquidText = dynamic(() => import("./fx/LiquidText"), { ssr: false });
const AsciiVideo = dynamic(() => import("./fx/AsciiVideo"), { ssr: false });
const ParticlePortrait = dynamic(() => import("./fx/ParticlePortrait"), { ssr: false });

// Background illustrations per section (they pop in as each section arrives)
const FLOAT: Record<string, FloatItem[]> = {
  services: [
    { kind: "router", right: "2%", top: "-0.5rem", size: 170, rot: 6, depth: 0.12 },
    { kind: "dome", right: "21%", top: "0.5rem", size: 130, rot: -8, depth: 0.22 },
    { kind: "plane", right: "38%", top: "2.5rem", size: 120, rot: -4, depth: 0.3, desktopOnly: true },
    { kind: "cable", left: "-1.5rem", bottom: "-1rem", size: 170, rot: 0, depth: 0.1, desktopOnly: true },
  ],
  ba: [
    { kind: "phone", right: "3%", top: "-1.5rem", size: 120, rot: 8, depth: 0.2 },
    { kind: "chart", right: "15%", top: "0.5rem", size: 190, rot: -6, depth: 0.12, desktopOnly: true },
  ],
  cctv: [
    { kind: "bullet", right: "4%", top: "-1.5rem", size: 270, rot: 0, depth: 0.1, track: true },
    { kind: "dome", right: "30%", top: "0.5rem", size: 120, rot: 4, depth: 0.25, desktopOnly: true },
    { kind: "shield", left: "1%", bottom: "0.5rem", size: 110, rot: -10, depth: 0.18 },
    { kind: "nvr", right: "3%", bottom: "-0.5rem", size: 210, rot: 3, depth: 0.12, desktopOnly: true },
  ],
  team: [{ kind: "tools", right: "3%", top: "0.5rem", size: 140, rot: 8, depth: 0.2 }],
  contact: [
    { kind: "plane", right: "3%", top: "0rem", size: 170, rot: -6, depth: 0.25 },
    { kind: "laptop", right: "20%", top: "0.5rem", size: 170, rot: 5, depth: 0.12, desktopOnly: true },
  ],
};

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
          <NeedleField colors={colors} className="hero__field" />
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
            <SectionHead index="01" label={t.liquid.label} />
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
          <section className="sec has-flt" id="services">
            <FloatLayer items={FLOAT.services} />
            <SectionHead index="03" label={t.services.label} title={t.services.title} aside={t.services.hint} />
            <ImageAccordion services={services} projects={projects} />
          </section>
        )}

        {/* ─────────────── BEFORE / AFTER ─────────────── */}
        {on.beforeAfter && (
          <section className="sec has-flt">
            <FloatLayer items={FLOAT.ba} />
            <SectionHead index="04" label={t.ba.label} title={t.ba.title} desc={t.ba.desc} />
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

        {/* ─────────────── CCTV (ASCII live feed) ─────────────── */}
        {on.ascii && (
          <section className="sec has-flt">
            <FloatLayer items={FLOAT.cctv} />
            <SectionHead index="06" label={t.ascii.label} title={t.ascii.title} desc={t.ascii.desc} aside="● REC" />
            <AsciiVideo src={S.ascii_video_url || undefined} colors={colors} />
            <div className="sec__cta">
              <Link href="/work?cat=cctv" className="btn btn--ghost">
                {t.ascii.cta} <span aria-hidden>→</span>
              </Link>
            </div>
          </section>
        )}

        {/* ─────────────── TEAM ─────────────── */}
        {on.team && (
          <section className="sec team-teaser has-flt">
            <FloatLayer items={FLOAT.team} />
            <SectionHead index="07" label={t.team.label} />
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
          <section className="sec contact has-flt" id="contact">
            <FloatLayer items={FLOAT.contact} />
            <SectionHead index="08" label={t.contact.label} />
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
                  <VenomButton href={socialUrl("telegram", S.telegram) || `tel:${tel}`} colors={colors}>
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
