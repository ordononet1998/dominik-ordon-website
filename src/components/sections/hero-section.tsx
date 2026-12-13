import Image from "next/image";

import type { HeroContent } from "@/types/content";
import { container } from "@/lib/layout";
import { scrollToSection } from "@/lib/scroll";
import { cn } from "@/lib/utils";

export function HeroSection({
  hero,
  standards,
  marqueeAriaLabel,
}: {
  hero: HeroContent;
  standards: readonly string[];
  marqueeAriaLabel: string;
}) {
  const line = [...standards, ...standards];

  return (
    <section
      id="start"
      aria-labelledby="hero-heading"
      className="flex h-[calc(100svh-var(--header-h,4rem))] flex-col"
    >
      <div className="flex min-h-0 flex-1 flex-col justify-center gap-3 py-3 md:justify-center md:gap-0 md:px-6 md:py-5">
        <div className="ojo-hero-frame relative mx-auto w-[86%] max-w-md md:w-full md:max-w-none">
          <div className="relative aspect-[4/3] max-h-[44svh] overflow-hidden rounded-2xl border border-white/10 md:aspect-video md:max-h-none md:rounded-3xl">
            <Image
              src={hero.imageSrc}
              alt={hero.imageAlt}
              fill
              priority
              sizes="(min-width: 768px) 100vw, 92vw"
              className="object-cover object-center"
              quality={90}
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-[55%] bg-gradient-to-t from-[#07090f] via-[#07090f]/80 to-transparent md:block" />
          </div>

          {/* Phone: under the photo. Laptop: overlaid on the stage like the previous site. */}
          <div
            className={cn(
              "ojo-rise mt-3 md:absolute md:inset-x-0 md:bottom-0 md:mt-0 md:px-8 md:pb-8 lg:px-10 lg:pb-10 xl:px-12",
              container,
              "md:max-w-none",
            )}
            style={{ animationDelay: "0.15s" }}
          >
            <p className="text-[0.65rem] font-medium tracking-[0.28em] text-muted uppercase sm:text-xs">
              {hero.eyebrow}
            </p>
            <h1
              id="hero-heading"
              className="mt-2 font-heading text-[2rem] leading-[0.98] font-medium tracking-tight sm:text-5xl lg:text-6xl"
            >
              {hero.title}
            </h1>
            <p className="mt-2 max-w-xl font-heading text-lg leading-snug sm:text-2xl lg:text-3xl">{hero.tagline}</p>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted sm:text-base lg:text-lg">{hero.lead}</p>
            <div className="mt-4 flex flex-col gap-2 sm:mt-5 sm:flex-row sm:gap-3 lg:mt-4">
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
      </div>

      <div className="shrink-0 overflow-hidden border-t border-white/10 py-2.5 sm:py-3" aria-label={marqueeAriaLabel}>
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
