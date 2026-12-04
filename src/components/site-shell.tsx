"use client";

import { useEffect, useState } from "react";

import { ContactSection } from "@/components/sections/contact-section";
import { CreativeVisionSection } from "@/components/sections/creative-vision-section";
import { GallerySection } from "@/components/sections/gallery-section";
import { HeroSection } from "@/components/sections/hero-section";
import { SiteFooter } from "@/components/sections/site-footer";
import { SiteHeader } from "@/components/sections/site-header";
import { TeamSection } from "@/components/sections/team-section";
import { VideoShowcaseSection } from "@/components/sections/video-showcase-section";
import { applyEditor, loadEditor, SECTION_LABELS, type SectionId } from "@/lib/editor";
import type { SiteContent } from "@/types/content";

const NAV: Record<Exclude<SectionId, "hero">, string> = {
  video: "pokaz",
  vision: "mysl",
  team: "sklad",
  gallery: "zdjecia",
  contact: "kontakt",
};

export function SiteShell({ baseline }: { baseline: SiteContent }) {
  const [content, setContent] = useState(baseline);
  const [order, setOrder] = useState<SectionId[]>(["hero", "video", "vision", "team", "gallery", "contact"]);

  useEffect(() => {
    const sync = () => {
      const editor = loadEditor(baseline);
      setContent(applyEditor(baseline, editor));
      setOrder(editor.sectionOrder);
    };
    sync();
    window.addEventListener("ojo-editor", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("ojo-editor", sync);
      window.removeEventListener("storage", sync);
    };
  }, [baseline]);

  const links = order
    .filter((id): id is Exclude<SectionId, "hero"> => id !== "hero")
    .map((id) => ({ id: NAV[id], label: SECTION_LABELS[id] }));

  return (
    <>
      <SiteHeader name={content.hero.title} links={links} />
      <main>
        {order.map((id) => {
          if (id === "hero") {
            return (
              <HeroSection
                key={id}
                hero={content.hero}
                standards={content.vision.repertoire}
                portraits={content.gallery.slots}
              />
            );
          }
          if (id === "video") return <VideoShowcaseSection key={id} video={content.video} />;
          if (id === "vision") return <CreativeVisionSection key={id} vision={content.vision} />;
          if (id === "team") return <TeamSection key={id} team={content.team} />;
          if (id === "gallery") return <GallerySection key={id} gallery={content.gallery} />;
          return <ContactSection key={id} contact={content.contact} />;
        })}
      </main>
      <SiteFooter name={content.hero.title} city={content.contact.city} />
    </>
  );
}
