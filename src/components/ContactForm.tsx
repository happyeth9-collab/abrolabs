"use client";

import { useState } from "react";
import { getBrowserClient } from "@/lib/supabase";
import type { Service, Settings } from "@/lib/types";
import { pick } from "@/lib/types";
import { useLang } from "./Providers";

export default function ContactForm({ services, settings }: { services: Service[]; settings: Settings }) {
  const { t, lang } = useLang();
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    if (fd.get("website")) return; // honeypot
    const row = {
      name: String(fd.get("name") ?? "").trim(),
      contact: String(fd.get("contact") ?? "").trim(),
      service: String(fd.get("service") ?? ""),
      message: String(fd.get("message") ?? "").trim(),
    };
    const sb = getBrowserClient();
    if (!sb) {
      // No database yet: hand the message to Telegram instead
      const text = encodeURIComponent(`${row.name} (${row.contact})\n${row.service}\n\n${row.message}`);
      window.open(`${settings.telegram || "https://t.me/abrolabs"}?text=${text}`, "_blank");
      setState("sent");
      return;
    }
    setState("sending");
    const { error } = await sb.from("messages").insert(row);
    setState(error ? "error" : "sent");
    if (!error) form.reset();
  }

  if (state === "sent") return <p className="form__done">{t.contact.sent}</p>;

  return (
    <form className="form" onSubmit={submit}>
      <label className="field">
        <span className="mono">01 · {t.contact.name}</span>
        <input name="name" required maxLength={120} autoComplete="name" />
      </label>
      <label className="field">
        <span className="mono">02 · {t.contact.contact}</span>
        <input name="contact" required maxLength={160} autoComplete="tel" />
      </label>
      <label className="field">
        <span className="mono">03 · {t.contact.service}</span>
        <select name="service" defaultValue="">
          <option value="">—</option>
          {services.map((s) => (
            <option key={s.id} value={s.title_en ?? ""}>
              {pick(s, "title", lang)}
            </option>
          ))}
        </select>
      </label>
      <label className="field field--wide">
        <span className="mono">04 · {t.contact.message}</span>
        <textarea name="message" required rows={4} maxLength={4000} />
      </label>
      <input name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden />
      <div className="form__foot">
        <button className="btn" disabled={state === "sending"}>
          {state === "sending" ? t.contact.sending : t.contact.send}
          <span aria-hidden>→</span>
        </button>
        {state === "error" && <p className="form__err">{t.contact.error}</p>}
      </div>
    </form>
  );
}
