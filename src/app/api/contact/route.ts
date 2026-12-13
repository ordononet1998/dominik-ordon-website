import { uiCopy } from "@/data/ui-copy";
import { isLocale } from "@/lib/locale";
import { DEFAULT_LOCALE, type Locale } from "@/types/locale";

const TO = process.env.CONTACT_TO || "ordondominik@gmail.com";

let lastSentAt = 0;

function clip(value: unknown, max: number) {
  return String(value ?? "").trim().slice(0, max);
}

function resolveLocale(value: unknown): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

async function deliver(subject: string, text: string, replyTo: string) {
  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM || "OrdoNonet <onboarding@resend.dev>",
        to: [TO],
        reply_to: replyTo,
        subject,
        text,
      }),
    });
    return response.ok;
  }

  const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(TO)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      _subject: subject,
      _captcha: "false",
      _template: "box",
      _replyto: replyTo,
      message: text,
    }),
  });
  return response.ok;
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    name?: unknown;
    email?: unknown;
    phone?: unknown;
    message?: unknown;
    locale?: unknown;
  } | null;

  const locale = resolveLocale(body?.locale);
  const errors = uiCopy[locale].apiErrors;

  if (!body) return Response.json({ ok: false, error: errors.badPayload }, { status: 400 });

  const name = clip(body.name, 80);
  const email = clip(body.email, 120);
  const phone = clip(body.phone, 40);
  const message = clip(body.message, 2000);
  if (name.length < 2 || message.length < 8 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ ok: false, error: errors.validation }, { status: 400 });
  }

  const now = Date.now();
  if (now - lastSentAt < 20_000) {
    return Response.json({ ok: false, error: errors.rateLimit }, { status: 429 });
  }

  const text = [`Od: ${name}`, `E-mail: ${email}`, phone ? `Telefon: ${phone}` : "", "", message]
    .filter((line) => line !== "")
    .join("\n");
  const sent = await deliver(`Zapytanie ze strony — ${name}`, text, email);
  if (!sent) return Response.json({ ok: false, error: errors.delivery }, { status: 502 });
  lastSentAt = now;
  return Response.json({ ok: true });
}
