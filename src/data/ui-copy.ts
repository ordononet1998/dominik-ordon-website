import type { Locale } from "@/types/locale";

export type UiSectionId = "hero" | "video" | "vision" | "team" | "gallery" | "contact";

export type UiCopy = {
  documentTitle: string;
  metaDescription: string;
  sectionLabels: Record<UiSectionId, string>;
  headerContactCta: string;
  navAriaLabel: string;
  openMenu: string;
  closeMenu: string;
  languageToggleAria: string;
  footerEdit: string;
  socialComingSoon: string;
  emailCardLabel: string;
  marqueeAriaLabel: string;
  galleryPrev: string;
  galleryNext: string;
  playPrefix: string;
  form: {
    heading: string;
    subtitle: string;
    honeypot: string;
    name: string;
    email: string;
    phone: string;
    message: string;
    submit: string;
    sending: string;
    success: string;
    deliveryFallback: string;
  };
  apiErrors: {
    badPayload: string;
    validation: string;
    rateLimit: string;
    delivery: string;
  };
};

export const uiCopy: Record<Locale, UiCopy> = {
  pl: {
    documentTitle: "OrdoNonet — combo jazzowe",
    metaDescription:
      "OrdoNonet — combo jazzowe Dominika Ordona. Dialog dętych, rytmu i wokalu. Płyta „Glass of Life” w 2027.",
    sectionLabels: {
      hero: "Otwarcie",
      video: "Pokaz",
      vision: "Opis",
      team: "Skład",
      gallery: "Galeria",
      contact: "Kontakt",
    },
    headerContactCta: "Kontakt",
    navAriaLabel: "Sekcje strony",
    openMenu: "Otwórz menu",
    closeMenu: "Zamknij menu",
    languageToggleAria: "Zmień język",
    footerEdit: "Edycja",
    socialComingSoon: "w przygotowaniu",
    emailCardLabel: "Poczta",
    marqueeAriaLabel: "Tytuły utworów",
    galleryPrev: "Poprzednie zdjęcia",
    galleryNext: "Następne zdjęcia",
    playPrefix: "Odtwórz",
    form: {
      heading: "Napisz do zespołu",
      subtitle: "Wiadomość trafi na pocztę OrdoNonet.",
      honeypot: "Firma",
      name: "Imię i nazwisko",
      email: "E-mail",
      phone: "Telefon",
      message: "Wiadomość",
      submit: "Wyślij",
      sending: "Wysyłam…",
      success: "Wiadomość wysłana. Odezwiemy się na podany adres.",
      deliveryFallback: "Nie udało się wysłać wiadomości.",
    },
    apiErrors: {
      badPayload: "Nie udało się odczytać wiadomości.",
      validation: "Uzupełnij imię, poprawny e-mail i wiadomość.",
      rateLimit: "Odczekaj chwilę przed kolejną wiadomością.",
      delivery: "Nie udało się wysłać wiadomości.",
    },
  },
  en: {
    documentTitle: "OrdoNonet — Jazz Combo",
    metaDescription:
      "OrdoNonet — a jazz combo founded by Dominik Ordon. A dialogue of winds, rhythm, and vocals. Debut album “Glass of Life” coming in 2027.",
    sectionLabels: {
      hero: "Start",
      video: "Promo",
      vision: "About",
      team: "Line-up",
      gallery: "Gallery",
      contact: "Contact",
    },
    headerContactCta: "Contact",
    navAriaLabel: "Page sections",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    languageToggleAria: "Switch language",
    footerEdit: "Edit",
    socialComingSoon: "coming soon",
    emailCardLabel: "Email",
    marqueeAriaLabel: "Track titles",
    galleryPrev: "Previous photos",
    galleryNext: "Next photos",
    playPrefix: "Play",
    form: {
      heading: "Write to the Band",
      subtitle: "Your message goes directly to OrdoNonet’s inbox.",
      honeypot: "Company",
      name: "Full name",
      email: "Email",
      phone: "Phone",
      message: "Message",
      submit: "Send",
      sending: "Sending…",
      success: "Message sent. We’ll get back to you at the email address provided.",
      deliveryFallback: "Failed to send the message. Please try again or email us directly.",
    },
    apiErrors: {
      badPayload: "Could not read the message.",
      validation: "Please enter your name, a valid email address, and a message.",
      rateLimit: "Please wait a moment before sending another message.",
      delivery: "Failed to send the message. Please try again or email us directly.",
    },
  },
};

export function getUiCopy(locale: Locale): UiCopy {
  return uiCopy[locale];
}
