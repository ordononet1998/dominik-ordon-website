import Image from "next/image";

import { HeroPortraitReel } from "@/components/sections/hero-portrait-reel";
import type { GallerySlot, HeroContent } from "@/types/content";
import { container } from "@/lib/layout";
import { scrollToSection } from "@/lib/scroll";
import { cn } from "@/lib/utils";

export function HeroSection({
  hero,
  standards,
  portraits,
}: {
  hero: HeroContent;
  standards: readonly string[];
  portraits: readonly GallerySlot[];
}) {
  const line = [...standards, ...standards];

  return (
    <section
      id="start"
      aria-labelledby="hero-heading"
      className="flex min-h-[calc(100svh-var(--header-h,6.5rem))] flex-col lg:min-h-[calc(100svh-var(--header-h,4rem))]"
    >
      <div className="flex flex-1 flex-col justify-evenly gap-6 py-4 sm:py-6 lg:justify-center lg:px-6 lg:py-5">
        <HeroPortraitReel photos={portraits} />
        <div className="ojo-hero-frame relative mx-auto">
          <div className="relative hidden aspect-video overflow-hidden rounded-3xl border border-white/10 lg:block">
            <Image
              src={hero.imageSrc}
              alt={hero.imageAlt}
              fill
              priority
              sizes="(min-width: 1024px) 90vw, 100vw"
              className="object-cover"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[50%] bg-gradient-to-t from-[#07090f] via-[#07090f]/80 to-transparent" />
          </div>

          <div
            className={cn(
              container,
              "ojo-rise shrink-0 lg:absolute lg:inset-x-0 lg:bottom-0 lg:max-w-none lg:px-10 lg:pb-8 xl:px-12 xl:pb-10",
            )}
            style={{ animationDelay: "0.15s" }}
          >
            <p className="text-xs font-medium tracking-[0.28em] text-muted uppercase">
              {hero.eyebrow}
            </p>
            <h1
              id="hero-heading"
              className="mt-3 max-w-4xl font-heading text-[2.75rem] leading-[0.96] font-medium tracking-tight sm:text-6xl lg:mt-2"
            >
              {hero.title}
            </h1>
            <p className="mt-3 max-w-xl font-heading text-2xl leading-snug sm:text-3xl lg:mt-2">
              {hero.tagline}
            </p>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-muted sm:text-lg lg:mt-2">
              {hero.lead}
            </p>
            <div className="mt-5 flex flex-col gap-2 sm:mt-6 sm:flex-row sm:gap-3 lg:mt-4">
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

      <div className="overflow-hidden border-t border-white/10 py-3">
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
