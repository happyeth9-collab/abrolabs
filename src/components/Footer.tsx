"use client";

import Link from "next/link";
import { socialUrl } from "@/lib/social";
import type { Settings } from "@/lib/types";
import LogoMark from "./LogoMark";
import { useLang } from "./Providers";
import { SocialIcon } from "./Section";

export const SOCIALS = ["telegram", "tiktok", "facebook", "instagram", "linkedin", "youtube", "github"] as const;
const SOCIAL_LABEL: Record<(typeof SOCIALS)[number], string> = {
  telegram: "Telegram",
  tiktok: "TikTok",
  facebook: "Facebook",
  instagram: "Instagram",
  linkedin: "LinkedIn",
  youtube: "YouTube",
  github: "GitHub",
};

export function Socials({ settings, className = "" }: { settings: Settings; className?: string }) {
  return (
    <ul className={`socials ${className}`}>
      {SOCIALS.map((k) => [k, socialUrl(k, settings[k])] as const)
        .filter(([, url]) => url)
        .map(([k, url]) => (
        <li key={k}>
          <a href={url!} target="_blank" rel="noreferrer" aria-label={SOCIAL_LABEL[k]}>
            <SocialIcon name={k} />
            <span>{SOCIAL_LABEL[k]}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function Footer({ settings }: { settings: Settings }) {
  const { t } = useLang();
  const tel = settings.phone.replace(/[^\d+]/g, "");
  return (
    <footer className="footer">
      <div className="footer__big" aria-hidden>
        <LogoMark size="1em" id="ft" />
        <span>ABROLABS</span>
      </div>
      <div className="footer__grid">
        <div>
          <p className="mono footer__label">{t.footer.tagline}</p>
          <p className="footer__addr">{settings.address}</p>
        </div>
        <div>
          <p className="mono footer__label">{t.contact.call}</p>
          <a className="footer__phone" href={`tel:${tel}`}>
            {settings.phone}
          </a>
          {settings.email && (
            <a className="footer__mail" href={`mailto:${settings.email}`}>
              {settings.email}
            </a>
          )}
        </div>
        <div>
          <p className="mono footer__label">@abrolabs</p>
          <Socials settings={settings} />
        </div>
      </div>
      <div className="footer__base mono">
        <span>
          © AbroLabs — {t.footer.rights}
        </span>
        <span>9.03°N 38.74°E</span>
        <Link href="/admin">●</Link>
      </div>
    </footer>
  );
}
