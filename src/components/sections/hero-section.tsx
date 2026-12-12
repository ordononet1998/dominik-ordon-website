import Image from "next/image";

import type { HeroContent } from "@/types/content";
import { container } from "@/lib/layout";
import { scrollToSection } from "@/lib/scroll";
import { cn } from "@/lib/utils";

export function HeroSection({
  hero,
  standards,
}: {
  hero: HeroContent;
  standards: readonly string[];
}) {
  const line = [...standards, ...standards];

  return (
    <section
      id="start"
      aria-labelledby="hero-heading"
      className="flex h-[calc(100svh-var(--header-h,4rem))] flex-col"
    >
      <div className="flex min-h-0 flex-1 flex-col justify-center gap-3 px-4 py-3 sm:gap-4 sm:px-6 sm:py-4 lg:gap-5 lg:px-6 lg:py-5">
        {/* Phone / landscape tablet: inset frame, 4:3 — more stage visible without full-bleed width. */}
        <div className="ojo-hero-frame mx-auto w-[86%] max-w-md shrink-0 sm:w-[92%] sm:max-w-2xl lg:w-full lg:max-w-5xl">
          <div className="relative aspect-[4/3] max-h-[44svh] overflow-hidden rounded-2xl border border-white/10 sm:max-h-[48svh] sm:rounded-3xl lg:max-h-[52svh]">
            <Image
              src={hero.imageSrc}
              alt={hero.imageAlt}
              fill
              priority
              sizes="(min-width: 1024px) 64rem, (min-width: 640px) 42rem, 86vw"
              className="object-cover object-center"
              quality={90}
            />
          </div>
        </div>

        <div className={cn(container, "ojo-rise shrink-0 !px-0")} style={{ animationDelay: "0.12s" }}>
          <p className="text-[0.65rem] font-medium tracking-[0.28em] text-muted uppercase sm:text-xs">
            {hero.eyebrow}
          </p>
          <h1
            id="hero-heading"
            className="mt-1.5 font-heading text-[2rem] leading-[0.98] font-medium tracking-tight sm:mt-2 sm:text-5xl lg:text-6xl"
          >
            {hero.title}
          </h1>
          <p className="mt-1.5 max-w-xl font-heading text-lg leading-snug sm:mt-2 sm:text-2xl lg:text-3xl">
            {hero.tagline}
          </p>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted sm:mt-2 sm:text-base lg:text-lg">
            {hero.lead}
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:mt-4 sm:flex-row sm:gap-3">
            <a
              href={hero.primaryCta.href}
              onClick={(event) => {
                event.preventDefault();
                scrollToSection(hero.primaryCta.href.replace("#", ""));
              }}
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-accent px-6 text-sm font-medium text-white"
            >
              {hero.primaryCta.label}
            </a>
            <a
              href={hero.secondaryCta.href}
              onClick={(event) => {
                event.preventDefault();
                scrollToSection(hero.secondaryCta.href.replace("#", ""));
              }}
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/15 px-6 text-sm font-medium text-foreground"
            >
              {hero.secondaryCta.label}
            </a>
          </div>
        </div>
      </div>

      <div className="shrink-0 overflow-hidden border-t border-white/10 py-2.5 sm:py-3" aria-label="Tytuły utworów">
        <div className="ojo-marquee flex w-max gap-10 pr-10">
          {line.map((piece, index) => (
            <span key={`${piece}-${index}`} className="text-xs tracking-[0.28em] text-muted uppercase">
              {piece}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
