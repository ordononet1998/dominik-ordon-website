"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

import type { GallerySlot } from "@/types/content";

export function HeroPortraitReel({ photos }: { photos: readonly GallerySlot[] }) {
  const scroller = useRef<HTMLDivElement>(null);
  const index = useRef(0);
  const paused = useRef(false);

  function goTo(next: number) {
    const element = scroller.current;
    if (!element || photos.length === 0) return;
    const safe = (next + photos.length) % photos.length;
    index.current = safe;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollTo({
      left: safe * element.clientWidth,
      behavior: reduce ? "auto" : "smooth",
    });
  }

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || photos.length < 2) return;
    const timer = window.setInterval(() => {
      if (paused.current) return;
      goTo(index.current + 1);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [photos.length]);

  return (
    <div
      className="lg:hidden"
      onPointerDown={() => {
        paused.current = true;
      }}
      onPointerUp={() => {
        window.setTimeout(() => {
          paused.current = false;
        }, 6000);
      }}
    >
      <div
        ref={scroller}
        onScroll={() => {
          const element = scroller.current;
          if (!element || element.clientWidth === 0) return;
          index.current = Math.round(element.scrollLeft / element.clientWidth);
        }}
        className="flex snap-x snap-mandatory overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label="Zdjęcia zespołu, zmieniają się same"
      >
        {photos.map((photo, photoIndex) => (
          <figure key={photo.id} className="relative h-[50svh] min-h-80 w-full shrink-0 snap-center">
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              priority={photoIndex === 0}
              sizes="100vw"
              className="object-cover"
              style={{ objectPosition: photo.id === "bass" ? "center 40%" : "center 18%" }}
            />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#07090f] via-[#07090f]/55 to-transparent px-5 pt-12 pb-4 text-sm text-foreground">
              {photo.caption}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
