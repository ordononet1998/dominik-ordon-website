import { SocialLinks } from "@/components/social-links";
import { container } from "@/lib/layout";
import { cn } from "@/lib/utils";
import type { SocialLink } from "@/types/content";

export function SiteFooter({
  name,
  city,
  socials,
  socialComingSoon,
}: {
  name: string;
  city: string;
  socials: readonly SocialLink[];
  socialComingSoon: string;
}) {
  return (
    <footer className="border-t border-white/10 py-8">
      <div className={cn(container, "flex flex-col gap-4 text-sm text-muted sm:flex-row sm:items-center sm:justify-between")}>
        <p className="font-heading text-base text-foreground">{name}</p>
        <SocialLinks links={socials} comingSoonLabel={socialComingSoon} />
        {city ? <p>{city}</p> : null}
      </div>
    </footer>
  );
}
