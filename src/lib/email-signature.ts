import { siteContent } from "@/data/site-content";
import { escapeHtml } from "@/lib/contact-email";
import { toTel, type EditorState } from "@/lib/editor";
import type { Locale } from "@/types/locale";

/** Absolute URL required in HTML pasted into Gmail (relative paths break). Full-width landscape, no crop. */
export const EMAIL_SIGNATURE_IMAGE_PRODUCTION =
  "https://www.ordononet.pl/images/ordononet/email-signature.jpg";

/** Local path for admin preview on localhost. */
export const EMAIL_SIGNATURE_IMAGE_LOCAL = "/images/ordononet/email-signature.jpg";

export const EMAIL_SIGNATURE_SITE_URL = "https://www.ordononet.pl";

const ACCENT = "#C82333";
const NAVY = "#0E1729";
const INK = "#141820";
const BODY = "#475569";
const BORDER = "#E2E8F0";
const MUTED_DOT = "#94A3B8";

type SignatureCopy = {
  eyebrow: string;
  brand: string;
  cta: string;
  imageAlt: string;
  siteLabel: string;
  instagramLabel: string;
};

const SIGNATURE_COPY: Record<Locale, SignatureCopy> = {
  pl: {
    eyebrow: "JAZZ COMBO",
    brand: "OrdoNonet",
    cta: "Zobacz stronę i film promo →",
    imageAlt: "OrdoNonet — zdjęcie zespołu na scenie (combo jazzowe)",
    siteLabel: "ordononet.pl",
    instagramLabel: "Instagram",
  },
  en: {
    eyebrow: "JAZZ COMBO",
    brand: "OrdoNonet",
    cta: "Watch promo & visit website →",
    imageAlt: "OrdoNonet — band photo on stage (jazz combo)",
    siteLabel: "ordononet.pl",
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

export type SignatureLayout = "split" | "stack";

function signatureTextBlock(parts: {
  site: string;
  name: string;
  phoneDisplay: string;
  phoneHref: string;
  instagram: string;
  eyebrow: string;
  brand: string;
  cta: string;
  siteLabel: string;
  instagramLabel: string;
  /** Slightly tighter rhythm for the split (side-by-side) layout. */
  compact?: boolean;
}) {
  const brandSize = parts.compact ? "20px" : "22px";
  const ctaPad = parts.compact ? "7px 12px" : "8px 14px";
  const gapAfterName = parts.compact ? "8px" : "12px";
  const gapAfterCta = parts.compact ? "8px" : "10px";

  return `<p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:10px;letter-spacing:0.18em;text-transform:uppercase;color:#64748B;line-height:1.25;">${parts.eyebrow}</p>
<p style="margin:3px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:${brandSize};line-height:1.15;color:${NAVY};">${parts.brand}</p>
<p style="margin:6px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.35;color:${BODY};">${parts.name}&nbsp;·&nbsp;<a href="tel:${parts.phoneHref}" style="color:${INK};text-decoration:none;">${parts.phoneDisplay}</a></p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:${gapAfterName} 0 0;border-collapse:collapse;">
  <tr>
    <td style="background:${ACCENT};border-radius:999px;">
      <a href="${parts.site}" style="display:inline-block;padding:${ctaPad};font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.25;color:#FFFFFF;text-decoration:none;">${parts.cta}</a>
    </td>
  </tr>
</table>
<p style="margin:${gapAfterCta} 0 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.35;">
  <a href="${parts.site}" style="color:${NAVY};text-decoration:none;">${parts.siteLabel}</a><span style="color:${MUTED_DOT};">&nbsp;·&nbsp;</span><a href="${parts.instagram}" style="color:${NAVY};text-decoration:none;">${parts.instagramLabel}</a>
</p>`;
}

export function buildEmailSignatureHtml(input: {
  locale: Locale;
  contact: SignatureContact;
  /** Production absolute URL for Gmail clipboard; local path for admin preview. */
  imageSrc: string;
  /**
   * `split` = photo left / text right (laptop), image height matched to text.
   * `stack` = photo on top (phone-safe, no horizontal scroll).
   */
  layout?: SignatureLayout;
}): string {
  const layout = input.layout ?? "split";
  const copy = SIGNATURE_COPY[input.locale];
  const site = escapeHtml(EMAIL_SIGNATURE_SITE_URL);
  const name = escapeHtml(input.contact.name);
  const phoneDisplay = escapeHtml(input.contact.phoneDisplay);
  const phoneHref = escapeHtml(input.contact.phoneHref);
  const instagram = escapeHtml(input.contact.instagramHref);
  const imageSrc = escapeHtml(input.imageSrc);
  const imageAlt = escapeHtml(copy.imageAlt);
  const text = signatureTextBlock({
    site,
    name,
    phoneDisplay,
    phoneHref,
    instagram,
    eyebrow: escapeHtml(copy.eyebrow),
    brand: escapeHtml(copy.brand),
    cta: escapeHtml(copy.cta),
    siteLabel: escapeHtml(copy.siteLabel),
    instagramLabel: escapeHtml(copy.instagramLabel),
    compact: layout === "split",
  });

  if (layout === "stack") {
    return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="max-width:460px;width:100%;border-collapse:collapse;background:#FFFFFF;border:1px solid ${BORDER};border-left:3px solid ${ACCENT};">
  <tr>
    <td style="padding:10px 10px 0;line-height:0;font-size:0;">
      <a href="${site}" style="text-decoration:none;">
        <img src="${imageSrc}" width="438" height="180" alt="${imageAlt}" style="display:block;border:0;border-radius:8px;width:100%;max-width:438px;height:auto;" />
      </a>
    </td>
  </tr>
  <tr>
    <td style="padding:12px 12px 14px;font-family:Arial,Helvetica,sans-serif;">
      ${text}
    </td>
  </tr>
</table>`;
  }

  // Split: full landscape photo (no crop) sized to text height; tile hugs content (no empty right).
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;width:auto;border-collapse:collapse;background:#FFFFFF;border:1px solid ${BORDER};border-left:3px solid ${ACCENT};">
  <tr>
    <td style="padding:12px 14px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
        <tr>
          <td width="252" valign="middle" style="width:252px;padding:0 16px 0 0;vertical-align:middle;line-height:0;font-size:0;">
            <a href="${site}" style="text-decoration:none;">
              <img src="${imageSrc}" width="240" height="135" alt="${imageAlt}" style="display:block;border:0;border-radius:8px;width:240px;height:auto;" />
            </a>
          </td>
          <td valign="middle" style="vertical-align:middle;font-family:Arial,Helvetica,sans-serif;white-space:nowrap;">
            ${text}
          </td>
        </tr>
      </table>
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
    EMAIL_SIGNATURE_SITE_URL,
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
