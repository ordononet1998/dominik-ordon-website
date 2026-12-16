"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import {
  buildEmailSignatureHtml,
  buildEmailSignaturePlainText,
  copyEmailSignatureToClipboard,
  EMAIL_SIGNATURE_IMAGE_LOCAL,
  EMAIL_SIGNATURE_IMAGE_PRODUCTION,
  resolveSignatureContact,
} from "@/lib/email-signature";
import {
  checkAdminPass,
  clearEditor,
  ensureDefaultAdminPass,
  editorFromContent,
  isAdminSession,
  loadEditor,
  moveItem,
  openAdminSession,
  saveEditor,
  SECTION_LABELS,
  setAdminPass,
  type EditorState,
  type SectionId,
} from "@/lib/editor";
import type { SiteContent } from "@/types/content";
import type { Locale } from "@/types/locale";

type InstallPrompt = Event & { prompt: () => Promise<void> };
type Panel = "teksty" | "kolejnosc" | "kontakt" | "stopka" | "haslo";

const fieldClass =
  "mt-2 w-full rounded-xl border border-white/10 bg-[#07090f] px-3 py-3 text-sm text-foreground outline-none focus-visible:border-accent";

const panels: { id: Panel; label: string }[] = [
  { id: "teksty", label: "Teksty" },
  { id: "kolejnosc", label: "Kolejność" },
  { id: "kontakt", label: "Kontakt" },
  { id: "stopka", label: "Stopka" },
  { id: "haslo", label: "Hasło" },
];

function OrderList({
  title,
  hint,
  items,
  labelFor,
  onChange,
}: {
  title: string;
  hint: string;
  items: string[];
  labelFor: (id: string) => string;
  onChange: (next: string[]) => void;
}) {
  return (
    <fieldset className="rounded-2xl border border-white/10 p-4">
      <legend className="px-2 font-heading text-xl">{title}</legend>
      <p className="mt-2 text-sm text-muted">{hint}</p>
      <ol className="mt-3 divide-y divide-white/10">
        {items.map((id, index) => {
          const label = labelFor(id);
          return (
            <li key={id} className="flex items-center justify-between gap-3 py-2">
              <span>
                <span className="mr-3 text-sm text-muted">{index + 1}</span>
                {label}
              </span>
              <span className="flex gap-2">
                <button
                  type="button"
                  aria-label={`Przesuń ${label} wyżej`}
                  disabled={index === 0}
                  className="inline-flex size-11 items-center justify-center rounded-full border border-white/15 disabled:opacity-30"
                  onClick={() => onChange(moveItem(items, index, -1))}
                >
                  <ChevronUp className="size-4" aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label={`Przesuń ${label} niżej`}
                  disabled={index === items.length - 1}
                  className="inline-flex size-11 items-center justify-center rounded-full border border-white/15 disabled:opacity-30"
                  onClick={() => onChange(moveItem(items, index, 1))}
                >
                  <ChevronDown className="size-4" aria-hidden />
                </button>
              </span>
            </li>
          );
        })}
      </ol>
    </fieldset>
  );
}

export function AdminStudio({ baseline }: { baseline: SiteContent }) {
  const [ready, setReady] = useState(false);
  const [locked, setLocked] = useState(true);
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [state, setState] = useState<EditorState>(() => editorFromContent(baseline));
  const [savedJson, setSavedJson] = useState(() => JSON.stringify(editorFromContent(baseline)));
  const [install, setInstall] = useState<InstallPrompt | null>(null);
  const [installed, setInstalled] = useState(false);
  const [panel, setPanel] = useState<Panel>("teksty");
  const [resetToken, setResetToken] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [nextPassword, setNextPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [changedPassword, setChangedPassword] = useState("");
  const [signatureLocale, setSignatureLocale] = useState<Locale>("pl");
  const [signatureCopied, setSignatureCopied] = useState(false);

  const dirty = JSON.stringify(state) !== savedJson;
  const signatureContact = resolveSignatureContact(state.contact);
  const signaturePreviewSplitHtml = buildEmailSignatureHtml({
    locale: signatureLocale,
    contact: signatureContact,
    imageSrc: EMAIL_SIGNATURE_IMAGE_LOCAL,
    layout: "split",
  });
  const signaturePreviewStackHtml = buildEmailSignatureHtml({
    locale: signatureLocale,
    contact: signatureContact,
    imageSrc: EMAIL_SIGNATURE_IMAGE_LOCAL,
    layout: "stack",
  });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await ensureDefaultAdminPass();
      if (cancelled) return;
      setLocked(!isAdminSession());
      const loaded = loadEditor(baseline);
      setState(loaded);
      setSavedJson(JSON.stringify(loaded));
      setInstalled(window.matchMedia("(display-mode: standalone)").matches);
      setReady(true);
    })();
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setInstall(event as InstallPrompt);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => {
      cancelled = true;
      window.removeEventListener("beforeinstallprompt", onPrompt);
    };
  }, [baseline]);

  function update(patch: Partial<EditorState>) {
    setState((current) => ({ ...current, ...patch }));
  }

  async function unlock(event: FormEvent) {
    event.preventDefault();
    if (password.trim().length < 4) {
      setMessage("Hasło musi mieć co najmniej 4 znaki.");
      return;
    }
    if (await checkAdminPass(password.trim())) {
      openAdminSession();
      setLocked(false);
      setMessage("");
      return;
    }
    setMessage("Hasło się nie zgadza.");
  }

  async function sendReset() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send" }),
      });
      const data = (await response.json()) as { ok?: boolean; token?: string; error?: string };
      if (!response.ok || !data.ok || !data.token) {
        setMessage(data.error || "Nie udało się wysłać kodu.");
        return;
      }
      setResetToken(data.token);
      setMessage("Kod jest w drodze. Sprawdź skrzynkę i wpisz go poniżej.");
    } catch {
      setMessage("Nie udało się wysłać kodu.");
    } finally {
      setBusy(false);
    }
  }

  async function confirmReset(event: FormEvent) {
    event.preventDefault();
    if (nextPassword.trim().length < 4) {
      setMessage("Nowe hasło musi mieć co najmniej 4 znaki.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/admin/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "check", code: resetCode, token: resetToken }),
      });
      const data = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !data.ok) {
        setMessage(data.error || "Kod jest niepoprawny albo już minął.");
        return;
      }
      await setAdminPass(nextPassword.trim());
      openAdminSession();
      setLocked(false);
      setMessage("");
    } catch {
      setMessage("Nie udało się sprawdzić kodu.");
    } finally {
      setBusy(false);
    }
  }

  async function changePassword(event: FormEvent) {
    event.preventDefault();
    if (changedPassword.trim().length < 4) {
      setMessage("Nowe hasło musi mieć co najmniej 4 znaki.");
      return;
    }
    if (!(await checkAdminPass(currentPassword))) {
      setMessage("Obecne hasło się nie zgadza.");
      return;
    }
    await setAdminPass(changedPassword.trim());
    setCurrentPassword("");
    setChangedPassword("");
    setMessage("Hasło zmienione na tym urządzeniu.");
  }

  function publish() {
    saveEditor(state);
    setSavedJson(JSON.stringify(state));
    setMessage("Zapisane. Odśwież podgląd strony — dopiero po Zapisz treść się zmienia.");
  }

  function download() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ordononet-tresc.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  if (!ready) return null;

  if (locked) {
    return (
      <main className="mx-auto flex min-h-svh w-full max-w-md flex-col justify-center px-5">
        <p className="text-xs tracking-[0.28em] text-muted uppercase">OrdoNonet</p>
        <h1 className="mt-3 font-heading text-4xl">Edycja treści</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Panel tylko dla osób z hasłem. Hasło zostaje na tym urządzeniu — możesz je zmienić po wejściu.
        </p>
        <form onSubmit={unlock} className="mt-6">
          <label htmlFor="admin-pass" className="text-sm text-muted">
            Hasło
          </label>
          <input
            id="admin-pass"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={fieldClass}
            autoComplete="current-password"
          />
          <button
            type="submit"
            className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-accent text-sm font-medium text-white"
          >
            Wejdź
          </button>
        </form>
        <div className="mt-8 border-t border-white/10 pt-6">
          <h2 className="font-heading text-2xl">Nie pamiętam hasła</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Wyślemy sześciocyfrowy kod na Gmail właściciela strony. Kod działa 15 minut i tylko na tym urządzeniu.
          </p>
          <button
            type="button"
            disabled={busy}
            className="mt-4 inline-flex min-h-11 items-center justify-center rounded-full border border-white/15 px-5 text-sm disabled:opacity-50"
            onClick={sendReset}
          >
            {busy ? "Wysyłam…" : "Wyślij kod"}
          </button>
          {resetToken ? (
            <form onSubmit={confirmReset} className="mt-4 space-y-3">
              <label className="block text-sm text-muted">
                Kod z maila
                <input
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={resetCode}
                  onChange={(event) => setResetCode(event.target.value)}
                  className={fieldClass}
                />
              </label>
              <label className="block text-sm text-muted">
                Nowe hasło
                <input
                  type="password"
                  autoComplete="new-password"
                  value={nextPassword}
                  onChange={(event) => setNextPassword(event.target.value)}
                  className={fieldClass}
                />
              </label>
              <button
                type="submit"
                disabled={busy}
                className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-accent text-sm font-medium text-white disabled:opacity-50"
              >
                Ustaw nowe hasło
              </button>
            </form>
          ) : null}
        </div>
        {message ? <p className="mt-4 text-sm text-muted">{message}</p> : null}
      </main>
    );
  }

  const galleryLabels = Object.fromEntries(
    baseline.gallery.slots.map((slot) => [slot.id, state.captions[slot.id] || slot.caption]),
  );
  const teamLabels = Object.fromEntries(state.members.map((member) => [member.id, member.name]));
  const socialLabels = Object.fromEntries(baseline.contact.socials.map((item) => [item.id, item.label]));

  return (
    <main className="mx-auto w-full max-w-3xl px-5 pb-16">
      <div className="sticky top-0 z-20 -mx-5 border-b border-white/10 bg-[#07090f]/95 px-5 py-4 backdrop-blur">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs tracking-[0.28em] text-muted uppercase">Edycja strony</p>
            <h1 className="font-heading text-3xl">Co zmienić</h1>
          </div>
          <div className="flex gap-2">
            <a
              href="/"
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/15 px-4 text-sm"
            >
              Podgląd
            </a>
            <button
              type="submit"
              form="editor"
              disabled={!dirty}
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-accent px-5 text-sm font-medium text-white disabled:opacity-40"
            >
              {dirty ? "Zapisz zmiany" : "Zapisane"}
            </button>
          </div>
        </div>
        <p className="mt-2 text-sm text-muted">
          {dirty
            ? "Masz niezapisane zmiany — bez Zapisz strona ich nie pokaże."
            : "Zapisane na tym urządzeniu. Otwórz Podgląd, żeby zobaczyć efekt."}
        </p>
        <div className="mt-4 flex gap-2 overflow-x-auto">
          {panels.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={panel === item.id}
              className={`inline-flex min-h-11 shrink-0 items-center rounded-full px-4 text-sm ${
                panel === item.id ? "bg-white text-[#07090f]" : "border border-white/15 text-foreground"
              }`}
              onClick={() => {
                setPanel(item.id);
                setMessage("");
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {message ? <p className="mt-4 text-sm text-muted">{message}</p> : null}

      <form
        id="editor"
        className="mt-6 space-y-8"
        onSubmit={(event) => {
          event.preventDefault();
          publish();
        }}
      >
        {panel === "teksty" ? (
          <>
            <fieldset className="space-y-4 rounded-2xl border border-white/10 p-4">
              <legend className="px-2 font-heading text-xl">Otwarcie</legend>
              <label className="block text-sm text-muted">
                Nadtytuł
                <input
                  className={fieldClass}
                  value={state.hero.eyebrow}
                  onChange={(event) => update({ hero: { ...state.hero, eyebrow: event.target.value } })}
                />
              </label>
              <label className="block text-sm text-muted">
                Nazwa
                <input
                  className={fieldClass}
                  value={state.hero.title}
                  onChange={(event) => update({ hero: { ...state.hero, title: event.target.value } })}
                />
              </label>
              <label className="block text-sm text-muted">
                Podtytuł
                <input
                  className={fieldClass}
                  value={state.hero.tagline}
                  onChange={(event) => update({ hero: { ...state.hero, tagline: event.target.value } })}
                />
              </label>
              <label className="block text-sm text-muted">
                Zdanie pod podtytułem
                <textarea
                  className={fieldClass}
                  rows={3}
                  value={state.hero.lead}
                  onChange={(event) => update({ hero: { ...state.hero, lead: event.target.value } })}
                />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm text-muted">
                  Przycisk główny
                  <input
                    className={fieldClass}
                    value={state.hero.primaryLabel}
                    onChange={(event) => update({ hero: { ...state.hero, primaryLabel: event.target.value } })}
                  />
                </label>
                <label className="block text-sm text-muted">
                  Przycisk drugi
                  <input
                    className={fieldClass}
                    value={state.hero.secondaryLabel}
                    onChange={(event) => update({ hero: { ...state.hero, secondaryLabel: event.target.value } })}
                  />
                </label>
              </div>
            </fieldset>
            <fieldset className="space-y-4 rounded-2xl border border-white/10 p-4">
              <legend className="px-2 font-heading text-xl">Pokaz</legend>
              <label className="block text-sm text-muted">
                Nagłówek
                <input
                  className={fieldClass}
                  value={state.video.title}
                  onChange={(event) => update({ video: { ...state.video, title: event.target.value } })}
                />
              </label>
              <label className="block text-sm text-muted">
                Opis
                <textarea
                  className={fieldClass}
                  rows={2}
                  value={state.video.description}
                  onChange={(event) => update({ video: { ...state.video, description: event.target.value } })}
                />
              </label>
              <label className="block text-sm text-muted">
                Czas
                <input
                  className={fieldClass}
                  value={state.video.durationLabel}
                  onChange={(event) => update({ video: { ...state.video, durationLabel: event.target.value } })}
                />
              </label>
              <label className="block text-sm text-muted">
                YouTube ID
                <input
                  className={fieldClass}
                  value={state.video.youtubeId}
                  onChange={(event) => update({ video: { ...state.video, youtubeId: event.target.value.trim() } })}
                  placeholder="ejKS5b7y_eY"
                />
              </label>
              <label className="block text-sm text-muted">
                Informacja, gdy filmu jeszcze nie ma
                <input
                  className={fieldClass}
                  value={state.video.pendingNote}
                  onChange={(event) => update({ video: { ...state.video, pendingNote: event.target.value } })}
                />
              </label>
            </fieldset>
            <fieldset className="space-y-4 rounded-2xl border border-white/10 p-4">
              <legend className="px-2 font-heading text-xl">Opis i utwory</legend>
              <label className="block text-sm text-muted">
                Nagłówek
                <input
                  className={fieldClass}
                  value={state.vision.heading}
                  onChange={(event) => update({ vision: { ...state.vision, heading: event.target.value } })}
                />
              </label>
              {state.vision.paragraphs.map((paragraph, index) => (
                <label key={index} className="block text-sm text-muted">
                  Akapit {index + 1}
                  <textarea
                    className={fieldClass}
                    rows={3}
                    value={paragraph}
                    onChange={(event) => {
                      const paragraphs = [...state.vision.paragraphs];
                      paragraphs[index] = event.target.value;
                      update({ vision: { ...state.vision, paragraphs } });
                    }}
                  />
                </label>
              ))}
              <label className="block text-sm text-muted">
                Rodzaje występów, jeden w wierszu
                <textarea
                  className={fieldClass}
                  rows={3}
                  value={state.vision.pillars.join("\n")}
                  onChange={(event) =>
                    update({
                      vision: {
                        ...state.vision,
                        pillars: event.target.value
                          .split("\n")
                          .map((line) => line.trim())
                          .filter(Boolean),
                      },
                    })
                  }
                />
              </label>
              <label className="block text-sm text-muted">
                Utwory, jeden w wierszu
                <textarea
                  className={fieldClass}
                  rows={6}
                  value={state.vision.repertoire.join("\n")}
                  onChange={(event) =>
                    update({
                      vision: {
                        ...state.vision,
                        repertoire: event.target.value
                          .split("\n")
                          .map((line) => line.trim())
                          .filter(Boolean),
                      },
                    })
                  }
                />
              </label>
            </fieldset>
            <fieldset className="space-y-4 rounded-2xl border border-white/10 p-4">
              <legend className="px-2 font-heading text-xl">Skład</legend>
              <label className="block text-sm text-muted">
                Nagłówek sekcji
                <input
                  className={fieldClass}
                  value={state.teamHeading}
                  onChange={(event) => update({ teamHeading: event.target.value })}
                />
              </label>
              <label className="block text-sm text-muted">
                Notatka (np. skład w drodze)
                <input
                  className={fieldClass}
                  value={state.teamPendingNote}
                  onChange={(event) => update({ teamPendingNote: event.target.value })}
                />
              </label>
              {state.members.map((member, index) => (
                <div key={member.id} className="grid gap-3 sm:grid-cols-2">
                  <label className="block text-sm text-muted">
                    Imię i nazwisko
                    <input
                      className={fieldClass}
                      value={member.name}
                      onChange={(event) => {
                        const members = [...state.members];
                        const current = members[index];
                        if (!current) return;
                        members[index] = { ...current, name: event.target.value };
                        update({ members });
                      }}
                    />
                  </label>
                  <label className="block text-sm text-muted">
                    Instrument
                    <input
                      className={fieldClass}
                      value={member.role}
                      onChange={(event) => {
                        const members = [...state.members];
                        const current = members[index];
                        if (!current) return;
                        members[index] = { ...current, role: event.target.value };
                        update({ members });
                      }}
                    />
                  </label>
                </div>
              ))}
            </fieldset>
            <fieldset className="space-y-4 rounded-2xl border border-white/10 p-4">
              <legend className="px-2 font-heading text-xl">Zdjęcia</legend>
              <label className="block text-sm text-muted">
                Nagłówek
                <input
                  className={fieldClass}
                  value={state.galleryHeading}
                  onChange={(event) => update({ galleryHeading: event.target.value })}
                />
              </label>
              <label className="block text-sm text-muted">
                Zdanie pod nagłówkiem
                <input
                  className={fieldClass}
                  value={state.galleryNote}
                  onChange={(event) => update({ galleryNote: event.target.value })}
                />
              </label>
              {baseline.gallery.slots.map((slot) => (
                <label key={slot.id} className="block text-sm text-muted">
                  Podpis, {slot.alt}
                  <input
                    className={fieldClass}
                    value={state.captions[slot.id] ?? slot.caption}
                    onChange={(event) =>
                      update({ captions: { ...state.captions, [slot.id]: event.target.value } })
                    }
                  />
                </label>
              ))}
            </fieldset>
          </>
        ) : null}

        {panel === "kolejnosc" ? (
          <>
            <OrderList
              title="Sekcje strony"
              hint="Strzałki zmieniają kolejność bloków na stronie."
              items={state.sectionOrder}
              labelFor={(id) => SECTION_LABELS[id as SectionId] ?? id}
              onChange={(sectionOrder) => update({ sectionOrder: sectionOrder as SectionId[] })}
            />
            <OrderList
              title="Zdjęcia"
              hint="Kolejność kadrów w galerii i na telefonie."
              items={state.galleryOrder}
              labelFor={(id) => galleryLabels[id] ?? id}
              onChange={(galleryOrder) => update({ galleryOrder })}
            />
            <OrderList
              title="Skład"
              hint="Kolejność muzyków."
              items={state.teamOrder}
              labelFor={(id) => teamLabels[id] ?? id}
              onChange={(teamOrder) => update({ teamOrder })}
            />
          </>
        ) : null}

        {panel === "kontakt" ? (
          <fieldset className="space-y-4 rounded-2xl border border-white/10 p-4">
            <legend className="px-2 font-heading text-xl">Kontakt i social media</legend>
            <label className="block text-sm text-muted">
              Nagłówek
              <input
                className={fieldClass}
                value={state.contact.heading}
                onChange={(event) => update({ contact: { ...state.contact, heading: event.target.value } })}
              />
            </label>
            <label className="block text-sm text-muted">
              Miasto w stopce
              <input
                className={fieldClass}
                value={state.contact.city}
                onChange={(event) => update({ contact: { ...state.contact, city: event.target.value } })}
              />
            </label>
            <label className="block text-sm text-muted">
              Wstęp
              <input
                className={fieldClass}
                value={state.contact.intro}
                onChange={(event) => update({ contact: { ...state.contact, intro: event.target.value } })}
              />
            </label>
            <label className="block text-sm text-muted">
              E-mail
              <input
                className={fieldClass}
                value={state.contact.email}
                onChange={(event) => update({ contact: { ...state.contact, email: event.target.value } })}
              />
            </label>
            <label className="block text-sm text-muted">
              Tekst, gdy profilu jeszcze nie ma
              <input
                className={fieldClass}
                value={state.contact.instagramNote}
                onChange={(event) => update({ contact: { ...state.contact, instagramNote: event.target.value } })}
              />
            </label>
            {state.contact.socials.map((item) => (
              <label key={item.id} className="block text-sm text-muted">
                Adres {socialLabels[item.id] ?? item.id}
                <input
                  className={fieldClass}
                  placeholder="https://"
                  value={item.href}
                  onChange={(event) => {
                    const socials = state.contact.socials.map((entry) =>
                      entry.id === item.id ? { ...entry, href: event.target.value } : entry,
                    );
                    update({ contact: { ...state.contact, socials } });
                  }}
                />
              </label>
            ))}
            {state.contact.people.map((person, index) => (
              <label key={person.id} className="block text-sm text-muted">
                Telefon, {person.name}
                <input
                  className={fieldClass}
                  value={person.phoneDisplay}
                  onChange={(event) => {
                    const people = [...state.contact.people];
                    const current = people[index];
                    if (!current) return;
                    people[index] = { ...current, phoneDisplay: event.target.value };
                    update({ contact: { ...state.contact, people } });
                  }}
                />
              </label>
            ))}
          </fieldset>
        ) : null}
      </form>

      {panel === "stopka" ? (
        <section className="mt-6 space-y-6">
          <div>
            <h2 className="font-heading text-xl">Stopka mailowa do Gmaila</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Kompaktowy kafelek HTML pod podpis w Gmailu (
              <span className="text-foreground">ordononet@gmail.com</span>
              ). Dane kontaktowe biorą się z zakładki Kontakt.
            </p>
          </div>

          <div className="flex gap-2" role="group" aria-label="Język stopki">
            {(
              [
                { id: "pl" as const, label: "PL" },
                { id: "en" as const, label: "EN" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={signatureLocale === item.id}
                className={`inline-flex min-h-11 min-w-14 items-center justify-center rounded-full px-4 text-sm ${
                  signatureLocale === item.id
                    ? "bg-white text-[#07090f]"
                    : "border border-white/15 text-foreground"
                }`}
                onClick={() => {
                  setSignatureLocale(item.id);
                  setSignatureCopied(false);
                }}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-white/10 bg-white p-5 sm:p-6">
            <p className="mb-4 font-sans text-sm text-[#475569]">Pozdrawiam,</p>
            {/* Laptop: photo | text. Phone: photo on top (no horizontal scroll). */}
            <div
              className="hidden overflow-x-hidden text-[#141820] sm:block"
              dangerouslySetInnerHTML={{ __html: signaturePreviewSplitHtml }}
            />
            <div
              className="overflow-x-hidden text-[#141820] sm:hidden"
              dangerouslySetInnerHTML={{ __html: signaturePreviewStackHtml }}
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-accent px-5 text-sm font-medium text-white"
              onClick={async () => {
                try {
                  // Gmail signature is set on a computer — always copy the laptop (split) layout.
                  const html = buildEmailSignatureHtml({
                    locale: signatureLocale,
                    contact: signatureContact,
                    imageSrc: EMAIL_SIGNATURE_IMAGE_PRODUCTION,
                    layout: "split",
                  });
                  const plain = buildEmailSignaturePlainText({
                    locale: signatureLocale,
                    contact: signatureContact,
                  });
                  await copyEmailSignatureToClipboard(html, plain);
                  setSignatureCopied(true);
                  setMessage("");
                } catch {
                  setSignatureCopied(false);
                  setMessage("Nie udało się skopiować. Spróbuj ponownie lub użyj innej przeglądarki.");
                }
              }}
            >
              Kopiuj kafelek do Gmaila
            </button>
            {signatureCopied ? (
              <p className="text-sm text-foreground" role="status">
                Skopiowano kafelek HTML. Wklej Ctrl+V tylko w polu podpisu Gmaila (w czacie / Notatniku
                zobaczysz sam tekst — to normalne).
              </p>
            ) : null}
          </div>

          <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted">
            <li>
              Na komputerze otwórz Gmail → Ustawienia (koło zębate) → Zobacz wszystkie ustawienia → zakładka
              „Ogólne” → sekcja „Podpis”.
            </li>
            <li>
              Utwórz podpis (np. OrdoNonet PL albo OrdoNonet EN), kliknij w pole podpisu i wklej{" "}
              <kbd className="rounded border border-white/20 px-1.5 py-0.5 text-foreground">Ctrl</kbd>+
              <kbd className="rounded border border-white/20 px-1.5 py-0.5 text-foreground">V</kbd>.
            </li>
            <li>
              Na dole strony kliknij „Zapisz zmiany”. Powtórz dla drugiego języka, jeśli potrzebujesz obu
              wersji.
            </li>
          </ol>
        </section>
      ) : null}

      {panel === "haslo" ? (
        <form onSubmit={changePassword} className="mt-6 max-w-md space-y-4 rounded-2xl border border-white/10 p-4">
          <h2 className="font-heading text-xl">Hasło tego urządzenia</h2>
          <p className="text-sm leading-relaxed text-muted">
            Gdy ktoś zapomni hasła na ekranie logowania, kod przyjdzie na Gmail właściciela strony.
          </p>
          <label className="block text-sm text-muted">
            Obecne hasło
            <input
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              className={fieldClass}
            />
          </label>
          <label className="block text-sm text-muted">
            Nowe hasło
            <input
              type="password"
              autoComplete="new-password"
              value={changedPassword}
              onChange={(event) => setChangedPassword(event.target.value)}
              className={fieldClass}
            />
          </label>
          <button
            type="submit"
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-accent px-5 text-sm font-medium text-white"
          >
            Zmień hasło
          </button>
        </form>
      ) : null}

      <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 sm:flex-row">
        <button
          type="button"
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/15 px-5 text-sm"
          onClick={() => {
            clearEditor();
            const fresh = editorFromContent(baseline);
            setState(fresh);
            setSavedJson(JSON.stringify(fresh));
            setMessage("Przywrócono oryginalną treść ze strony (zapisane).");
          }}
        >
          Przywróć oryginał
        </button>
        <button
          type="button"
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/15 px-5 text-sm"
          onClick={download}
        >
          Pobierz kopię treści
        </button>
      </div>
      <p className="mt-4 text-sm text-muted">
        {installed
          ? "Aplikacja jest zainstalowana na tym urządzeniu."
          : install
            ? "Możesz dodać ten panel do ekranu głównego."
            : "Na Androidzie w Chrome: menu i „Dodaj do ekranu głównego”."}
      </p>
      {install && !installed ? (
        <button
          type="button"
          className="mt-3 inline-flex min-h-11 items-center justify-center rounded-full bg-accent px-5 text-sm font-medium text-white"
          onClick={() => install.prompt()}
        >
          Zainstaluj aplikację
        </button>
      ) : null}
    </main>
  );
}
