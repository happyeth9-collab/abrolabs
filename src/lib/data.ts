import { unstable_cache } from "next/cache";
import { DEFAULT_PROJECTS, DEFAULT_SERVICES, DEFAULT_SETTINGS, DEFAULT_TEAM } from "./defaults";
import { getServerClient } from "./supabase";
import type { SiteData, Settings } from "./types";

export const SITE_TAG = "site";

/**
 * All public content in one cached read. The dashboard calls
 * /api/revalidate after each save, so edits show up right away.
 */
export const getSiteData = unstable_cache(loadSiteData, ["site-data"], { revalidate: 3600, tags: [SITE_TAG] });

// (A plain tagged cache instead of "use cache": Cache Components hang on Cloudflare Workers.)
async function loadSiteData(): Promise<SiteData> {

  const sb = getServerClient();
  if (!sb) {
    return {
      settings: DEFAULT_SETTINGS,
      projects: DEFAULT_PROJECTS,
      team: DEFAULT_TEAM,
      services: DEFAULT_SERVICES,
      live: false,
    };
  }

  const [s, p, t, sv] = await Promise.all([
    sb.from("site_settings").select("data").eq("id", 1).maybeSingle(),
    sb.from("projects").select("*").eq("published", true).order("sort"),
    sb.from("team_members").select("*").eq("published", true).order("sort"),
    sb.from("services").select("*").order("sort"),
  ]);

  const stored = (s.data?.data ?? {}) as Partial<Settings>;
  const settings: Settings = {
    ...DEFAULT_SETTINGS,
    ...stored,
    sections: { ...DEFAULT_SETTINGS.sections, ...(stored.sections ?? {}) },
  };

  return {
    settings,
    projects: p.data?.length
      ? p.data.map((x) => ({
          ...x,
          slug: x.slug || x.id,
          gallery: Array.isArray(x.gallery) ? x.gallery : [],
        }))
      : DEFAULT_PROJECTS,
    team: t.data?.length ? t.data : DEFAULT_TEAM,
    services: sv.data?.length ? sv.data.map((x) => ({ ...x, slug: x.slug || x.id })) : DEFAULT_SERVICES,
    live: true,
  };
}
