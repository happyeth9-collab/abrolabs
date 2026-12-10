"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo } from "react";
import type { Member, SiteData } from "@/lib/types";
import { pick } from "@/lib/types";
import Footer from "./Footer";
import LogoMark from "./LogoMark";
import { useLang } from "./Providers";
import { SectionHead } from "./Section";

const ParticlePortrait = dynamic(() => import("./fx/ParticlePortrait"), { ssr: false });

const GROUPS: Member["group"][] = ["leader", "developer", "designer", "engineer"];

export default function TeamPage({ data }: { data: SiteData }) {
  const { t, lang } = useLang();
  const { team, settings: S } = data;
  const colors = useMemo<[string, string]>(() => [S.accent, S.accent2], [S.accent, S.accent2]);
  const lead = team.find((m) => m.group === "leader");

  return (
    <>
      <main className="teampage">
        <section className="teampage__hero">
          <div className="teampage__intro">
            <p className="mono">EXP—T / {t.team.label}</p>
            <h1 className="teampage__title">{t.team.title}</h1>
            <p className="teampage__sub">{t.team.sub}</p>
            <Link href="/" className="link-arrow">
              ← {t.common.back}
            </Link>
          </div>
          <ParticlePortrait src={lead?.photo_url || S.portrait_url || undefined} colors={colors} className="teampage__cloud" label={lead?.name} />
        </section>

        {GROUPS.map((g, gi) => {
          const people = team.filter((m) => m.group === g);
          if (!people.length) return null;
          return (
            <section key={g} className="sec">
              <SectionHead index={`T${gi + 1}`} label={t.groups[g]} aside={`${people.length} ${people.length === 1 ? "MEMBER" : "MEMBERS"}`} />
              <div className={`people ${g === "leader" ? "people--lead" : ""}`}>
                {people.map((m, i) => (
                  <article key={m.id} className="person" style={{ ["--i" as string]: i }}>
                    <div className="person__photo">
                      {m.photo_url ? (
                        <img src={m.photo_url} alt={m.name} loading="lazy" decoding="async" />
                      ) : (
                        <div className="person__ph">
                          <LogoMark size="46%" id={`p-${m.id}`} />
                        </div>
                      )}
                      <span className="person__scan" aria-hidden />
                      <span className="mono person__id">ID-{String(gi * 10 + i + 1).padStart(3, "0")}</span>
                    </div>
                    <div className="person__info">
                      <h3>{m.name}</h3>
                      <p className="mono">{pick(m, "role", lang)}</p>
                      {pick(m, "bio", lang) && <p className="person__bio">{pick(m, "bio", lang)}</p>}
                      <div className="person__links">
                        {m.github && (
                          <a href={m.github} target="_blank" rel="noreferrer">
                            GitHub ↗
                          </a>
                        )}
                        {m.linkedin && (
                          <a href={m.linkedin} target="_blank" rel="noreferrer">
                            LinkedIn ↗
                          </a>
                        )}
                        {m.telegram && (
                          <a href={m.telegram} target="_blank" rel="noreferrer">
                            Telegram ↗
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </main>
      <Footer settings={S} />
    </>
  );
}
