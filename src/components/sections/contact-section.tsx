import { Reveal } from "@/components/reveal";
import type { ContactInfo } from "@/types/content";
import { container, sectionRaised } from "@/lib/layout";

export function ContactSection({ contact }: { contact: ContactInfo }) {
  return (
    <section id={contact.id} aria-labelledby="contact-heading" className={sectionRaised}>
      <div className={container}>
        <h2 id="contact-heading" className="font-heading text-3xl font-medium sm:text-4xl">
          {contact.heading}
        </h2>
        <p className="mt-3 max-w-xl text-muted">{contact.intro}</p>
        <ul className="mt-4 grid gap-3 sm:mt-8 sm:gap-4 lg:grid-cols-3">
          {contact.people.map((person, index) => (
            <li key={person.id}>
              <Reveal delay={index * 90}>
              <div className="h-full rounded-2xl border border-white/10 bg-[#0c1424] p-5">
              <p className="text-sm text-muted">{person.role}</p>
              <p className="mt-2 text-lg text-foreground">{person.name}</p>
              <a
                href={`tel:${person.phoneHref}`}
                className="mt-4 inline-flex min-h-11 items-center text-base text-foreground underline decoration-white/20 underline-offset-4"
              >
                {person.phoneDisplay}
              </a>
              </div>
              </Reveal>
            </li>
          ))}
          <li>
            <Reveal delay={180}>
            <div className="h-full rounded-2xl border border-white/10 bg-[#0c1424] p-5">
            <p className="text-sm text-muted">Poczta</p>
            <a
              href={`mailto:${contact.email}`}
              className="mt-4 inline-flex min-h-11 items-center break-all text-base text-foreground underline decoration-white/20 underline-offset-4"
            >
              {contact.email}
            </a>
            <p className="mt-4 text-sm text-muted">{contact.instagramNote}</p>
            </div>
            </Reveal>
          </li>
        </ul>
      </div>
    </section>
  );
}
