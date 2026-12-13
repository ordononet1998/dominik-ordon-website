import { Reveal } from "@/components/reveal";
import { VideoPlayer } from "@/components/sections/video-player";
import type { VideoShowcase } from "@/types/content";
import { container, sectionRaised } from "@/lib/layout";

export function VideoShowcaseSection({
  video,
  playPrefix,
}: {
  video: VideoShowcase;
  playPrefix: string;
}) {
  return (
    <section id={video.id} aria-labelledby="video-heading" className={sectionRaised}>
      <div className={container}>
        <Reveal>
          <h2 id="video-heading" className="font-heading text-3xl font-medium sm:text-4xl">
            {video.title}
          </h2>
          <p className="mt-3 max-w-xl text-muted">{video.description}</p>
          <div className="mx-auto mt-4 w-full max-w-4xl sm:mt-8">
            <VideoPlayer video={video} playPrefix={playPrefix} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
