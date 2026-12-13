import { ContactForm } from "@/components/sections/contact-form";
import { Reveal } from "@/components/reveal";
import { SocialLinks } from "@/components/social-links";
import type { UiCopy } from "@/data/ui-copy";
import type { ContactInfo } from "@/types/content";
import type { Locale } from "@/types/locale";
import { container, sectionRaised } from "@/lib/layout";

export function ContactSection({
  contact,
  locale,
  emailCardLabel,
  socialComingSoon,
  formCopy,
}: {
  contact: ContactInfo;
  locale: Locale;
  emailCardLabel: string;
  socialComingSoon: string;
  formCopy: UiCopy["form"];
}) {
  return (
    <section id={contact.id} aria-labelledby="contact-heading" className={sectionRaised}>
      <div className={`${container} lg:grid lg:grid-cols-2 lg:items-stretch lg:gap-10`}>
        <div className="order-2 mt-8 lg:order-1 lg:mt-0">
          <ContactForm locale={locale} copy={formCopy} />
        </div>
        <div className="order-1 lg:order-2">
          <h2 id="contact-heading" className="font-heading text-3xl font-medium sm:text-4xl">
            {contact.heading}
          </h2>
          <p className="mt-3 max-w-xl text-muted">{contact.intro}</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <SocialLinks links={contact.socials} comingSoonLabel={socialComingSoon} />
            {contact.socials.some((item) => item.href.trim() === "") ? (
              <p className="text-sm text-muted">{contact.instagramNote}</p>
            ) : null}
          </div>
          <ul className="mt-6 grid gap-3">
            {contact.people.map((person, index) => (
              <li key={person.id}>
                <Reveal delay={index * 90}>
                  <div className="rounded-2xl border border-white/10 bg-[#0c1424] px-5 py-4">
                    <p className="text-sm text-muted">{person.role}</p>
                    <p className="mt-1 text-lg text-foreground">{person.name}</p>
                    <a
                      href={`tel:${person.phoneHref}`}
                      className="mt-2 inline-flex min-h-11 items-center text-base text-foreground underline decoration-white/20 underline-offset-4"
                    >
                      {person.phoneDisplay}
                    </a>
                  </div>
                </Reveal>
              </li>
            ))}
            <li>
              <Reveal delay={180}>
                <div className="rounded-2xl border border-white/10 bg-[#0c1424] px-5 py-4">
                  <p className="text-sm text-muted">{emailCardLabel}</p>
                  <a
                    href={`mailto:${contact.email}`}
                    className="mt-2 inline-flex min-h-11 items-center break-all text-base text-foreground underline decoration-white/20 underline-offset-4"
                  >
                    {contact.email}
                  </a>
                </div>
              </Reveal>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
