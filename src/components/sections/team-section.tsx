import { Reveal } from "@/components/reveal";
import type { TeamContent } from "@/types/content";
import { container, sectionRaised } from "@/lib/layout";

export function TeamSection({ team }: { team: TeamContent }) {
  return (
    <section id={team.id} aria-labelledby="team-heading" className={sectionRaised}>
      <div className={container}>
        <h2 id="team-heading" className="font-heading text-3xl font-medium sm:text-4xl">
          {team.heading}
        </h2>
        {team.pendingNote ? (
          <p className="mt-3 max-w-xl text-sm text-muted">{team.pendingNote}</p>
        ) : null}
        <ul className="mt-4 flex flex-wrap justify-center sm:mt-8">
          {team.members.map((member, index) => (
            <li key={member.id} className="w-full sm:w-1/2 lg:w-1/3">
              <Reveal delay={index * 70}>
                <div className="mx-1 flex items-baseline justify-between gap-4 border-b border-white/10 py-3 sm:mx-4 sm:py-4">
                  <span className="min-w-0 text-foreground">{member.name}</span>
                  <span className="shrink-0 text-sm text-muted">{member.role}</span>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
