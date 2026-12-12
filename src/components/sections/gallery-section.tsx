"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

import type { GalleryContent, GallerySlot } from "@/types/content";
import { container, sectionY } from "@/lib/layout";

function stepSize(element: HTMLElement) {
  const first = element.querySelector<HTMLElement>("[data-gallery-card]");
  if (!first) return 300;
  const styles = window.getComputedStyle(element);
  const gap = Number.parseFloat(styles.columnGap || styles.gap || "0") || 0;
  return first.getBoundingClientRect().width + gap;
}

export function GallerySection({ gallery }: { gallery: GalleryContent }) {
  const scroller = useRef<HTMLDivElement>(null);
  const paused = useRef(false);
  const jumping = useRef(false);
  const count = gallery.slots.length;
  const loop: { slot: GallerySlot; key: string }[] = [
    ...gallery.slots.map((slot) => ({ slot, key: `a-${slot.id}` })),
    ...gallery.slots.map((slot) => ({ slot, key: `b-${slot.id}` })),
    ...gallery.slots.map((slot) => ({ slot, key: `c-${slot.id}` })),
  ];

  function go(direction: -1 | 1) {
    const element = scroller.current;
    if (!element || count < 2) return;
    element.scrollBy({ left: direction * stepSize(element), behavior: "smooth" });
  }

  function normalizeLoop() {
    const element = scroller.current;
    if (!element || count < 2 || jumping.current) return;
    const step = stepSize(element);
    if (step <= 0) return;
    const index = Math.round(element.scrollLeft / step);
    if (index < count) {
      jumping.current = true;
      element.scrollTo({ left: (index + count) * step, behavior: "auto" });
      window.requestAnimationFrame(() => {
        jumping.current = false;
      });
      return;
    }
    if (index >= count * 2) {
      jumping.current = true;
      element.scrollTo({ left: (index - count) * step, behavior: "auto" });
      window.requestAnimationFrame(() => {
        jumping.current = false;
      });
    }
  }

  useEffect(() => {
    const element = scroller.current;
    if (!element || count < 2) return;

    const placeMiddle = () => {
      element.scrollTo({ left: count * stepSize(element), behavior: "auto" });
    };
    placeMiddle();
    window.requestAnimationFrame(placeMiddle);

    const onScrollEnd = () => normalizeLoop();
    element.addEventListener("scrollend", onScrollEnd);

    let fallback: number | undefined;
    const onScroll = () => {
      window.clearTimeout(fallback);
      fallback = window.setTimeout(normalizeLoop, 140);
    };
    element.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      element.removeEventListener("scrollend", onScrollEnd);
      element.removeEventListener("scroll", onScroll);
      window.clearTimeout(fallback);
    };
  }, [count]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || count < 2) return;
    const timer = window.setInterval(() => {
      if (paused.current) return;
      go(1);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [count]);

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
                go(-1);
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
                go(1);
              }}
              className="inline-flex size-11 items-center justify-center rounded-full border border-white/15 text-foreground"
              aria-label="Następne zdjęcia"
            >
              ›
            </button>
          </div>
        </div>
      </div>

      <div
        ref={scroller}
        onPointerDown={pauseBriefly}
        className="mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-[calc(50%-min(35vw,9rem))] pb-1 [-ms-overflow-style:none] [scrollbar-width:none] sm:mt-8 sm:gap-4 sm:px-[calc(50%-9rem)] [&::-webkit-scrollbar]:hidden"
      >
        {loop.map(({ slot, key }) => (
          <article
            key={key}
            data-gallery-card
            className="w-[min(70vw,18rem)] shrink-0 snap-center sm:w-72"
          >
            <figure className="ojo-zoom overflow-hidden rounded-2xl border border-white/10 bg-navy">
              <div className="relative aspect-[3/4]">
                <Image
                  src={slot.src}
                  alt={slot.alt}
                  fill
                  sizes="(min-width: 640px) 288px, 70vw"
                  className="object-cover"
                  style={{ objectPosition: slot.focus }}
                  quality={85}
                />
              </div>
              <figcaption className="px-3 py-2.5 text-sm leading-snug text-muted">{slot.caption}</figcaption>
            </figure>
          </article>
        ))}
      </div>
    </section>
  );
}
