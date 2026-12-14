import { SiteShell } from "@/components/site-shell";
import { getAllSiteContent, getSiteContent } from "@/lib/content";
import { buildMusicGroupJsonLd, serializeJsonLd } from "@/lib/json-ld";

export default function Home() {
  const content = getSiteContent("pl");
  const jsonLd = buildMusicGroupJsonLd(content);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <SiteShell contentByLocale={getAllSiteContent()} />
    </>
  );
}
