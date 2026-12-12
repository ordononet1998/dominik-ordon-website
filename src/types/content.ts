export type LinkItem = {
  href: string;
  label: string;
};

export type HeroContent = {
  eyebrow: string;
  title: string;
  tagline: string;
  lead: string;
  primaryCta: LinkItem;
  secondaryCta: LinkItem;
  imageSrc: string;
  imageAlt: string;
};

export type VideoShowcase = {
  id: string;
  title: string;
  durationLabel: string;
  description: string;
  pendingNote: string;
  youtubeId: string;
  posterSrc: string;
  posterAlt: string;
};

export type CreativeVision = {
  id: string;
  heading: string;
  paragraphs: readonly string[];
  pillars: readonly string[];
  repertoireLabel: string;
  repertoire: readonly string[];
};

export type TeamMember = {
  id: string;
  name: string;
  role: string;
};

export type TeamContent = {
  id: string;
  heading: string;
  members: readonly TeamMember[];
  pendingNote: string;
};

export type GallerySlot = {
  id: string;
  src: string;
  alt: string;
  caption: string;
  focus: string;
};

export type GalleryContent = {
  id: string;
  heading: string;
  note: string;
  slots: readonly GallerySlot[];
};

export type ContactPerson = {
  id: string;
  name: string;
  role: string;
  phoneDisplay: string;
  phoneHref: string;
};

export type SocialLink = {
  id: string;
  label: string;
  href: string;
};

export type ContactInfo = {
  id: string;
  heading: string;
  intro: string;
  city: string;
  email: string;
  people: readonly ContactPerson[];
  socials: readonly SocialLink[];
  instagramNote: string;
};

export type SiteContent = {
  name: string;
  hero: HeroContent;
  video: VideoShowcase;
  vision: CreativeVision;
  team: TeamContent;
  gallery: GalleryContent;
  contact: ContactInfo;
};
