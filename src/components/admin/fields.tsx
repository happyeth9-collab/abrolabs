"use client";

import { useState } from "react";
import { getBrowserClient } from "@/lib/supabase";
import { LANGS, type Lang } from "@/lib/types";

export type Field =
  | { key: string; label: string; type: "text" | "url" | "number" | "color"; hint?: string }
  | { key: string; label: string; type: "textarea"; hint?: string }
  | { key: string; label: string; type: "bool"; hint?: string }
  | { key: string; label: string; type: "select"; options: string[]; hint?: string }
  | { key: string; label: string; type: "image" | "video"; hint?: string }
  | { key: string; label: string; type: "gallery"; hint?: string }
  | { key: string; label: string; type: "i18n" | "i18n-long"; hint?: string };

type Row = Record<string, unknown>;

const LANG_LABEL: Record<Lang, string> = { en: "English", am: "አማርኛ", om: "Oromoo" };

export async function uploadFile(file: File, folder: string): Promise<string> {
  const sb = getBrowserClient()!;
  const ext = file.name.split(".").pop() ?? "bin";
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await sb.storage.from("media").upload(path, file, { cacheControl: "31536000", upsert: false });
  if (error) throw error;
  return sb.storage.from("media").getPublicUrl(path).data.publicUrl;
}

export function FieldInput({ f, value, set, row }: { f: Field; value: unknown; set: (k: string, v: unknown) => void; row: Row }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  if (f.type === "i18n" || f.type === "i18n-long") {
    return (
      <div className="af af--i18n">
        <span className="af__label">{f.label}</span>
        <div className="af__langs">
          {LANGS.map((l) => {
            const k = `${f.key}_${l}`;
            const v = (row[k] as string) ?? "";
            return (
              <label key={l} lang={l}>
                <small>{LANG_LABEL[l]}</small>
                {f.type === "i18n-long" ? (
                  <textarea rows={3} value={v} onChange={(e) => set(k, e.target.value)} />
                ) : (
                  <input value={v} onChange={(e) => set(k, e.target.value)} />
                )}
              </label>
            );
          })}
        </div>
      </div>
    );
  }

  if (f.type === "gallery") {
    const urls = Array.isArray(value) ? (value as string[]) : [];
    const move = (i: number, d: number) => {
      const j = i + d;
      if (j < 0 || j >= urls.length) return;
      const n = [...urls];
      [n[i], n[j]] = [n[j], n[i]];
      set(f.key, n);
    };
    return (
      <div className="af">
        <span className="af__label">{f.label}</span>
        <div className="af__gallery">
          {urls.map((u, i) => (
            <figure key={u + i}>
              <img src={u} alt="" />
              <figcaption>
                <button type="button" onClick={() => move(i, -1)} aria-label="Move left">←</button>
                <button type="button" onClick={() => move(i, 1)} aria-label="Move right">→</button>
                <button type="button" className="danger" onClick={() => set(f.key, urls.filter((_, k) => k !== i))} aria-label="Remove">✕</button>
              </figcaption>
            </figure>
          ))}
          <label className="af__add">
            {busy ? "Uploading…" : "+ Add images"}
            <input
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={async (e) => {
                const files = Array.from(e.target.files ?? []);
                if (!files.length) return;
                setBusy(true);
                setErr("");
                try {
                  const added = await Promise.all(files.map((file) => uploadFile(file, "gallery")));
                  set(f.key, [...urls, ...added]);
                } catch (x) {
                  setErr((x as Error).message);
                }
                setBusy(false);
                e.target.value = "";
              }}
            />
          </label>
        </div>
        {err && <small className="af__err">{err}</small>}
        {f.hint && <small className="af__hint">{f.hint}</small>}
      </div>
    );
  }

  if (f.type === "image" || f.type === "video") {
    const url = (value as string) ?? "";
    return (
      <div className="af">
        <span className="af__label">{f.label}</span>
        <div className="af__media">
          {url ? f.type === "image" ? <img src={url} alt="" /> : <video src={url} muted playsInline /> : <div className="af__empty">—</div>}
          <div className="af__mediactl">
            <input placeholder="https://…" value={url} onChange={(e) => set(f.key, e.target.value)} />
            <label className="abtn abtn--ghost">
              {busy ? "Uploading…" : "Upload"}
              <input
                type="file"
                accept={f.type === "image" ? "image/*" : "video/*"}
                hidden
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setBusy(true);
                  setErr("");
                  try {
                    set(f.key, await uploadFile(file, f.type === "image" ? "images" : "videos"));
                  } catch (x) {
                    setErr((x as Error).message);
                  }
                  setBusy(false);
                }}
              />
            </label>
            {url && (
              <button type="button" className="abtn abtn--ghost" onClick={() => set(f.key, "")}>
                Remove
              </button>
            )}
          </div>
        </div>
        {err && <small className="af__err">{err}</small>}
        {f.hint && <small className="af__hint">{f.hint}</small>}
      </div>
    );
  }

  if (f.type === "bool") {
    return (
      <label className="af af--bool">
        <input type="checkbox" checked={Boolean(value)} onChange={(e) => set(f.key, e.target.checked)} />
        <span className="af__switch" />
        <span>{f.label}</span>
      </label>
    );
  }

  return (
    <label className="af">
      <span className="af__label">{f.label}</span>
      {f.type === "textarea" ? (
        <textarea rows={4} value={(value as string) ?? ""} onChange={(e) => set(f.key, e.target.value)} />
      ) : f.type === "select" ? (
        <select value={(value as string) ?? ""} onChange={(e) => set(f.key, e.target.value)}>
          {f.options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      ) : f.type === "color" ? (
        <span className="af__color">
          <input type="color" value={(value as string) || "#000000"} onChange={(e) => set(f.key, e.target.value)} />
          <input value={(value as string) ?? ""} onChange={(e) => set(f.key, e.target.value)} />
        </span>
      ) : (
        <input
          type={f.type === "number" ? "number" : f.type === "url" ? "url" : "text"}
          value={(value as string | number) ?? ""}
          onChange={(e) => set(f.key, f.type === "number" ? Number(e.target.value) : e.target.value)}
        />
      )}
      {f.hint && <small className="af__hint">{f.hint}</small>}
    </label>
  );
}
