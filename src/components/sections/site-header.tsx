"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

import { SocialLinks } from "@/components/social-links";
import { LanguageToggle } from "@/components/ui/language-toggle";
import { container } from "@/lib/layout";
import { scrollToSection } from "@/lib/scroll";
import { cn } from "@/lib/utils";
import type { SocialLink } from "@/types/content";
import type { Locale } from "@/types/locale";

type NavLink = {
  id: string;
  label: string;
};

type HeaderUi = {
  contactCta: string;
  navAriaLabel: string;
  openMenu: string;
  closeMenu: string;
  languageToggleAria: string;
  socialComingSoon: string;
};

export function SiteHeader({
  name,
  links,
  socials,
  locale,
  onLocaleChange,
  ui,
}: {
  name: string;
  links: NavLink[];
  socials: readonly SocialLink[];
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  ui: HeaderUi;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const header = document.querySelector("header");
    if (!header) return;
    const apply = () => {
      document.documentElement.style.setProperty("--header-h", `${header.getBoundingClientRect().height}px`);
    };
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(header);
    return () => observer.disconnect();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function go(id: string) {
    setOpen(false);
    scrollToSection(id);
  }

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#07090f]/88 backdrop-blur-md">
      <div className={cn(container, "flex h-16 items-center gap-2 sm:gap-3")}>
        <a
          href="#start"
          onClick={(event) => {
            event.preventDefault();
            go("start");
          }}
          className="flex min-w-0 flex-1 items-center gap-2 text-foreground sm:flex-none sm:gap-2.5"
        >
          <svg viewBox="0 0 36 36" className="size-9 shrink-0 sm:size-9" aria-hidden>
            <circle cx="18" cy="18" r="16.25" fill="#10192e" stroke="#C82333" strokeWidth="1.4" />
            <path
              fill="#F4F6FA"
              d="M23.2 8.2v12.4a3.15 3.15 0 1 1-1.7-2.75V11.4l-6.4 1.55v7.55a3.15 3.15 0 1 1-1.7-2.75v-6.2l9.8-2.35z"
            />
          </svg>
          <span className="truncate font-heading text-[1.2rem] leading-none tracking-tight sm:text-lg">
            {name}
          </span>
        </a>
        <nav aria-label={ui.navAriaLabel} className="hidden min-w-0 flex-1 items-center gap-1 lg:flex">
          {links.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(event) => {
                event.preventDefault();
                go(link.id);
              }}
              className="inline-flex min-h-11 shrink-0 items-center px-2 text-sm text-muted"
            >
              {link.label}
            </a>
          ))}
        </nav>
        <SocialLinks
          links={socials}
          comingSoonLabel={ui.socialComingSoon}
          className="ml-auto hidden xl:flex"
        />
        <LanguageToggle
          locale={locale}
          onChange={onLocaleChange}
          ariaLabel={ui.languageToggleAria}
          className="shrink-0"
        />
        <a
          href="#kontakt"
          onClick={(event) => {
            event.preventDefault();
            go("kontakt");
          }}
          className="hidden min-h-11 shrink-0 items-center rounded-full bg-accent px-4 text-sm font-medium text-white sm:inline-flex"
        >
          {ui.contactCta}
        </a>
        <button
          type="button"
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-white/15 text-foreground lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
          <span className="sr-only">{open ? ui.closeMenu : ui.openMenu}</span>
        </button>
      </div>
      {open ? (
        <nav id="mobile-menu" aria-label={ui.navAriaLabel} className="border-t border-white/10 px-5 py-2 lg:hidden">
          {links.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(event) => {
                event.preventDefault();
                go(link.id);
              }}
              className="flex min-h-12 items-center border-b border-white/10 text-lg text-foreground"
            >
              {link.label}
            </a>
          ))}
          <div className="flex items-center justify-between gap-3 py-3">
            <SocialLinks links={socials} comingSoonLabel={ui.socialComingSoon} />
            <a
              href="#kontakt"
              onClick={(event) => {
                event.preventDefault();
                go("kontakt");
              }}
              className="inline-flex min-h-11 items-center rounded-full bg-accent px-4 text-sm font-medium text-white sm:hidden"
            >
              {ui.contactCta}
            </a>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
