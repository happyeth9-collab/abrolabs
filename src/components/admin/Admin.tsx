"use client";

import type { Session } from "@supabase/supabase-js";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { DEFAULT_PROJECTS, DEFAULT_SERVICES, DEFAULT_SETTINGS, DEFAULT_TEAM } from "@/lib/defaults";
import { getBrowserClient, hasSupabase } from "@/lib/supabase";
import type { SectionKey, Settings } from "@/lib/types";
import LogoMark from "../LogoMark";
import Collection from "./Collection";
import { FieldInput, type Field } from "./fields";

type Tab = "messages" | "settings" | "services" | "projects" | "team";

const SETTINGS_FIELDS: { title: string; fields: Field[] }[] = [
  {
    title: "Contact",
    fields: [
      { key: "phone", label: "Phone", type: "text" },
      { key: "email", label: "Email", type: "text" },
      { key: "address", label: "Address line", type: "text" },
    ],
  },
  {
    title: "Social links",
    fields: [
      { key: "telegram", label: "Telegram", type: "url", hint: "https://t.me/…" },
      { key: "tiktok", label: "TikTok", type: "url" },
      { key: "facebook", label: "Facebook", type: "url" },
      { key: "instagram", label: "Instagram", type: "url" },
      { key: "linkedin", label: "LinkedIn", type: "url" },
      { key: "youtube", label: "YouTube", type: "url" },
    ],
  },
  {
    title: "Effects media",
    fields: [
      { key: "ascii_video_url", label: "ASCII section video", type: "video", hint: "Short loop (5–15 s, under 8 MB, MP4). High contrast works best. Empty = built-in animation." },
      { key: "portrait_url", label: "Particle portrait photo", type: "image", hint: "A portrait on a dark or plain background. Empty = first leader's photo, then the logo." },
      { key: "depth_image_url", label: "3D parallax: photo", type: "image" },
      { key: "depth_map_url", label: "3D parallax: depth map", type: "image", hint: "Same size as the photo, grayscale: white = near, black = far. Make one free at huggingface.co/spaces (search “Depth Anything”)." },
    ],
  },
  {
    title: "Brand colours",
    fields: [
      { key: "accent", label: "Primary (blue)", type: "color" },
      { key: "accent2", label: "Secondary (violet)", type: "color" },
      { key: "signal", label: "Signal (small highlights)", type: "color" },
    ],
  },
];

const SECTION_LABELS: Record<SectionKey, string> = {
  liquid: "01 Liquid manifesto",
  exploded: "02 Exploded view",
  services: "03 Services accordion",
  beforeAfter: "04 Before / after",
  work: "05 Spiral gallery",
  ascii: "06 ASCII video",
  depth: "07 3D depth parallax",
  team: "08 Team point cloud",
  contact: "09 Contact",
};

export default function Admin() {
  const sb = getBrowserClient();
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [tab, setTab] = useState<Tab>("messages");
  const [toast, setToast] = useState("");
  const [svcKeys, setSvcKeys] = useState<string[]>(DEFAULT_SERVICES.map((s) => s.slug));

  // Service keys for the project "category" dropdown
  useEffect(() => {
    if (!sb || tab !== "projects") return;
    sb.from("services")
      .select("slug")
      .order("sort")
      .then(({ data }) => {
        const keys = (data ?? []).map((r) => r.slug).filter(Boolean);
        if (keys.length) setSvcKeys(keys);
      });
  }, [sb, tab]);

  useEffect(() => {
    if (!sb) return setReady(true);
    sb.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, [sb]);

  useEffect(() => {
    if (!sb || !session) return setIsAdmin(null);
    sb.from("admins")
      .select("user_id")
      .eq("user_id", session.user.id)
      .maybeSingle()
      .then(({ data }) => setIsAdmin(Boolean(data)));
  }, [sb, session]);

  const publish = useCallback(async () => {
    if (!session) return;
    const r = await fetch("/api/revalidate", { method: "POST", headers: { Authorization: `Bearer ${session.access_token}` } });
    setToast(r.ok ? "Live site updated ✓" : "Saved — the live site refreshes within the hour");
    setTimeout(() => setToast(""), 3000);
  }, [session]);

  if (!hasSupabase || !sb) return <Setup />;
  if (!ready) return <div className="admin admin--center">Loading…</div>;
  if (!session) return <Login />;
  if (isAdmin === null) return <div className="admin admin--center">Checking access…</div>;
  if (!isAdmin)
    return (
      <div className="admin admin--center">
        <div className="acard">
          <h1>No admin access</h1>
          <p>
            Signed in as <b>{session.user.email}</b>. Run this in Supabase → SQL Editor, then reload:
          </p>
          <pre>{`insert into public.admins (user_id)\nvalues ('${session.user.id}');`}</pre>
          <button className="abtn abtn--ghost" onClick={() => sb.auth.signOut()}>
            Sign out
          </button>
        </div>
      </div>
    );

  const tabs: [Tab, string][] = [
    ["messages", "Inbox"],
    ["settings", "Site settings"],
    ["services", "Services"],
    ["projects", "Projects"],
    ["team", "Team"],
  ];

  return (
    <div className="admin">
      <aside className="aside">
        <Link href="/" className="aside__brand">
          <LogoMark size={28} id="adm" /> <span>AbroLabs</span>
        </Link>
        <nav>
          {tabs.map(([k, l]) => (
            <button key={k} className={tab === k ? "is-on" : ""} onClick={() => setTab(k)}>
              {l}
            </button>
          ))}
        </nav>
        <div className="aside__foot">
          <a href="/" target="_blank" rel="noreferrer">
            View site ↗
          </a>
          <button onClick={() => sb.auth.signOut()}>Sign out</button>
        </div>
      </aside>
      <main className="amain">
        <h1 className="amain__title">{tabs.find(([k]) => k === tab)?.[1]}</h1>
        {tab === "messages" && <Messages />}
        {tab === "settings" && <SettingsEditor onSaved={publish} />}
        {tab === "services" && (
          <Collection
            table="services"
            titleKey="title_en"
            subtitle={(r) => String(r.tag ?? "")}
            imageKey="image_url"
            defaults={DEFAULT_SERVICES}
            blank={{ tag: "", slug: "", image_url: null, video_url: null, title_en: "", body_en: "" }}
            onSaved={publish}
            fields={[
              { key: "title", label: "Title", type: "i18n" },
              { key: "body", label: "Description", type: "i18n-long" },
              { key: "tag", label: "Small tag", type: "text", hint: "e.g. SECURITY" },
              { key: "image_url", label: "Background photo", type: "image", hint: "e.g. a photo of a camera you installed. Portrait or square works best. Empty = illustrated scene." },
              { key: "video_url", label: "Background video (optional)", type: "video", hint: "Short silent MP4 loop, 5–15 s, under 10 MB. Plays while the panel is open." },
              { key: "slug", label: "Category key", type: "text", hint: "Short, no spaces: web, erp, cctv, telegram, it-support, network, brand. Projects use it to join this category; the built-in illustration matches these keys." },
            ]}
          />
        )}
        {tab === "projects" && (
          <Collection
            table="projects"
            titleKey="title_en"
            subtitle={(r) => [r.category, r.year].filter(Boolean).join(" · ")}
            imageKey="image_url"
            defaults={DEFAULT_PROJECTS}
            blank={{ category: "", service: svcKeys[0] ?? "", image_url: null, url: "", year: "", published: true, title_en: "", slug: "", gallery: [] }}
            onSaved={publish}
            fields={[
              { key: "title", label: "Project name", type: "i18n" },
              { key: "summary", label: "One-line summary", type: "i18n-long" },
              { key: "body", label: "Full story (blank line = new paragraph)", type: "i18n-long", hint: "The problem, what you built, the result. Shown on the project's own page." },
              { key: "image_url", label: "Cover image", type: "image", hint: "Landscape, at least 1600px wide. Used on the spiral, the list and the top of the case study." },
              { key: "video_url", label: "Video", type: "video", hint: "Upload an MP4 (under 50 MB) or paste a YouTube / TikTok link." },
              { key: "gallery", label: "Gallery — screenshots & photos", type: "gallery", hint: "Select several at once. Use the arrows to reorder." },
              { key: "service", label: "Service category", type: "select", options: ["", ...svcKeys], hint: "Which service this project shows under on /work and in the services panels." },
              { key: "client", label: "Client", type: "text" },
              { key: "location", label: "Location", type: "text", hint: "e.g. Ashewa Meda, Sheger City" },
              { key: "category", label: "Short label", type: "text", hint: "e.g. Healthcare · Website" },
              { key: "year", label: "Year", type: "text" },
              { key: "services", label: "What we did", type: "text", hint: "Comma-separated: Web design, Development, Hosting" },
              { key: "tech", label: "Built with", type: "text", hint: "Comma-separated: Next.js, Supabase, Telegram API" },
              { key: "url", label: "Live link", type: "url" },
              { key: "slug", label: "Page address", type: "text", hint: "abrolabs…/work/<this>. Leave empty to create it from the English name." },
              { key: "published", label: "Show on site", type: "bool" },
            ]}
          />
        )}
        {tab === "team" && (
          <Collection
            table="team_members"
            titleKey="name"
            subtitle={(r) => `${r.group} · ${r.role_en ?? ""}`}
            imageKey="photo_url"
            defaults={DEFAULT_TEAM}
            blank={{ name: "", group: "developer", photo_url: null, published: true, role_en: "" }}
            onSaved={publish}
            fields={[
              { key: "name", label: "Full name", type: "text" },
              { key: "group", label: "Group", type: "select", options: ["leader", "developer", "designer", "engineer"] },
              { key: "role", label: "Role", type: "i18n" },
              { key: "bio", label: "Short bio", type: "i18n-long" },
              { key: "photo_url", label: "Photo", type: "image", hint: "Square, face centred. The first leader's photo becomes the 3D point cloud." },
              { key: "github", label: "GitHub", type: "url" },
              { key: "linkedin", label: "LinkedIn", type: "url" },
              { key: "telegram", label: "Telegram", type: "url" },
              { key: "published", label: "Show on site", type: "bool" },
            ]}
          />
        )}
      </main>
      {toast && <div className="atoast">{toast}</div>}
    </div>
  );
}

function SettingsEditor({ onSaved }: { onSaved: () => void }) {
  const sb = getBrowserClient()!;
  const [s, setS] = useState<Settings | null>(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    sb.from("site_settings")
      .select("data")
      .eq("id", 1)
      .maybeSingle()
      .then(({ data }) => {
        const d = (data?.data ?? {}) as Partial<Settings>;
        setS({ ...DEFAULT_SETTINGS, ...d, sections: { ...DEFAULT_SETTINGS.sections, ...(d.sections ?? {}) } });
      });
  }, [sb]);

  if (!s) return <p className="astatus">Loading…</p>;
  const set = (k: string, v: unknown) => setS((p) => ({ ...p!, [k]: v }));

  const save = async () => {
    setStatus("Saving…");
    const { error } = await sb.from("site_settings").upsert({ id: 1, data: s, updated_at: new Date().toISOString() });
    setStatus(error ? error.message : "Saved ✓");
    if (!error) onSaved();
  };

  return (
    <div className="apanel">
      {SETTINGS_FIELDS.map((g) => (
        <fieldset key={g.title} className="agroup">
          <legend>{g.title}</legend>
          <div className="aform">
            {g.fields.map((f) => (
              <FieldInput key={f.key} f={f} value={(s as unknown as Record<string, unknown>)[f.key]} row={s as unknown as Record<string, unknown>} set={set} />
            ))}
          </div>
        </fieldset>
      ))}
      <fieldset className="agroup">
        <legend>Sections on the home page</legend>
        <div className="aform aform--cols">
          {(Object.keys(SECTION_LABELS) as SectionKey[]).map((k) => (
            <FieldInput
              key={k}
              f={{ key: k, label: SECTION_LABELS[k], type: "bool" }}
              value={s.sections[k]}
              row={{}}
              set={(_k, v) => setS((p) => ({ ...p!, sections: { ...p!.sections, [k]: Boolean(v) } }))}
            />
          ))}
        </div>
      </fieldset>
      <div className="apanel__sticky">
        {status && <span className="astatus">{status}</span>}
        <button className="abtn" onClick={save}>
          Save settings
        </button>
      </div>
    </div>
  );
}

type Msg = { id: string; name: string; contact: string; service: string | null; message: string; handled: boolean; created_at: string };

function Messages() {
  const sb = getBrowserClient()!;
  const [rows, setRows] = useState<Msg[] | null>(null);
  const load = useCallback(async () => {
    const { data } = await sb.from("messages").select("*").order("created_at", { ascending: false }).limit(200);
    setRows(data ?? []);
  }, [sb]);
  useEffect(() => {
    load();
  }, [load]);

  if (!rows) return <p className="astatus">Loading…</p>;
  if (!rows.length) return <p className="astatus">No messages yet. Submissions from the contact form land here.</p>;
  return (
    <ul className="amsgs">
      {rows.map((m) => (
        <li key={m.id} className={m.handled ? "is-done" : ""}>
          <div className="amsgs__head">
            <b>{m.name}</b>
            <a href={m.contact.includes("@") ? `mailto:${m.contact}` : `tel:${m.contact.replace(/[^\d+]/g, "")}`}>{m.contact}</a>
            {m.service && <span className="atag">{m.service}</span>}
            <time>{new Date(m.created_at).toLocaleString()}</time>
          </div>
          <p>{m.message}</p>
          <div className="alist__ctl">
            <button
              onClick={async () => {
                await sb.from("messages").update({ handled: !m.handled }).eq("id", m.id);
                load();
              }}
            >
              {m.handled ? "Mark as new" : "Mark handled"}
            </button>
            <button
              className="danger"
              onClick={async () => {
                if (!confirm("Delete this message?")) return;
                await sb.from("messages").delete().eq("id", m.id);
                load();
              }}
            >
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

function Login() {
  const sb = getBrowserClient()!;
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="admin admin--center">
      <form
        className="acard"
        onSubmit={async (e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          setBusy(true);
          const { error } = await sb.auth.signInWithPassword({ email: String(fd.get("email")), password: String(fd.get("password")) });
          setBusy(false);
          if (error) setErr(error.message);
        }}
      >
        <LogoMark size={48} id="login" />
        <h1>Dashboard</h1>
        <label className="af">
          <span className="af__label">Email</span>
          <input name="email" type="email" required autoComplete="username" />
        </label>
        <label className="af">
          <span className="af__label">Password</span>
          <input name="password" type="password" required autoComplete="current-password" />
        </label>
        {err && <p className="af__err">{err}</p>}
        <button className="abtn" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}

function Setup() {
  return (
    <div className="admin admin--center">
      <div className="acard acard--wide">
        <LogoMark size={48} id="setup" />
        <h1>Connect Supabase</h1>
        <p>The site is running on built-in content. To edit it from here:</p>
        <ol>
          <li>Create a project at supabase.com.</li>
          <li>
            Open <b>SQL Editor</b>, paste <code>supabase/schema.sql</code> and run it.
          </li>
          <li>
            In <b>Authentication → Users</b>, add your email + password. Then run the last line of the schema file with your email to make yourself admin.
          </li>
          <li>
            Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to <code>.env.local</code> (and to Vercel → Settings → Environment Variables).
          </li>
          <li>Restart / redeploy and come back here.</li>
        </ol>
      </div>
    </div>
  );
}
