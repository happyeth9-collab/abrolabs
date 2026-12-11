/*
 * Social links typed into the dashboard can be a full link, a link without
 * https://, an @handle or a bare username. Always turn them into an absolute
 * URL on the right site, so "abebe" becomes https://github.com/abebe and never
 * a relative link on our own domain.
 */

export type SocialKind = "github" | "telegram" | "tiktok" | "facebook" | "instagram" | "linkedin" | "youtube";

const BASE: Record<SocialKind, (u: string) => string> = {
  github: (u) => `https://github.com/${u}`,
  telegram: (u) => `https://t.me/${u}`,
  tiktok: (u) => `https://www.tiktok.com/@${u}`,
  facebook: (u) => `https://www.facebook.com/${u}`,
  instagram: (u) => `https://www.instagram.com/${u}`,
  linkedin: (u) => `https://www.linkedin.com/in/${u}`,
  youtube: (u) => `https://www.youtube.com/@${u}`,
};

export function socialUrl(kind: SocialKind, raw: string | null | undefined): string | null {
  const v = (raw ?? "").trim();
  if (!v) return null;
  // already a full link
  if (/^https?:\/\//i.test(v)) return v;
  // a link without the scheme: github.com/abebe, t.me/abrolabs, www.tiktok.com/@x
  if (/^(www\.)?[a-z0-9-]+(\.[a-z0-9-]+)+\//i.test(v)) return `https://${v}`;
  // a plain username or @handle
  const user = v.replace(/^@+/, "").replace(/\/+$/, "");
  if (!user || /\s/.test(user)) return null;
  return BASE[kind](encodeURI(user));
}

/** What to show next to the icon: "@abebe" for a handle-style link. */
export function socialHandle(kind: SocialKind, raw: string | null | undefined): string | null {
  const url = socialUrl(kind, raw);
  if (!url) return null;
  const last = url.replace(/\/+$/, "").split("/").pop() ?? "";
  return last ? (last.startsWith("@") ? last : `@${last}`) : null;
}
