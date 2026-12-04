import Image from "next/image";

import { Reveal } from "@/components/reveal";
import type { GalleryContent } from "@/types/content";
import { container, sectionY } from "@/lib/layout";

export function GallerySection({ gallery }: { gallery: GalleryContent }) {
  return (
    <section id={gallery.id} aria-labelledby="gallery-heading" className={sectionY}>
      <div className={container}>
        <h2 id="gallery-heading" className="font-heading text-3xl font-medium sm:text-4xl">
          {gallery.heading}
        </h2>
        <p className="mt-3 max-w-xl text-muted">{gallery.note}</p>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-4 lg:mx-auto lg:max-w-3xl">
          {gallery.slots.map((slot, index) => (
            <li key={slot.id}>
              <Reveal delay={index * 80}>
              <figure className="ojo-zoom overflow-hidden rounded-2xl border border-white/10 bg-navy">
                <div className="relative aspect-[3/4] lg:aspect-[5/6]">
                  <Image
                    src={slot.src}
                    alt={slot.alt}
                    fill
                    sizes="(min-width: 1024px) 360px, 50vw"
                    className="object-cover"
                    style={{ objectPosition: slot.id === "bass" ? "center 40%" : "center 18%" }}
                  />
                </div>
                <figcaption className="px-4 py-3 text-sm text-muted">{slot.caption}</figcaption>
              </figure>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
