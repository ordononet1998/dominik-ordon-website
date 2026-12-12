import { Reveal } from "@/components/reveal";
import type { CreativeVision } from "@/types/content";
import { container, sectionY } from "@/lib/layout";
import { cn } from "@/lib/utils";

export function CreativeVisionSection({ vision }: { vision: CreativeVision }) {
  return (
    <section id={vision.id} aria-labelledby="vision-heading" className={sectionY}>
      <Reveal className={cn(container, "max-w-5xl")}>
        <h2 id="vision-heading" className="font-heading text-3xl font-medium sm:text-4xl">
          {vision.heading}
        </h2>
        <div className="mt-4 space-y-3 text-base leading-relaxed text-muted sm:mt-6 sm:space-y-4 sm:text-lg">
          {vision.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        {vision.pillars.length > 0 ? (
          <ul className="mt-5 grid grid-cols-3 gap-2 sm:mt-8 sm:gap-3">
            {vision.pillars.map((pillar) => (
              <li
                key={pillar}
                className="flex min-h-11 items-center justify-center rounded-full border border-white/10 bg-navy px-2 text-center text-xs text-foreground sm:text-sm"
              >
                {pillar}
              </li>
            ))}
          </ul>
        ) : null}
        {vision.repertoire.length > 0 ? (
          <>
            <p className="mt-6 text-sm tracking-[0.18em] text-muted uppercase sm:mt-10">
              {vision.repertoireLabel}
            </p>
            <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {vision.repertoire.map((piece) => (
                <li
                  key={piece}
                  className="flex min-h-12 items-center justify-center rounded-xl border border-white/10 px-3 text-center text-sm text-foreground"
                >
                  {piece}
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </Reveal>
    </section>
  );
}
