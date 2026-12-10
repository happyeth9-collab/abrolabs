export type Lang = "en" | "am" | "om";
export const LANGS: Lang[] = ["en", "am", "om"];

/** Fields that exist in three languages: title_en, title_am, title_om … */
export type Localized<K extends string> = { [P in `${K}_${Lang}`]?: string | null };

export type Settings = {
  phone: string;
  email: string;
  address: string;
  telegram: string;
  tiktok: string;
  facebook: string;
  instagram: string;
  linkedin: string;
  youtube: string;
  /** Video redrawn as ASCII. Empty = built-in generative animation. */
  ascii_video_url: string;
  /** Flat photo + grayscale depth map (white = near). Empty = built-in scene. */
  depth_image_url: string;
  depth_map_url: string;
  /** Photo for the particle portrait. Empty = logo mark. */
  portrait_url: string;
  /** Brand colors, editable from the dashboard. */
  accent: string;
  accent2: string;
  signal: string;
  /** Section visibility switches. */
  sections: Record<SectionKey, boolean>;
};

export type SectionKey =
  | "liquid"
  | "exploded"
  | "services"
  | "beforeAfter"
  | "work"
  | "ascii"
  | "depth"
  | "team"
  | "contact";

export type Project = {
  id: string;
  /** URL part: /work/<slug> */
  slug: string;
  category: string;
  /** Cover image */
  image_url: string | null;
  /** Live site link */
  url: string | null;
  year: string | null;
  client: string | null;
  location: string | null;
  /** Comma-separated, e.g. "Web design, Hosting" */
  services: string | null;
  /** Comma-separated, e.g. "Next.js, Supabase" */
  tech: string | null;
  /** MP4 upload, or a YouTube / TikTok link */
  video_url: string | null;
  /** Extra screenshots / photos */
  gallery: string[] | null;
  /** Which service this project belongs to (a service slug, e.g. "cctv") */
  service: string | null;
  sort: number;
  published: boolean;
} & Localized<"title"> &
  Localized<"summary"> &
  Localized<"body">;

export function slugify(s: string) {
  return (
    s
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "") || `project-${Date.now().toString(36)}`
  );
}

export type Member = {
  id: string;
  name: string;
  group: "leader" | "developer" | "designer" | "engineer";
  photo_url: string | null;
  github: string | null;
  linkedin: string | null;
  telegram: string | null;
  sort: number;
  published: boolean;
} & Localized<"role"> &
  Localized<"bio">;

export type Service = {
  id: string;
  /** Short key, e.g. "cctv". Projects link to a service with it. */
  slug: string;
  tag: string;
  image_url: string | null;
  /** Optional background video loop (MP4) */
  video_url: string | null;
  sort: number;
} & Localized<"title"> &
  Localized<"body">;

export type SiteData = {
  settings: Settings;
  projects: Project[];
  team: Member[];
  services: Service[];
  live: boolean;
};

/** Pick the field in the active language, falling back to English. */
export function pick<T extends Record<string, unknown>>(item: T, field: string, lang: Lang): string {
  const v = item[`${field}_${lang}`] ?? item[`${field}_en`];
  return typeof v === "string" ? v : "";
}
