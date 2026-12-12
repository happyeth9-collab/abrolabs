import { socialUrl, type SocialKind } from "./social";
import type { Member, SiteData } from "./types";

/** Canonical address of the site (Netlify env can override). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://abrolabs.com").replace(/\/+$/, "");

export const ORG_NAME = "AbroLabs";
export const ORG_ALT = ["Abro Labs", "አብሮ ላብስ", "Abro Labs Ethiopia"];
export const ORG_DESC =
  "AbroLabs is a software, web, IT and design company in Addis Ababa and Sheger City, Ethiopia. It builds websites, mobile apps, Telegram bots, school and business ERP systems, and installs networks and CCTV security cameras.";

const SOCIALS: SocialKind[] = ["telegram", "tiktok", "github", "linkedin", "facebook", "instagram", "youtube"];

/** The leader: first published member in the "leader" group. */
export function leaderOf(team: Member[]): Member | undefined {
  return team.find((m) => m.group === "leader" && m.name && m.name !== ORG_NAME);
}

function memberLinks(m: Member) {
  return [socialUrl("github", m.github ?? ""), socialUrl("linkedin", m.linkedin ?? ""), socialUrl("telegram", m.telegram ?? "")].filter(
    (x): x is string => !!x,
  );
}

function person(m: Member) {
  const links = memberLinks(m);
  return {
    "@type": "Person",
    "@id": `${SITE_URL}/team#${encodeURIComponent(m.name.toLowerCase().replace(/\s+/g, "-"))}`,
    name: m.name,
    jobTitle: m.role_en || undefined,
    description: m.bio_en?.trim() || undefined,
    image: m.photo_url || undefined,
    worksFor: { "@id": `${SITE_URL}/#org` },
    url: `${SITE_URL}/team`,
    ...(links.length ? { sameAs: links } : {}),
  };
}

/** Organization + LocalBusiness + WebSite graph for every page. */
export function siteJsonLd({ settings, team, services }: SiteData) {
  const leader = leaderOf(team);
  const real = team.filter((m) => m.name && m.name !== ORG_NAME);
  const sameAs = SOCIALS.map((k) => socialUrl(k, (settings as unknown as Record<string, string>)[k] ?? "")).filter(
    (x): x is string => !!x,
  );
  const phone = settings.phone?.replace(/[^\d+]/g, "") || undefined;
  const isFounder = leader && /found/i.test(`${leader.role_en ?? ""}`);

  const org = {
    "@type": ["Organization", "ProfessionalService"],
    "@id": `${SITE_URL}/#org`,
    name: ORG_NAME,
    alternateName: ORG_ALT,
    url: SITE_URL,
    logo: `${SITE_URL}/brand/abrolabs-logo.png`,
    image: `${SITE_URL}/brand/abrolabs-logo.png`,
    description: ORG_DESC,
    slogan: "We build it together",
    telephone: phone,
    email: settings.email || undefined,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Addis Ababa",
      addressRegion: "Addis Ababa",
      addressCountry: "ET",
    },
    areaServed: [
      { "@type": "City", name: "Addis Ababa" },
      { "@type": "City", name: "Sheger City" },
      { "@type": "Country", name: "Ethiopia" },
    ],
    knowsLanguage: ["en", "am", "om"],
    knowsAbout: services.map((s) => s.title_en).filter(Boolean),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "AbroLabs services",
      itemListElement: services.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.title_en, description: s.body_en || undefined },
      })),
    },
    ...(leader ? (isFounder ? { founder: { "@id": person(leader)["@id"] } } : {}) : {}),
    ...(real.length ? { employee: real.map((m) => ({ "@id": person(m)["@id"] })), numberOfEmployees: real.length } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };

  return {
    "@context": "https://schema.org",
    "@graph": [
      org,
      ...real.map(person),
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: ORG_NAME,
        alternateName: ORG_ALT,
        publisher: { "@id": `${SITE_URL}/#org` },
        inLanguage: ["en", "am", "om"],
      },
    ],
  };
}

/** Safe to drop into a <script type="application/ld+json">. */
export const ldJson = (v: unknown) => JSON.stringify(v).replace(/</g, "\\u003c");

/** Plain-text summary for AI assistants and crawlers (/llms.txt). */
export function llmsText({ settings, team, services, projects }: SiteData) {
  const leader = leaderOf(team);
  const real = team.filter((m) => m.name && m.name !== ORG_NAME);
  const links = SOCIALS.map((k) => [k, socialUrl(k, (settings as unknown as Record<string, string>)[k] ?? "")] as const).filter(
    ([, u]) => !!u,
  );
  const L: string[] = [];
  L.push(`# ${ORG_NAME}`, "");
  L.push(`> ${ORG_DESC}`, "");
  L.push(`Also written: ${ORG_ALT.join(", ")}. Slogan: "We build it together". "Abro" (አብሮ) is Amharic for "together".`, "");
  if (leader) L.push(`AbroLabs is led by ${leader.name}${leader.role_en ? ` (${leader.role_en.trim()})` : ""}.`, "");
  L.push("## Facts");
  L.push(`- Website: ${SITE_URL}`);
  L.push(`- Location: ${settings.address || "Addis Ababa and Sheger City, Ethiopia"}`);
  if (settings.phone) L.push(`- Phone / WhatsApp / Telegram: ${settings.phone}`);
  if (settings.email) L.push(`- Email: ${settings.email}`);
  L.push("- Languages: English, Amharic (አማርኛ), Afaan Oromo");
  for (const [k, u] of links) L.push(`- ${k[0].toUpperCase()}${k.slice(1)}: ${u}`);
  L.push("");
  L.push("## Services");
  for (const s of services) L.push(`- ${s.title_en}${s.body_en ? `: ${s.body_en.replace(/\s+/g, " ").trim()}` : ""}`);
  L.push("");
  if (real.length) {
    L.push("## Team");
    for (const m of real) L.push(`- ${m.name}${m.role_en ? ` — ${m.role_en.trim()}` : ""}${m.group === "leader" ? " (leader)" : ""}`);
    L.push(`- Full team: ${SITE_URL}/team`, "");
  }
  if (projects.length) {
    L.push("## Selected work");
    for (const p of projects)
      L.push(`- [${p.title_en}](${SITE_URL}/work/${p.slug})${p.summary_en ? `: ${p.summary_en.replace(/\s+/g, " ").trim()}` : ""}`);
    L.push("");
  }
  L.push("## Pages");
  L.push(`- [Home](${SITE_URL}/)`, `- [Work](${SITE_URL}/work)`, `- [Team](${SITE_URL}/team)`, `- [Contact](${SITE_URL}/#contact)`);
  return L.join("\n") + "\n";
}
