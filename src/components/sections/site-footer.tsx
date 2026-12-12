import { SocialLinks } from "@/components/social-links";
import { container } from "@/lib/layout";
import { cn } from "@/lib/utils";
import type { SocialLink } from "@/types/content";

export function SiteFooter({
  name,
  city,
  socials,
}: {
  name: string;
  city: string;
  socials: readonly SocialLink[];
}) {
  return (
    <footer className="border-t border-white/10 py-8">
      <div className={cn(container, "flex flex-col gap-4 text-sm text-muted sm:flex-row sm:items-center sm:justify-between")}>
        <p className="font-heading text-base text-foreground">{name}</p>
        <SocialLinks links={socials} />
        <p className="flex gap-4">
          {city ? <span>{city}</span> : null}
          <a href="/admin" className="text-foreground underline decoration-white/20 underline-offset-4">
            Edycja
          </a>
        </p>
      </div>
    </footer>
  );
}
