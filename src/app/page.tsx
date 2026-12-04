import { SiteShell } from "@/components/site-shell";
import { getSiteContent } from "@/lib/content";

export default function Home() {
  return <SiteShell baseline={getSiteContent()} />;
}
