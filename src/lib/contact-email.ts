import type { Locale } from "@/types/locale";
import { uiCopy } from "@/data/ui-copy";

const ACCENT = "#C82333";
const NAVY = "#0E1729";
const INK = "#141820";
const MUTED = "#5B6575";
const LINE = "#E6E9EF";
const PAPER = "#F7F8FB";
const HERO_SRC = "https://www.ordononet.pl/images/ordononet/hero.jpg";

export function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function shell(title: string, inner: string) {
  return `<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background:${PAPER};font-family:Georgia,'Times New Roman',serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PAPER};padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:18px;overflow:hidden;border:1px solid ${LINE};">
          <tr>
            <td style="padding:0;line-height:0;font-size:0;background:${NAVY};">
              <img src="${HERO_SRC}" width="560" alt="OrdoNonet na scenie" style="display:block;width:100%;height:auto;border:0;" />
            </td>
          </tr>
          <tr>
            <td style="background:${NAVY};padding:18px 28px 20px;">
              <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:#9AA6B8;">Jazz Combo</p>
              <p style="margin:8px 0 0;font-size:28px;line-height:1.1;color:#F4F6FA;">OrdoNonet</p>
            </td>
          </tr>
          <tr>
            <td style="height:3px;background:${ACCENT};font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td style="padding:28px;">
              ${inner}
            </td>
          </tr>
          <tr>
            <td style="padding:0 28px 24px;">
              <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.5;color:${MUTED};">
                OrdoNonet · Dominik Ordon
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function row(label: string, value: string) {
  return `<tr>
    <td style="padding:10px 0;border-bottom:1px solid ${LINE};vertical-align:top;width:120px;font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:${MUTED};">${label}</td>
    <td style="padding:10px 0;border-bottom:1px solid ${LINE};font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.45;color:${INK};">${value}</td>
  </tr>`;
}

export function buildBandEmail(input: {
  locale: Locale;
  name: string;
  email: string;
  phone: string;
  message: string;
}) {
  const copy = uiCopy[input.locale].mail.band;
  const safeName = escapeHtml(input.name);
  const safeEmail = escapeHtml(input.email);
  const safePhone = input.phone ? escapeHtml(input.phone) : "—";
  const safeMessage = escapeHtml(input.message).replaceAll("\n", "<br />");

  const html = shell(
    copy.subject.replace("{name}", input.name),
    `
      <p style="margin:0 0 8px;font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:0.16em;text-transform:uppercase;color:${ACCENT};">${escapeHtml(copy.eyebrow)}</p>
      <h1 style="margin:0 0 18px;font-size:26px;line-height:1.2;color:${INK};font-weight:normal;">${escapeHtml(copy.heading)}</h1>
      <p style="margin:0 0 22px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.55;color:${MUTED};">${escapeHtml(copy.intro)}</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        ${row(copy.labelName, safeName)}
        ${row(copy.labelEmail, `<a href="mailto:${safeEmail}" style="color:${ACCENT};text-decoration:none;">${safeEmail}</a>`)}
        ${row(copy.labelPhone, safePhone)}
      </table>
      <p style="margin:22px 0 8px;font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:0.16em;text-transform:uppercase;color:${MUTED};">${escapeHtml(copy.labelMessage)}</p>
      <div style="padding:16px 18px;border-radius:14px;background:${PAPER};border:1px solid ${LINE};font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:${INK};">${safeMessage}</div>
    `,
  );

  const text = [
    copy.heading,
    "",
    `${copy.labelName}: ${input.name}`,
    `${copy.labelEmail}: ${input.email}`,
    `${copy.labelPhone}: ${input.phone || "—"}`,
    "",
    copy.labelMessage,
    input.message,
  ].join("\n");

  return {
    subject: copy.subject.replace("{name}", input.name),
    html,
    text,
  };
}

export function buildThankYouEmail(input: { locale: Locale; name: string; siteUrl: string }) {
  const copy = uiCopy[input.locale].mail.thankYou;
  const first = escapeHtml(input.name.trim().split(/\s+/)[0] || input.name);
  const contactUrl = `${input.siteUrl.replace(/\/$/, "")}/#kontakt`;

  const html = shell(
    copy.subject,
    `
      <p style="margin:0 0 8px;font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:0.16em;text-transform:uppercase;color:${ACCENT};">${escapeHtml(copy.eyebrow)}</p>
      <h1 style="margin:0 0 16px;font-size:28px;line-height:1.2;color:${INK};font-weight:normal;">${escapeHtml(copy.heading).replace("{name}", first)}</h1>
      <p style="margin:0 0 14px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:${INK};">${escapeHtml(copy.body1)}</p>
      <p style="margin:0 0 22px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:${MUTED};">${escapeHtml(copy.body2)}</p>
      <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 22px;">
        <tr>
          <td style="background:${ACCENT};border-radius:999px;">
            <a href="${escapeHtml(contactUrl)}" style="display:inline-block;padding:12px 22px;font-family:Arial,Helvetica,sans-serif;font-size:13px;letter-spacing:0.04em;color:#ffffff;text-decoration:none;">${escapeHtml(copy.cta)}</a>
          </td>
        </tr>
      </table>
      <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:16px;line-height:1.5;color:${INK};">${escapeHtml(copy.signoff)}<br /><strong>OrdoNonet</strong></p>
    `,
  );

  const text = [
    copy.heading.replace("{name}", input.name.trim().split(/\s+/)[0] || input.name),
    "",
    copy.body1,
    copy.body2,
    "",
    copy.signoff,
    "OrdoNonet",
  ].join("\n");

  return {
    subject: copy.subject,
    html,
    text,
  };
}
