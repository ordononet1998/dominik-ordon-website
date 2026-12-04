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
        <ul className="mt-4 grid gap-x-12 sm:mt-8 sm:grid-cols-2">
          {team.members.map((member, index) => (
            <li key={member.id}>
              <Reveal delay={index * 70}>
                <div className="flex items-baseline justify-between gap-4 border-b border-white/10 py-3 sm:py-4">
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
