"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

import type { GalleryContent } from "@/types/content";
import { container, sectionY } from "@/lib/layout";

export function GallerySection({ gallery }: { gallery: GalleryContent }) {
  const scroller = useRef<HTMLUListElement>(null);
  const paused = useRef(false);

  function stepWidth(element: HTMLUListElement) {
    const first = element.querySelector("li");
    if (!first) return 288;
    const style = window.getComputedStyle(element);
    const gap = Number.parseFloat(style.columnGap || style.gap || "0") || 0;
    return first.getBoundingClientRect().width + gap;
  }

  function scrollBy(direction: -1 | 1) {
    const element = scroller.current;
    if (!element) return;
    const amount = stepWidth(element);
    const max = element.scrollWidth - element.clientWidth;
    const next = element.scrollLeft + direction * amount;

    if (direction > 0 && next >= max - 4) {
      element.scrollTo({ left: 0, behavior: "smooth" });
      return;
    }
    if (direction < 0 && next <= 4) {
      element.scrollTo({ left: max, behavior: "smooth" });
      return;
    }
    element.scrollBy({ left: direction * amount, behavior: "smooth" });
  }

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || gallery.slots.length < 2) return;

    const timer = window.setInterval(() => {
      if (paused.current) return;
      scrollBy(1);
    }, 4200);

    return () => window.clearInterval(timer);
  }, [gallery.slots.length]);

  function pauseBriefly() {
    paused.current = true;
    window.setTimeout(() => {
      paused.current = false;
    }, 8000);
  }

  return (
    <section id={gallery.id} aria-labelledby="gallery-heading" className={sectionY}>
      <div className={container}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="gallery-heading" className="font-heading text-3xl font-medium sm:text-4xl">
              {gallery.heading}
            </h2>
            <p className="mt-3 max-w-xl text-muted">{gallery.note}</p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                pauseBriefly();
                scrollBy(-1);
              }}
              className="inline-flex size-11 items-center justify-center rounded-full border border-white/15 text-foreground"
              aria-label="Poprzednie zdjęcia"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => {
                pauseBriefly();
                scrollBy(1);
              }}
              className="inline-flex size-11 items-center justify-center rounded-full border border-white/15 text-foreground"
              aria-label="Następne zdjęcia"
            >
              ›
            </button>
          </div>
        </div>

        <ul
          ref={scroller}
          onPointerDown={pauseBriefly}
          className="mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] sm:mt-8 sm:gap-4 [&::-webkit-scrollbar]:hidden"
        >
          {gallery.slots.map((slot) => (
            <li
              key={slot.id}
              className="w-[min(78vw,18rem)] shrink-0 snap-start sm:w-72"
            >
              <figure className="ojo-zoom overflow-hidden rounded-2xl border border-white/10 bg-navy">
                <div className="relative aspect-[3/4]">
                  <Image
                    src={slot.src}
                    alt={slot.alt}
                    fill
                    sizes="(min-width: 640px) 288px, 78vw"
                    className="object-cover"
                    style={{ objectPosition: slot.focus }}
                    quality={85}
                  />
                </div>
                <figcaption className="px-3 py-2.5 text-sm leading-snug text-muted">{slot.caption}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
