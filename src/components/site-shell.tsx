"use client";

import { useEffect, useMemo, useState } from "react";

import { ContactSection } from "@/components/sections/contact-section";
import { CreativeVisionSection } from "@/components/sections/creative-vision-section";
import { GallerySection } from "@/components/sections/gallery-section";
import { HeroSection } from "@/components/sections/hero-section";
import { SiteFooter } from "@/components/sections/site-footer";
import { SiteHeader } from "@/components/sections/site-header";
import { TeamSection } from "@/components/sections/team-section";
import { VideoShowcaseSection } from "@/components/sections/video-showcase-section";
import { getUiCopy } from "@/data/ui-copy";
import { applyEditor, loadEditor, type SectionId } from "@/lib/editor";
import { applyDocumentLocale, readStoredLocale, storeLocale } from "@/lib/locale";
import { DEFAULT_LOCALE, type Locale } from "@/types/locale";
import type { SiteContent } from "@/types/content";

const NAV: Record<Exclude<SectionId, "hero">, string> = {
  video: "pokaz",
  vision: "opis",
  team: "sklad",
  gallery: "zdjecia",
  contact: "kontakt",
};

export function SiteShell({ contentByLocale }: { contentByLocale: Record<Locale, SiteContent> }) {
  const [locale, setLocale] = useState<Locale>(DEFAULT_LOCALE);
  const [ready, setReady] = useState(false);
  const [order, setOrder] = useState<SectionId[]>(["hero", "video", "vision", "team", "gallery", "contact"]);
  const [content, setContent] = useState(contentByLocale.pl);

  const copy = useMemo(() => getUiCopy(locale), [locale]);

  useEffect(() => {
    const next = readStoredLocale();
    setLocale(next);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    applyDocumentLocale(locale, copy.documentTitle, copy.metaDescription);
  }, [ready, locale, copy.documentTitle, copy.metaDescription]);

  useEffect(() => {
    const sync = () => {
      const baseline = contentByLocale[locale];
      const editor = loadEditor(contentByLocale.pl);
      setContent(applyEditor(baseline, editor, { applyCopy: locale === "pl" }));
      setOrder(editor.sectionOrder);
    };
    sync();
    window.addEventListener("ordononet-editor", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("ordononet-editor", sync);
      window.removeEventListener("storage", sync);
    };
  }, [contentByLocale, locale]);

  function changeLocale(next: Locale) {
    setLocale(next);
    storeLocale(next);
  }

  const links = order
    .filter((id): id is Exclude<SectionId, "hero"> => id !== "hero")
    .map((id) => ({ id: NAV[id], label: copy.sectionLabels[id] }));

  return (
    <>
      <SiteHeader
        name={content.hero.title}
        links={links}
        socials={content.contact.socials}
        locale={locale}
        onLocaleChange={changeLocale}
        ui={{
          contactCta: copy.headerContactCta,
          navAriaLabel: copy.navAriaLabel,
          openMenu: copy.openMenu,
          closeMenu: copy.closeMenu,
          languageToggleAria: copy.languageToggleAria,
          socialComingSoon: copy.socialComingSoon,
        }}
      />
      <main>
        {order.map((id) => {
          if (id === "hero") {
            return (
              <HeroSection
                key={id}
                hero={content.hero}
                standards={content.vision.repertoire}
                marqueeAriaLabel={copy.marqueeAriaLabel}
              />
            );
          }
          if (id === "video") {
            return (
              <VideoShowcaseSection
                key={id}
                video={content.video}
                playPrefix={copy.playPrefix}
              />
            );
          }
          if (id === "vision") return <CreativeVisionSection key={id} vision={content.vision} />;
          if (id === "team") return <TeamSection key={id} team={content.team} />;
          if (id === "gallery") {
            return (
              <GallerySection
                key={id}
                gallery={content.gallery}
                prevLabel={copy.galleryPrev}
                nextLabel={copy.galleryNext}
              />
            );
          }
          return (
            <ContactSection
              key={id}
              contact={content.contact}
              locale={locale}
              emailCardLabel={copy.emailCardLabel}
              socialComingSoon={copy.socialComingSoon}
              formCopy={copy.form}
            />
          );
        })}
      </main>
      <SiteFooter
        name={content.hero.title}
        city={content.contact.city}
        socials={content.contact.socials}
        editLabel={copy.footerEdit}
        socialComingSoon={copy.socialComingSoon}
      />
    </>
  );
}
