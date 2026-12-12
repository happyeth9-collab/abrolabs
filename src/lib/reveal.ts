"use client";

import { reducedMotion } from "./motion";

/*
 * Scroll reveals for every page from one IntersectionObserver.
 *
 * Elements are tagged from the table below (or by writing data-reveal in
 * markup). Anything already on screen when a page appears is marked visible
 * straight away, so server-rendered content never flickers; only what is
 * still below the fold waits for the scroll. Each element animates once.
 */

type Kind = "up" | "zoom" | "stagger" | "head";

const RULES: [string, Kind][] = [
  [".shead", "head"],
  [
    ".facts, .team-teaser__roles, .people, .worklist, .workfilter, .project__facts, .project__gallery, .project__chips, .contact__grid, .footer__grid, .socials--big, .exploded__list",
    "stagger",
  ],
  [".liquid, .accordion, .ba, .spiral, .ascii, .team-teaser__cloud, .project__cover, .project__video, .exploded__stage", "zoom"],
  [".team-teaser__text > p, .sec__cta, .project__body, .project__next, .footer__big, .workempty, .contact__venom, .exploded__title, .exploded__sub", "up"],
];

let io: IntersectionObserver | null = null;

function show(el: Element, instant: boolean) {
  if (instant) el.classList.add("rv-now");
  el.classList.add("is-in");
}

function tag() {
  for (const [sel, kind] of RULES) {
    document.querySelectorAll(sel).forEach((el) => {
      if (!el.hasAttribute("data-reveal")) el.setAttribute("data-reveal", kind);
    });
  }
}

/** Tag and observe whatever is on the page now. Safe to call repeatedly. */
export function scanReveals() {
  if (typeof window === "undefined") return;
  const root = document.documentElement;
  if (reducedMotion()) {
    root.classList.remove("rv");
    return;
  }
  io ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        show(e.target, false);
        io!.unobserve(e.target);
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0 },
  );
  tag();
  const vh = window.innerHeight;
  document.querySelectorAll("[data-reveal]:not([data-rv])").forEach((el) => {
    el.setAttribute("data-rv", "");
    if (el.getAttribute("data-reveal") === "stagger") {
      Array.from(el.children).forEach((c, i) => (c as HTMLElement).style.setProperty("--ri", String(Math.min(i, 12))));
    }
    const r = el.getBoundingClientRect();
    // on screen or already scrolled past: show without animating
    if (r.top < vh * 0.92) show(el, true);
    else io!.observe(el);
  });
  root.classList.add("rv");
}
