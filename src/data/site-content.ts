import type { SiteContent } from "@/types/content";

// Facts and photos come from the band bulletin. The show film and Instagram
// stay marked until Dominik sends them.
export const siteContent = {
  name: "Old Jazz Orchestra",
  hero: {
    eyebrow: "Trójmiasto",
    title: "Old Jazz Orchestra",
    tagline: "Tradycja w świeżym wydaniu",
    lead: "Siedmiu muzyków. Jazz lat 20. i 30. na koncert, galę i event.",
    primaryCta: { href: "#pokaz", label: "Obejrzyj pokaz" },
    secondaryCta: { href: "#kontakt", label: "Kontakt" },
    imageSrc: "/images/stage-red.jpg",
    imageAlt: "Old Jazz Orchestra na scenie, w niebieskim i czerwonym świetle.",
  },
  video: {
    id: "pokaz",
    title: "Pokaz koncertowy",
    durationLabel: "~2:00",
    description: "Krótki fragment występu, do obejrzenia od razu na stronie.",
    // TODO(CLIENT_ASSET): podmienić na link YouTube, Vimeo albo plik MP4 od Dominika.
    pendingNote: "Nagranie dotrze od zespołu.",
    posterSrc: "/images/stage-poster.jpg",
    posterAlt: "Zespół podczas koncertu, w niebieskim świetle sceny.",
  },
  vision: {
    id: "mysl",
    heading: "Myśl",
    paragraphs: [
      "Gramy energetyczną muzykę lat 20. i 30. Młoda energia spotyka się tu z muzykami, którzy od dekad grają jazz tradycyjny.",
      "Na scenie zostaje styl nowoorleański. Program dopasowujemy do koncertu, gali albo spokojniejszego bankietu.",
    ],
    pillars: ["Koncerty", "Gale i bankiety", "Eventy"],
    repertoireLabel: "W programie m.in.",
    repertoire: [
      "Hello, Dolly!",
      "When the Saints Go Marching In",
      "Mack the Knife",
      "All of Me",
      "On the Sunny Side of the Street",
      "Basin Street Blues",
    ],
  },
  team: {
    id: "sklad",
    heading: "Skład",
    members: [
      { id: "jankowski", name: "Piotr Jankowski", role: "perkusja" },
      { id: "szlempo", name: "Piotr Szlempo", role: "trąbka" },
      { id: "milewski", name: "Kazimierz Milewski", role: "klarnet" },
      { id: "musial", name: "Mieczysław Musiał", role: "puzon, wokal" },
      { id: "poeta", name: "Dmytro Poeta", role: "pianino" },
      { id: "mieleszko", name: "Janek Mieleszko-Myszka", role: "kontrabas" },
      { id: "ordon", name: "Dominik Ordon", role: "banjo, wokal" },
    ],
  },
  gallery: {
    id: "zdjecia",
    heading: "Zdjęcia",
    note: "Kadry z koncertu, z materiałów zespołu.",
    slots: [
      {
        id: "banjo",
        src: "/images/banjo.jpg",
        alt: "Muzyk Old Jazz Orchestra gra na banjo.",
        caption: "Banjo",
      },
      {
        id: "trombone",
        src: "/images/trombone.jpg",
        alt: "Muzyk Old Jazz Orchestra gra na puzonie.",
        caption: "Puzon",
      },
      {
        id: "drums",
        src: "/images/drums.jpg",
        alt: "Perkusista Old Jazz Orchestra przy zestawie.",
        caption: "Perkusja",
      },
      {
        id: "bass",
        src: "/images/bass.jpg",
        alt: "Kontrabasista Old Jazz Orchestra na scenie.",
        caption: "Kontrabas",
      },
    ],
  },
  contact: {
    id: "kontakt",
    heading: "Kontakt",
    intro: "Booking koncertu, gali albo eventu.",
    city: "Trójmiasto",
    email: "oldjazzorchestra@gmail.com",
    people: [
      {
        id: "szlempo",
        name: "Piotr Szlempo",
        role: "Manager",
        phoneDisplay: "+48 794 130 043",
        phoneHref: "+48794130043",
      },
      {
        id: "jankowski",
        name: "Piotr Jankowski",
        role: "Lider artystyczny",
        phoneDisplay: "+48 693 297 000",
        phoneHref: "+48693297000",
      },
    ],
    // TODO(CLIENT_ASSET): podmienić, gdy Dominik poda adres Instagrama.
    instagramNote: "Instagram jest w przygotowaniu.",
  },
} as const satisfies SiteContent;
