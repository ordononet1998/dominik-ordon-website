"use client";

import Image from "next/image";
import { Play } from "lucide-react";
import { useState } from "react";

import type { VideoShowcase } from "@/types/content";

export function VideoPlayer({
  video,
  playPrefix,
}: {
  video: VideoShowcase;
  playPrefix: string;
}) {
  const [playing, setPlaying] = useState(false);
  const youtubeId = video.youtubeId.trim();

  if (playing && youtubeId) {
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-navy sm:rounded-3xl">
        <iframe
          title={video.title}
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&controls=1&playsinline=1`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="absolute inset-0 size-full"
        />
      </div>
    );
  }

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-navy sm:rounded-3xl">
      <Image
        src={video.posterSrc}
        alt={video.posterAlt}
        fill
        sizes="(min-width: 1024px) 896px, 100vw"
        className="object-cover object-center"
        quality={90}
      />
      <div className="absolute inset-0 bg-[#07090f]/45" />
      <div className="relative flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
        {youtubeId ? (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="ojo-play inline-flex size-16 items-center justify-center rounded-full bg-accent text-white"
            aria-label={`${playPrefix}: ${video.title}`}
          >
            <Play className="ml-1 size-7 fill-current" />
          </button>
        ) : (
          <span className="ojo-play flex size-16 items-center justify-center rounded-full bg-accent text-white" aria-hidden>
            <Play className="ml-1 size-7 fill-current" />
          </span>
        )}
        <p className="text-sm tracking-[0.18em] text-muted uppercase">{video.durationLabel}</p>
        {!youtubeId && video.pendingNote ? (
          <p className="max-w-xs text-sm text-foreground">{video.pendingNote}</p>
        ) : null}
      </div>
    </div>
  );
}
