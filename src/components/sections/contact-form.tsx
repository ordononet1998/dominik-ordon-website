"use client";

import { useState, type FormEvent } from "react";

import type { UiCopy } from "@/data/ui-copy";
import type { Locale } from "@/types/locale";

const fieldClass =
  "mt-2 w-full rounded-xl border border-white/10 bg-[#07090f] px-3 py-3 text-sm text-foreground outline-none focus-visible:border-accent";

export function ContactForm({
  locale,
  copy,
}: {
  locale: Locale;
  copy: UiCopy["form"];
}) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    // Bot honeypot — must stay empty. Name is intentionally non-autocomplete.
    if (String(data.get("website_hp") ?? "").trim()) return;
    setStatus("sending");
    setError("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          phone: data.get("phone"),
          message: data.get("message"),
          locale,
        }),
      });
      const body = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !body.ok) {
        setStatus("error");
        setError(body.error || copy.deliveryFallback);
        return;
      }
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
      setError(copy.deliveryFallback);
    }
  }

  if (status === "sent") {
    return (
      <div
        className="relative flex h-full flex-col justify-center overflow-hidden rounded-3xl border border-white/10 bg-[#0c1424] px-5 py-8 sm:px-7 sm:py-10"
        role="status"
        aria-live="polite"
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-accent" aria-hidden />
        <p className="text-xs tracking-[0.22em] text-accent uppercase">OrdoNonet</p>
        <h3 className="mt-3 font-heading text-3xl sm:text-4xl">{copy.successTitle}</h3>
        <p className="mt-4 max-w-md text-base leading-relaxed text-muted">{copy.successBody}</p>
        <p className="mt-3 max-w-md text-sm text-muted/80">{copy.successNote}</p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-8 inline-flex min-h-11 items-center justify-center self-start rounded-full border border-white/15 px-6 text-sm font-medium text-foreground"
        >
          {copy.sendAnother}
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="relative flex h-full flex-col rounded-3xl border border-white/10 bg-[#0c1424] px-5 py-6 sm:px-7 sm:py-8"
    >
      <h3 className="font-heading text-3xl">{copy.heading}</h3>
      <p className="mt-2 text-sm text-muted">{copy.subtitle}</p>
      <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
        <input
          name="website_hp"
          type="text"
          tabIndex={-1}
          autoComplete="new-password"
          defaultValue=""
        />
      </div>
      <div className="mt-6 grid gap-4 text-left sm:grid-cols-2">
        <label className="block text-sm text-muted">
          {copy.name}
          <input
            name="name"
            required
            minLength={2}
            autoComplete="name"
            className={fieldClass}
          />
        </label>
        <label className="block text-sm text-muted">
          {copy.email}
          <input name="email" type="email" required autoComplete="email" className={fieldClass} />
        </label>
        <label className="block text-sm text-muted sm:col-span-2">
          {copy.phone}
          <input name="phone" type="tel" autoComplete="tel" className={fieldClass} />
        </label>
        <label className="block text-sm text-muted sm:col-span-2">
          {copy.message}
          <textarea name="message" required minLength={8} rows={5} className={fieldClass} />
        </label>
      </div>
      <button
        type="submit"
        disabled={status === "sending"}
        className="mt-6 inline-flex min-h-11 items-center justify-center self-start rounded-full bg-accent px-8 text-sm font-medium text-white disabled:opacity-50"
      >
        {status === "sending" ? copy.sending : copy.submit}
      </button>
      {status === "error" ? (
        <p
          className="mt-4 rounded-xl border border-accent/50 bg-accent/10 px-4 py-3 text-sm leading-relaxed text-foreground"
          role="alert"
        >
          {error}
        </p>
      ) : null}
    </form>
  );
}
