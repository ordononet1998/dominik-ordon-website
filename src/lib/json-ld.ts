import type { SiteContent } from "@/types/content";

import { absoluteUrl } from "@/lib/site-url";

/** Schema.org MusicGroup payload for Google rich results. */
export function buildMusicGroupJsonLd(content: SiteContent) {
  const siteUrl = absoluteUrl("/");
  const phone = content.contact.people[0]?.phoneDisplay;
  const sameAs = content.contact.socials.map((s) => s.href).filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@type": "MusicGroup",
    "@id": `${siteUrl}/#band`,
    name: content.name,
    alternateName: "Ordo Nonet",
    description: content.hero.lead,
    url: siteUrl,
    image: [
      absoluteUrl(content.hero.imageSrc),
      absoluteUrl(content.gallery.slots[0]?.src ?? content.hero.imageSrc),
    ],
    genre: ["Jazz", "Contemporary jazz"],
    foundingDate: "2026",
    email: content.contact.email,
    ...(phone ? { telephone: phone } : {}),
    ...(sameAs.length ? { sameAs } : {}),
    member: content.team.members.map((member) => ({
      "@type": "OrganizationRole",
      roleName: member.role,
      member: {
        "@type": "Person",
        name: member.name,
      },
    })),
    founder: {
      "@type": "Person",
      name: "Dominik Ordon",
    },
    album: {
      "@type": "MusicAlbum",
      name: "Glass of Life",
      datePublished: "2027",
    },
  } as const;
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
