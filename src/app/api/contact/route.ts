import { uiCopy } from "@/data/ui-copy";
import { buildBandEmail, buildThankYouEmail } from "@/lib/contact-email";
import { isLocale } from "@/lib/locale";
import { DEFAULT_LOCALE, type Locale } from "@/types/locale";

const TO = process.env.CONTACT_TO || "ordondominik@gmail.com";
const FROM = process.env.RESEND_FROM || "OrdoNonet <onboarding@resend.dev>";

let lastSentAt = 0;

function clip(value: unknown, max: number) {
  return String(value ?? "").trim().slice(0, max);
}

function resolveLocale(value: unknown): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

async function sendResend(input: {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}) {
  const resendKey = process.env.RESEND_API_KEY;
  if (!resendKey) return false;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: FROM,
      to: [input.to],
      reply_to: input.replyTo,
      subject: input.subject,
      html: input.html,
      text: input.text,
    }),
  });
  return response.ok;
}

async function sendFormSubmitFallback(subject: string, text: string, replyTo: string) {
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

  const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (vercelHost
      ? vercelHost.startsWith("http")
        ? vercelHost
        : `https://${vercelHost}`
      : "https://dominik-ordon-website-opal.vercel.app");

  const band = buildBandEmail({ locale, name, email, phone, message });
  const thanks = buildThankYouEmail({ locale, name, siteUrl });

  let bandOk = false;
  if (process.env.RESEND_API_KEY) {
    bandOk = await sendResend({
      to: TO,
      subject: band.subject,
      html: band.html,
      text: band.text,
      replyTo: email,
    });
    // Best-effort confirmation to the sender; booking mail must not fail because of this.
    if (bandOk) {
      await sendResend({
        to: email,
        subject: thanks.subject,
        html: thanks.html,
        text: thanks.text,
      });
    }
  } else {
    bandOk = await sendFormSubmitFallback(band.subject, band.text, email);
  }

  if (!bandOk) return Response.json({ ok: false, error: errors.delivery }, { status: 502 });
  lastSentAt = now;
  return Response.json({ ok: true });
}
