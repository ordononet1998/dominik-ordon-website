import { uiCopy } from "@/data/ui-copy";
import type { ContactPerson, SiteContent } from "@/types/content";

export const SECTION_IDS = ["hero", "video", "vision", "team", "gallery", "contact"] as const;

export type SectionId = (typeof SECTION_IDS)[number];

/** Polish labels for the admin studio (always PL). */
export const SECTION_LABELS: Record<SectionId, string> = uiCopy.pl.sectionLabels;

const STORAGE_KEY = "ordononet-editor-v1";
const PASS_KEY = "ordononet-admin-pass";
const SESSION_KEY = "ordononet-admin-ok";

/** Initial device password until changed in the Hasło panel. */
export const DEFAULT_ADMIN_PASS = "Żabianka#1";

export type EditorState = {
  version: 1;
  sectionOrder: SectionId[];
  galleryOrder: string[];
  teamOrder: string[];
  hero: {
    eyebrow: string;
    title: string;
    tagline: string;
    lead: string;
    primaryLabel: string;
    secondaryLabel: string;
  };
  video: {
    title: string;
    description: string;
    durationLabel: string;
    pendingNote: string;
    youtubeId: string;
  };
  vision: {
    heading: string;
    paragraphs: string[];
    pillars: string[];
    repertoire: string[];
  };
  teamHeading: string;
  teamPendingNote: string;
  members: { id: string; name: string; role: string }[];
  galleryHeading: string;
  galleryNote: string;
  captions: Record<string, string>;
  contact: {
    heading: string;
    intro: string;
    email: string;
    city: string;
    instagramNote: string;
    socials: { id: string; href: string }[];
    people: { id: string; name: string; role: string; phoneDisplay: string }[];
  };
};

export function toTel(display: string) {
  const digits = display.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return digits;
  if (digits.startsWith("48")) return `+${digits}`;
  return `+48${digits}`;
}

export function editorFromContent(content: SiteContent): EditorState {
  return {
    version: 1,
    sectionOrder: [...SECTION_IDS],
    galleryOrder: content.gallery.slots.map((slot) => slot.id),
    teamOrder: content.team.members.map((member) => member.id),
    hero: {
      eyebrow: content.hero.eyebrow,
      title: content.hero.title,
      tagline: content.hero.tagline,
      lead: content.hero.lead,
      primaryLabel: content.hero.primaryCta.label,
      secondaryLabel: content.hero.secondaryCta.label,
    },
    video: {
      title: content.video.title,
      description: content.video.description,
      durationLabel: content.video.durationLabel,
      pendingNote: content.video.pendingNote,
      youtubeId: content.video.youtubeId,
    },
    vision: {
      heading: content.vision.heading,
      paragraphs: [...content.vision.paragraphs],
      pillars: [...content.vision.pillars],
      repertoire: [...content.vision.repertoire],
    },
    teamHeading: content.team.heading,
    teamPendingNote: content.team.pendingNote,
    members: content.team.members.map((member) => ({
      id: member.id,
      name: member.name,
      role: member.role,
    })),
    galleryHeading: content.gallery.heading,
    galleryNote: content.gallery.note,
    captions: Object.fromEntries(content.gallery.slots.map((slot) => [slot.id, slot.caption])),
    contact: {
      heading: content.contact.heading,
      intro: content.contact.intro,
      email: content.contact.email,
      city: content.contact.city,
      instagramNote: content.contact.instagramNote,
      socials: content.contact.socials.map((item) => ({ id: item.id, href: item.href })),
      people: content.contact.people.map((person) => ({
        id: person.id,
        name: person.name,
        role: person.role,
        phoneDisplay: person.phoneDisplay,
      })),
    },
  };
}

function orderBy<T extends { id: string }>(items: readonly T[], order: string[]) {
  const map = new Map(items.map((item) => [item.id, item]));
  const next = order.map((id) => map.get(id)).filter((item): item is T => Boolean(item));
  for (const item of items) {
    if (!order.includes(item.id)) next.push(item);
  }
  return next;
}

function cleanOrder(order: string[] | undefined, allowed: readonly string[], fallback: readonly string[]) {
  if (!order) return [...fallback];
  const known = order.filter((id) => allowed.includes(id));
  for (const id of fallback) {
    if (!known.includes(id)) known.push(id);
  }
  return known;
}

export type ApplyEditorOptions = {
  /** When false, keep locale copy from `base` and only merge structure + technical fields. */
  applyCopy?: boolean;
};

export function applyEditor(
  base: SiteContent,
  state: EditorState,
  options: ApplyEditorOptions = {},
): SiteContent {
  const applyCopy = options.applyCopy !== false;

  const people: ContactPerson[] = state.contact.people.map((person) => {
    const fromBase = base.contact.people.find((entry) => entry.id === person.id);
    return {
      id: person.id,
      name: applyCopy ? person.name : (fromBase?.name ?? person.name),
      role: applyCopy ? person.role : (fromBase?.role ?? person.role),
      phoneDisplay: person.phoneDisplay,
      phoneHref: toTel(person.phoneDisplay),
    };
  });

  const socials = base.contact.socials.map((item) => ({
    ...item,
    href: state.contact.socials.find((entry) => entry.id === item.id)?.href ?? item.href,
  }));

  if (!applyCopy) {
    return {
      ...base,
      video: {
        ...base.video,
        youtubeId: state.video.youtubeId,
      },
      team: {
        ...base.team,
        members: orderBy(
          base.team.members.map((member) => ({ ...member })),
          state.teamOrder,
        ),
      },
      gallery: {
        ...base.gallery,
        slots: orderBy(base.gallery.slots, state.galleryOrder),
      },
      contact: {
        ...base.contact,
        email: state.contact.email,
        city: state.contact.city,
        socials,
        people,
      },
    };
  }

  return {
    ...base,
    name: state.hero.title || base.name,
    hero: {
      ...base.hero,
      eyebrow: state.hero.eyebrow,
      title: state.hero.title,
      tagline: state.hero.tagline,
      lead: state.hero.lead,
      primaryCta: { ...base.hero.primaryCta, label: state.hero.primaryLabel },
      secondaryCta: { ...base.hero.secondaryCta, label: state.hero.secondaryLabel },
    },
    video: {
      ...base.video,
      title: state.video.title,
      description: state.video.description,
      durationLabel: state.video.durationLabel,
      pendingNote: state.video.pendingNote,
      youtubeId: state.video.youtubeId,
    },
    vision: {
      ...base.vision,
      heading: state.vision.heading,
      paragraphs: state.vision.paragraphs.filter(Boolean),
      pillars: state.vision.pillars.filter(Boolean),
      repertoire: state.vision.repertoire.filter(Boolean),
    },
    team: {
      ...base.team,
      heading: state.teamHeading,
      pendingNote: state.teamPendingNote,
      members: orderBy(
        state.members.map((member) => ({ ...member })),
        state.teamOrder,
      ),
    },
    gallery: {
      ...base.gallery,
      heading: state.galleryHeading,
      note: state.galleryNote,
      slots: orderBy(base.gallery.slots, state.galleryOrder).map((slot) => ({
        ...slot,
        caption: state.captions[slot.id] || slot.caption,
      })),
    },
    contact: {
      ...base.contact,
      heading: state.contact.heading,
      intro: state.contact.intro,
      email: state.contact.email,
      city: state.contact.city,
      instagramNote: state.contact.instagramNote,
      socials,
      people,
    },
  };
}

export function normalizeEditor(base: SiteContent, raw: Partial<EditorState> | null): EditorState {
  const fresh = editorFromContent(base);
  if (!raw || raw.version !== 1) return fresh;
  return {
    ...fresh,
    ...raw,
    version: 1,
    sectionOrder: cleanOrder(raw.sectionOrder, SECTION_IDS, fresh.sectionOrder) as SectionId[],
    galleryOrder: cleanOrder(
      raw.galleryOrder,
      fresh.galleryOrder,
      fresh.galleryOrder,
    ),
    teamOrder: cleanOrder(raw.teamOrder, fresh.teamOrder, fresh.teamOrder),
    hero: { ...fresh.hero, ...raw.hero },
    video: { ...fresh.video, ...raw.video },
    vision: {
      ...fresh.vision,
      ...raw.vision,
      paragraphs: raw.vision?.paragraphs?.length ? raw.vision.paragraphs : fresh.vision.paragraphs,
      pillars: raw.vision?.pillars?.length ? raw.vision.pillars : fresh.vision.pillars,
      repertoire: raw.vision?.repertoire?.length ? raw.vision.repertoire : fresh.vision.repertoire,
    },
    teamPendingNote: raw.teamPendingNote ?? fresh.teamPendingNote,
    members: raw.members?.length ? raw.members : fresh.members,
    captions: { ...fresh.captions, ...raw.captions },
    contact: {
      ...fresh.contact,
      ...raw.contact,
      people: raw.contact?.people?.length ? raw.contact.people : fresh.contact.people,
      socials: fresh.contact.socials.map((item) => ({
        id: item.id,
        href: raw.contact?.socials?.find((entry) => entry.id === item.id)?.href ?? item.href,
      })),
    },
  };
}

export function loadEditor(base: SiteContent): EditorState {
  if (typeof window === "undefined") return editorFromContent(base);
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return editorFromContent(base);
    return normalizeEditor(base, JSON.parse(raw) as EditorState);
  } catch {
    return editorFromContent(base);
  }
}

export function saveEditor(state: EditorState) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  window.dispatchEvent(new Event("ordononet-editor"));
}

export function clearEditor() {
  window.localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event("ordononet-editor"));
}

export async function hashPass(value: string) {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function hasAdminPass() {
  return Boolean(window.localStorage.getItem(PASS_KEY));
}

/** Seed the shared starter password once per browser when none exists yet. */
export async function ensureDefaultAdminPass() {
  if (hasAdminPass()) return false;
  await setAdminPass(DEFAULT_ADMIN_PASS);
  return true;
}

export async function setAdminPass(value: string) {
  window.localStorage.setItem(PASS_KEY, await hashPass(value));
}

export async function checkAdminPass(value: string) {
  return window.localStorage.getItem(PASS_KEY) === (await hashPass(value));
}

export function clearAdminPass() {
  window.localStorage.removeItem(PASS_KEY);
  window.sessionStorage.removeItem(SESSION_KEY);
}

export function isAdminSession() {
  return window.sessionStorage.getItem(SESSION_KEY) === "1";
}

export function openAdminSession() {
  window.sessionStorage.setItem(SESSION_KEY, "1");
}

export function moveItem(list: string[], index: number, direction: -1 | 1) {
  const next = index + direction;
  if (next < 0 || next >= list.length) return list;
  const copy = [...list];
  const current = copy[index];
  const target = copy[next];
  if (current === undefined || target === undefined) return list;
  copy[index] = target;
  copy[next] = current;
  return copy;
}
