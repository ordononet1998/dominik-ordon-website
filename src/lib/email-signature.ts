import { siteContent } from "@/data/site-content";
import { escapeHtml } from "@/lib/contact-email";
import { toTel, type EditorState } from "@/lib/editor";
import type { Locale } from "@/types/locale";

/** Absolute URL required in HTML pasted into Gmail (relative paths break). */
export const EMAIL_SIGNATURE_IMAGE_PRODUCTION =
  "https://www.ordononet.pl/images/ordononet/email-signature.jpg";

/** Local path for admin preview on localhost. */
export const EMAIL_SIGNATURE_IMAGE_LOCAL = "/images/ordononet/email-signature.jpg";

export const EMAIL_SIGNATURE_SITE_URL = "https://www.ordononet.pl";

const ACCENT = "#C82333";
const NAVY = "#0E1729";
const BODY = "#475569";
const BORDER = "#E2E8F0";

type SignatureCopy = {
  eyebrow: string;
  brand: string;
  /** Single site CTA link label (counts as link #1). */
  cta: string;
  imageAlt: string;
  instagramLabel: string;
};

const SIGNATURE_COPY: Record<Locale, SignatureCopy> = {
  pl: {
    eyebrow: "JAZZ COMBO",
    brand: "OrdoNonet",
    cta: "ordononet.pl — zobacz stronę i film promo →",
    imageAlt: "OrdoNonet — zdjęcie zespołu na scenie (combo jazzowe)",
    instagramLabel: "Instagram",
  },
  en: {
    eyebrow: "JAZZ COMBO",
    brand: "OrdoNonet",
    cta: "ordononet.pl — watch promo & visit website →",
    imageAlt: "OrdoNonet — band photo on stage (jazz combo)",
    instagramLabel: "Instagram",
  },
};

export type SignatureContact = {
  name: string;
  phoneDisplay: string;
  phoneHref: string;
  instagramHref: string;
};

const FALLBACK_PERSON = siteContent.contact.people[0];
const FALLBACK_INSTAGRAM =
  siteContent.contact.socials.find((item) => item.id === "instagram")?.href ??
  "https://www.instagram.com/dominikordon";

export function resolveSignatureContact(
  contact?: EditorState["contact"] | null,
): SignatureContact {
  const person = contact?.people[0];
  const name = person?.name?.trim() || FALLBACK_PERSON?.name || "Dominik Ordon";
  const phoneDisplay =
    person?.phoneDisplay?.trim() || FALLBACK_PERSON?.phoneDisplay || "+48 509 822 690";
  const instagramHref =
    contact?.socials.find((item) => item.id === "instagram")?.href?.trim() || FALLBACK_INSTAGRAM;

  return {
    name,
    phoneDisplay,
    phoneHref: toTel(phoneDisplay),
    instagramHref,
  };
}

/**
 * Lean Gmail signature: one table, two cells, max two `<a>` tags (site + Instagram).
 * No nested tables, no pill CTA, no tel: / image wrappers (anti-spam friendly).
 */
export function buildEmailSignatureHtml(input: {
  locale: Locale;
  contact: SignatureContact;
  /** Production absolute URL for Gmail clipboard; local path for admin preview. */
  imageSrc: string;
}): string {
  const copy = SIGNATURE_COPY[input.locale];
  const site = escapeHtml(EMAIL_SIGNATURE_SITE_URL);
  const name = escapeHtml(input.contact.name);
  const phoneDisplay = escapeHtml(input.contact.phoneDisplay);
  const instagram = escapeHtml(input.contact.instagramHref);
  const imageSrc = escapeHtml(input.imageSrc);
  const imageAlt = escapeHtml(copy.imageAlt);
  const cta = escapeHtml(copy.cta);
  const eyebrow = escapeHtml(copy.eyebrow);
  const brand = escapeHtml(copy.brand);
  const instagramLabel = escapeHtml(copy.instagramLabel);

  // One table, two cells, two links max. Photo ~200×113 keeps height closer to the text column.
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="max-width:500px;width:100%;border-collapse:collapse;background:#FFFFFF;border:1px solid ${BORDER};border-left:3px solid ${ACCENT};">
  <tr>
    <td width="214" valign="middle" style="width:214px;padding:14px 0 14px 14px;vertical-align:middle;line-height:0;font-size:0;">
      <img src="${imageSrc}" width="200" height="113" alt="${imageAlt}" style="display:block;border:0;border-radius:8px;width:200px;height:113px;" />
    </td>
    <td valign="middle" style="padding:14px 16px 14px 14px;vertical-align:middle;font-family:Arial,Helvetica,sans-serif;">
      <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:10px;letter-spacing:0.2em;text-transform:uppercase;color:#64748B;line-height:1.3;">${eyebrow}</p>
      <p style="margin:5px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:22px;line-height:1.15;color:${NAVY};">${brand}</p>
      <p style="margin:7px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.4;color:${BODY};">${name}&nbsp;·&nbsp;${phoneDisplay}</p>
      <p style="margin:10px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.4;">
        <a href="${site}" style="color:${ACCENT};font-weight:bold;text-decoration:none;">${cta}</a>
      </p>
      <p style="margin:8px 0 0;padding-top:8px;border-top:1px solid ${BORDER};font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.35;">
        <a href="${instagram}" style="color:#64748B;text-decoration:none;">${instagramLabel}</a>
      </p>
    </td>
  </tr>
</table>`;
}

export function buildEmailSignaturePlainText(input: {
  locale: Locale;
  contact: SignatureContact;
}): string {
  const copy = SIGNATURE_COPY[input.locale];
  return [
    `${copy.eyebrow} · ${copy.brand}`,
    `${input.contact.name} · ${input.contact.phoneDisplay}`,
    copy.cta,
    input.contact.instagramHref,
  ].join("\n");
}

/**
 * Copy rich HTML for Gmail paste.
 * Prefer the `copy` event + execCommand path — ClipboardItem alone often leaves
 * only text/plain when pasting into Gmail / chat, so users see the fallback lines.
 */
export async function copyEmailSignatureToClipboard(html: string, plain: string): Promise<void> {
  const richHtml = `<meta charset="utf-8">${html}`;

  const viaCopyEvent = () =>
    new Promise<void>((resolve, reject) => {
      const onCopy = (event: ClipboardEvent) => {
        event.preventDefault();
        event.clipboardData?.setData("text/html", richHtml);
        event.clipboardData?.setData("text/plain", plain);
      };

      document.addEventListener("copy", onCopy);
      try {
        const ok = document.execCommand("copy");
        if (!ok) reject(new Error("execCommand copy failed"));
        else resolve();
      } catch (error) {
        reject(error);
      } finally {
        document.removeEventListener("copy", onCopy);
      }
    });

  try {
    await viaCopyEvent();
    return;
  } catch {
    // Fall through.
  }

  const host = document.createElement("div");
  host.setAttribute("contenteditable", "true");
  host.style.cssText =
    "position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;overflow:hidden;pointer-events:none;";
  host.innerHTML = html;
  document.body.appendChild(host);

  try {
    host.focus();
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(host);
    selection?.removeAllRanges();
    selection?.addRange(range);

    const onCopy = (event: ClipboardEvent) => {
      event.preventDefault();
      event.clipboardData?.setData("text/html", richHtml);
      event.clipboardData?.setData("text/plain", plain);
    };
    document.addEventListener("copy", onCopy);
    const ok = document.execCommand("copy");
    document.removeEventListener("copy", onCopy);
    selection?.removeAllRanges();

    if (ok) return;
  } finally {
    document.body.removeChild(host);
  }

  if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
    await navigator.clipboard.write([
      new ClipboardItem({
        "text/html": new Blob([richHtml], { type: "text/html" }),
        "text/plain": new Blob([plain], { type: "text/plain" }),
      }),
    ]);
    return;
  }

  throw new Error("Nie udało się skopiować stopki.");
}
