"use client";

import { useState, type FormEvent } from "react";

const fieldClass =
  "mt-2 w-full rounded-xl border border-white/10 bg-[#07090f] px-3 py-3 text-sm text-foreground outline-none focus-visible:border-accent";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (String(data.get("company") ?? "").trim()) return;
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
        }),
      });
      const body = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !body.ok) {
        setStatus("error");
        setError(body.error || "Nie udało się wysłać wiadomości.");
        return;
      }
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
      setError("Nie udało się wysłać wiadomości.");
    }
  }

  return (
    <form
      onSubmit={submit}
      className="relative flex h-full flex-col rounded-3xl border border-white/10 bg-[#0c1424] px-5 py-6 sm:px-7 sm:py-8"
    >
      <h3 className="font-heading text-3xl">Napisz do zespołu</h3>
      <p className="mt-2 text-sm text-muted">Wiadomość trafi na pocztę Ordononet.</p>
      <div className="absolute -left-[9999px]" aria-hidden>
        <label>
          Firma
          <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="mt-6 grid gap-4 text-left sm:grid-cols-2">
        <label className="block text-sm text-muted">
          Imię i nazwisko
          <input name="name" required autoComplete="name" className={fieldClass} />
        </label>
        <label className="block text-sm text-muted">
          E-mail
          <input name="email" type="email" required autoComplete="email" className={fieldClass} />
        </label>
        <label className="block text-sm text-muted sm:col-span-2">
          Telefon
          <input name="phone" type="tel" autoComplete="tel" className={fieldClass} />
        </label>
        <label className="block text-sm text-muted sm:col-span-2">
          Wiadomość
          <textarea name="message" required rows={5} className={fieldClass} />
        </label>
      </div>
      <button
        type="submit"
        disabled={status === "sending"}
        className="mt-6 inline-flex min-h-11 items-center justify-center self-start rounded-full bg-accent px-8 text-sm font-medium text-white disabled:opacity-50"
      >
        {status === "sending" ? "Wysyłam…" : "Wyślij"}
      </button>
      {status === "sent" ? (
        <p className="mt-4 text-sm text-foreground">Wiadomość wysłana. Odezwiemy się na podany adres.</p>
      ) : null}
      {status === "error" ? <p className="mt-4 text-sm text-foreground">{error}</p> : null}
    </form>
  );
}
