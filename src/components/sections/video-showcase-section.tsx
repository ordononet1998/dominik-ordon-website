import Image from "next/image";
import { Play } from "lucide-react";

import { Reveal } from "@/components/reveal";
import type { VideoShowcase } from "@/types/content";
import { container, sectionRaised } from "@/lib/layout";

export function VideoShowcaseSection({ video }: { video: VideoShowcase }) {
  return (
    <section id={video.id} aria-labelledby="video-heading" className={sectionRaised}>
      <div className={container}>
        <Reveal>
        <h2 id="video-heading" className="font-heading text-3xl font-medium sm:text-4xl">
          {video.title}
        </h2>
        <p className="mt-3 max-w-xl text-muted">{video.description}</p>
        <div className="relative mt-4 aspect-video overflow-hidden rounded-2xl border border-white/10 bg-navy sm:mt-8 sm:rounded-3xl">
          <Image
            src={video.posterSrc}
            alt={video.posterAlt}
            fill
            sizes="(min-width: 1152px) 1152px, 100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-[#07090f]/45" />
          <div className="relative flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
            <span className="ojo-play flex size-16 items-center justify-center rounded-full bg-accent text-white" aria-hidden>
              <Play className="ml-1 size-7 fill-current" />
            </span>
            <p className="text-sm tracking-[0.18em] text-muted uppercase">{video.durationLabel}</p>
            <p className="max-w-xs text-sm text-foreground">{video.pendingNote}</p>
          </div>
        </div>
        </Reveal>
      </div>
    </section>
  );
}
