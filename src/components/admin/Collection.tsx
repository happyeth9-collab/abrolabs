"use client";

import { useCallback, useEffect, useState } from "react";
import { getBrowserClient } from "@/lib/supabase";
import { slugify } from "@/lib/types";
import { FieldInput, type Field } from "./fields";

type Row = Record<string, unknown> & { id?: string };

type Props = {
  table: string;
  fields: Field[];
  titleKey: string;
  subtitle?: (r: Row) => string;
  imageKey?: string;
  defaults: Row[];
  blank: Row;
  onSaved: () => void;
};

/** List + editor for one table. Rows are ordered by `sort`. */
export default function Collection({ table, fields, titleKey, subtitle, imageKey, defaults, blank, onSaved }: Props) {
  const sb = getBrowserClient()!;
  const [rows, setRows] = useState<Row[]>([]);
  const [edit, setEdit] = useState<Row | null>(null);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await sb.from(table).select("*").order("sort");
    if (error) setStatus(error.message);
    setRows(data ?? []);
    setLoading(false);
  }, [sb, table]);

  useEffect(() => {
    load();
  }, [load]);

  const save = async () => {
    if (!edit) return;
    setStatus("Saving…");
    const { id, created_at: _c, ...rest } = edit;
    void _c;
    // Projects get a URL slug from their English title if none was typed
    if (fields.some((f) => f.key === "slug")) {
      rest.slug = slugify(String(rest.slug || rest.title_en || rest.name || ""));
    }
    if (rest.service === "") rest.service = null;
    const q = id ? sb.from(table).update(rest).eq("id", id) : sb.from(table).insert(rest);
    const { error } = await q;
    if (error) return setStatus(error.message);
    setStatus("Saved ✓");
    setEdit(null);
    await load();
    onSaved();
  };

  const remove = async (r: Row) => {
    if (!confirm(`Delete “${String(r[titleKey] ?? "")}”?`)) return;
    const { error } = await sb.from(table).delete().eq("id", r.id!);
    if (error) return setStatus(error.message);
    await load();
    onSaved();
  };

  const move = async (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= rows.length) return;
    const next = [...rows];
    [next[i], next[j]] = [next[j], next[i]];
    setRows(next);
    // renumber every row so the order is always 0..n-1
    await Promise.all(next.map((r, k) => (r.sort === k ? null : sb.from(table).update({ sort: k }).eq("id", r.id!))));
    await load();
    onSaved();
  };

  const seed = async () => {
    setStatus("Importing…");
    const clean = defaults.map(({ id: _i, ...r }) => {
      void _i;
      return r;
    });
    const { error } = await sb.from(table).insert(clean);
    setStatus(error ? error.message : "Imported ✓");
    await load();
    onSaved();
  };

  if (edit) {
    return (
      <div className="apanel">
        <div className="apanel__head">
          <h2>{edit.id ? "Edit" : "New"}</h2>
          <div className="apanel__actions">
            <button className="abtn abtn--ghost" onClick={() => setEdit(null)}>
              Cancel
            </button>
            <button className="abtn" onClick={save}>
              Save
            </button>
          </div>
        </div>
        <div className="aform">
          {fields.map((f) => (
            <FieldInput key={f.key} f={f} value={edit[f.key]} row={edit} set={(k, v) => setEdit((e) => ({ ...e!, [k]: v }))} />
          ))}
        </div>
        {status && <p className="astatus">{status}</p>}
      </div>
    );
  }

  return (
    <div className="apanel">
      <div className="apanel__head">
        <h2>
          {rows.length} item{rows.length === 1 ? "" : "s"}
        </h2>
        <div className="apanel__actions">
          {!rows.length && !loading && (
            <button className="abtn abtn--ghost" onClick={seed}>
              Import starter content
            </button>
          )}
          <button className="abtn" onClick={() => setEdit({ ...blank, sort: rows.length })}>
            + Add
          </button>
        </div>
      </div>
      {status && <p className="astatus">{status}</p>}
      {loading ? (
        <p className="astatus">Loading…</p>
      ) : !rows.length ? (
        <p className="astatus">Empty — the live site is showing built-in starter content. Import it to edit, or add your own.</p>
      ) : (
        <ul className="alist">
          {rows.map((r, i) => (
            <li key={r.id}>
              <div className="alist__thumb">{imageKey && r[imageKey] ? <img src={String(r[imageKey])} alt="" /> : <span>{String(r[titleKey] ?? "?").slice(0, 1)}</span>}</div>
              <div className="alist__text">
                <b>{String(r[titleKey] ?? "Untitled")}</b>
                {subtitle && <small>{subtitle(r)}</small>}
              </div>
              {"published" in r && !r.published && <span className="atag">Hidden</span>}
              <div className="alist__ctl">
                <button onClick={() => move(i, -1)} aria-label="Move up" disabled={i === 0}>
                  ↑
                </button>
                <button onClick={() => move(i, 1)} aria-label="Move down" disabled={i === rows.length - 1}>
                  ↓
                </button>
                <button onClick={() => setEdit(r)}>Edit</button>
                <button onClick={() => remove(r)} className="danger">
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
