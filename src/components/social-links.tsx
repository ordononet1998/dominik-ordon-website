import type { SVGProps } from "react";

import type { SocialLink } from "@/types/content";
import { cn } from "@/lib/utils";

function Glyph({ children, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.7" {...props}>
      {children}
    </svg>
  );
}

function InstagramIcon() {
  return (
    <Glyph>
      <rect x="4" y="4" width="16" height="16" rx="4" />
      <circle cx="12" cy="12" r="3.5" />
      <circle cx="17.2" cy="6.8" r="0.8" fill="currentColor" stroke="none" />
    </Glyph>
  );
}

function FacebookIcon() {
  return (
    <Glyph strokeWidth="0" fill="currentColor">
      <path d="M14.2 8.5H12.6V7.4c0-.5.3-.6.6-.6h.9V5.1L12.7 5c-1.7 0-2.4 1.1-2.4 2.3v1.2H9v1.8h1.3V19h2.3v-8.7h1.4l.2-1.8z" />
    </Glyph>
  );
}

function YoutubeIcon() {
  return (
    <Glyph>
      <rect x="3" y="6.5" width="18" height="11" rx="3" />
      <path d="M11 10.2v3.6l3.2-1.8-3.2-1.8z" fill="currentColor" stroke="none" />
    </Glyph>
  );
}

const ICONS = {
  instagram: InstagramIcon,
  facebook: FacebookIcon,
  youtube: YoutubeIcon,
};

function publicHref(href: string) {
  try {
    const url = new URL(href);
    if (url.protocol === "https:" || url.protocol === "http:") return url.toString();
  } catch {
    return "";
  }
  return "";
}

export function SocialLinks({
  links,
  className,
  comingSoonLabel = "w przygotowaniu",
}: {
  links: readonly SocialLink[];
  className?: string;
  comingSoonLabel?: string;
}) {
  return (
    <ul className={cn("flex items-center gap-2", className)}>
      {links.map((link) => {
        const Mark = ICONS[link.id as keyof typeof ICONS] ?? InstagramIcon;
        const href = publicHref(link.href);
        const iconClass =
          "inline-flex size-11 items-center justify-center rounded-full border border-white/15 text-foreground";
        if (!href) {
          return (
            <li key={link.id}>
              <span className={cn(iconClass, "text-muted")} title={`${link.label} — ${comingSoonLabel}`}>
                <Mark />
                <span className="sr-only">
                  {link.label}, {comingSoonLabel}
                </span>
              </span>
            </li>
          );
        }
        return (
          <li key={link.id}>
            <a href={href} target="_blank" rel="noreferrer" aria-label={link.label} className={iconClass}>
              <Mark />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
