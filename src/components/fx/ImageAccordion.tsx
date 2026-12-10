"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Project, Service } from "@/lib/types";
import { pick } from "@/lib/types";
import { useLang } from "../Providers";
import ServiceArt from "./ServiceArt";

/**
 * Services as stretching panels. Background priority: uploaded video →
 * uploaded photo → illustrated scene. Videos only play while open.
 */
export default function ImageAccordion({ services, projects }: { services: Service[]; projects: Project[] }) {
  const { lang, t } = useLang();
  const [open, setOpen] = useState(0);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);

  useEffect(() => {
    videos.current.forEach((v, i) => {
      if (!v) return;
      if (i === open) v.play().catch(() => {});
      else v.pause();
    });
  }, [open]);

  return (
    <div className="accordion" role="list">
      {services.map((s, i) => {
        const on = i === open;
        const count = projects.filter((p) => p.service === s.slug).length;
        return (
          <article
            key={s.id}
            role="listitem"
            className={`accordion__panel ${on ? "is-open" : ""}`}
            onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(i)}
            onClick={() => setOpen(i)}
            onFocus={() => setOpen(i)}
            tabIndex={0}
            aria-expanded={on}
          >
            <div className="accordion__media">
              {s.video_url ? (
                <video ref={(n) => void (videos.current[i] = n)} src={s.video_url} poster={s.image_url ?? undefined} muted loop playsInline preload="none" />
              ) : s.image_url ? (
                <img src={s.image_url} alt="" loading="lazy" decoding="async" />
              ) : (
                <ServiceArt kind={s.slug} />
              )}
            </div>
            <div className="accordion__shade" />
            <span className="accordion__idx mono">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="accordion__spine">{pick(s, "title", lang)}</h3>
            <div className="accordion__body">
              <span className="mono accordion__tag">{s.tag}</span>
              <h3>{pick(s, "title", lang)}</h3>
              <p>{pick(s, "body", lang)}</p>
              <Link href={`/work?cat=${s.slug}`} className="link-arrow accordion__link" onClick={(e) => e.stopPropagation()} tabIndex={on ? 0 : -1}>
                {t.services.see}
                {count > 0 && <span className="mono"> ({count})</span>} <span aria-hidden>→</span>
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
