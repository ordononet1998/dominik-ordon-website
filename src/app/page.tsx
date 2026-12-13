import { SiteShell } from "@/components/site-shell";
import { getAllSiteContent } from "@/lib/content";

export default function Home() {
  return <SiteShell contentByLocale={getAllSiteContent()} />;
}
