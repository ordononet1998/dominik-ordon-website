"use client";

import { useEffect, useState, type FormEvent } from "react";

import {
  checkAdminPass,
  clearAdminPass,
  clearEditor,
  editorFromContent,
  loadEditor,
  hasAdminPass,
  isAdminSession,
  moveItem,
  openAdminSession,
  saveEditor,
  SECTION_IDS,
  SECTION_LABELS,
  setAdminPass,
  type EditorState,
  type SectionId,
} from "@/lib/editor";
import type { SiteContent } from "@/types/content";

type InstallPrompt = Event & { prompt: () => Promise<void> };

const fieldClass =
  "mt-2 w-full rounded-xl border border-white/10 bg-[#07090f] px-3 py-3 text-sm text-foreground outline-none focus-visible:border-accent";

function OrderList({
  title,
  items,
  labelFor,
  onChange,
}: {
  title: string;
  items: string[];
  labelFor: (id: string) => string;
  onChange: (next: string[]) => void;
}) {
  return (
    <fieldset className="rounded-2xl border border-white/10 p-4">
      <legend className="px-2 font-heading text-xl">{title}</legend>
      <ol className="mt-3 divide-y divide-white/10">
        {items.map((id, index) => (
          <li key={id} className="flex items-center justify-between gap-3 py-2">
            <span>{labelFor(id)}</span>
            <span className="flex gap-2">
              <button
                type="button"
                className="inline-flex min-h-11 items-center rounded-full border border-white/15 px-3 text-sm"
                onClick={() => onChange(moveItem(items, index, -1))}
              >
                Wyżej
              </button>
              <button
                type="button"
                className="inline-flex min-h-11 items-center rounded-full border border-white/15 px-3 text-sm"
                onClick={() => onChange(moveItem(items, index, 1))}
              >
                Niżej
              </button>
            </span>
          </li>
        ))}
      </ol>
    </fieldset>
  );
}

export function AdminStudio({ baseline }: { baseline: SiteContent }) {
  const [ready, setReady] = useState(false);
  const [locked, setLocked] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [state, setState] = useState<EditorState>(() => editorFromContent(baseline));
  const [install, setInstall] = useState<InstallPrompt | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    setNeedsSetup(!hasAdminPass());
    setLocked(!isAdminSession());
    setReady(true);
    setInstalled(window.matchMedia("(display-mode: standalone)").matches);
    setState(loadEditor(baseline));
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setInstall(event as InstallPrompt);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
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
    if (needsSetup) {
      await setAdminPass(password.trim());
      openAdminSession();
      setNeedsSetup(false);
      setLocked(false);
      setMessage("");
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

  function publish() {
    saveEditor(state);
    setMessage("Zapisane na tym urządzeniu. Strona odświeży te treści.");
  }

  function download() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ojo-tresc.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  if (!ready) return null;

  if (locked) {
    return (
      <main className="mx-auto flex min-h-svh w-full max-w-md flex-col justify-center px-5">
        <p className="text-xs tracking-[0.28em] text-muted uppercase">Old Jazz Orchestra</p>
        <h1 className="mt-3 font-heading text-4xl">{needsSetup ? "Ustaw hasło edycji" : "Edycja treści"}</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          {needsSetup
            ? "To hasło zostaje tylko na tym telefonie albo komputerze. Otwiera panel, w którym zmienisz teksty i kolejność kafelków."
            : "Wpisz hasło ustawione na tym urządzeniu."}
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
            autoComplete={needsSetup ? "new-password" : "current-password"}
          />
          <button
            type="submit"
            className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-accent text-sm font-medium text-white"
          >
            {needsSetup ? "Zapisz hasło i wejdź" : "Wejdź"}
          </button>
        </form>
        {message ? <p className="mt-4 text-sm text-muted">{message}</p> : null}
        {!needsSetup ? (
          <button
            type="button"
            className="mt-6 text-left text-sm text-muted underline decoration-white/20 underline-offset-4"
            onClick={() => {
              clearAdminPass();
              setNeedsSetup(true);
              setMessage("Hasło skasowane. Ustaw nowe.");
            }}
          >
            Zapomniałem hasła
          </button>
        ) : null}
      </main>
    );
  }

  const galleryLabels = Object.fromEntries(baseline.gallery.slots.map((slot) => [slot.id, state.captions[slot.id] || slot.caption]));
  const teamLabels = Object.fromEntries(state.members.map((member) => [member.id, member.name]));

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-8 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.28em] text-muted uppercase">Aplikacja edycji</p>
          <h1 className="mt-2 font-heading text-4xl">Treść i kafelki</h1>
        </div>
        <a href="/" className="inline-flex min-h-11 items-center text-sm underline decoration-white/20 underline-offset-4">
          Zobacz stronę
        </a>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        {install && !installed ? (
          <button
            type="button"
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-accent px-5 text-sm font-medium text-white"
            onClick={() => install.prompt()}
          >
            Zainstaluj aplikację
          </button>
        ) : (
          <p className="text-sm text-muted">
            {installed
              ? "Aplikacja jest zainstalowana na tym urządzeniu."
              : "Na Androidzie w Chrome wybierz menu i „Dodaj do ekranu głównego”, żeby mieć ten panel pod ręką."}
          </p>
        )}
        <button
          type="button"
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/15 px-5 text-sm"
          onClick={download}
        >
          Pobierz plik treści
        </button>
      </div>

      <form
        className="mt-10 space-y-8"
        onSubmit={(event) => {
          event.preventDefault();
          publish();
        }}
      >
        <OrderList
          title="Kolejność sekcji"
          items={state.sectionOrder}
          labelFor={(id) => SECTION_LABELS[id as SectionId] ?? id}
          onChange={(sectionOrder) => update({ sectionOrder: sectionOrder as SectionId[] })}
        />
        <OrderList
          title="Kolejność zdjęć"
          items={state.galleryOrder}
          labelFor={(id) => galleryLabels[id] ?? id}
          onChange={(galleryOrder) => update({ galleryOrder })}
        />
        <OrderList
          title="Kolejność składu"
          items={state.teamOrder}
          labelFor={(id) => teamLabels[id] ?? id}
          onChange={(teamOrder) => update({ teamOrder })}
        />

        <fieldset className="space-y-4 rounded-2xl border border-white/10 p-4">
          <legend className="px-2 font-heading text-xl">Otwarcie</legend>
          <label className="block text-sm text-muted">
            Nadtytuł
            <input className={fieldClass} value={state.hero.eyebrow} onChange={(event) => update({ hero: { ...state.hero, eyebrow: event.target.value } })} />
          </label>
          <label className="block text-sm text-muted">
            Nazwa
            <input className={fieldClass} value={state.hero.title} onChange={(event) => update({ hero: { ...state.hero, title: event.target.value } })} />
          </label>
          <label className="block text-sm text-muted">
            Hasło
            <input className={fieldClass} value={state.hero.tagline} onChange={(event) => update({ hero: { ...state.hero, tagline: event.target.value } })} />
          </label>
          <label className="block text-sm text-muted">
            Zdanie pod hasłem
            <textarea className={fieldClass} rows={3} value={state.hero.lead} onChange={(event) => update({ hero: { ...state.hero, lead: event.target.value } })} />
          </label>
        </fieldset>

        <fieldset className="space-y-4 rounded-2xl border border-white/10 p-4">
          <legend className="px-2 font-heading text-xl">Myśl i program</legend>
          <label className="block text-sm text-muted">
            Nagłówek
            <input className={fieldClass} value={state.vision.heading} onChange={(event) => update({ vision: { ...state.vision, heading: event.target.value } })} />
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
            Standardy, jeden w wierszu
            <textarea
              className={fieldClass}
              rows={6}
              value={state.vision.repertoire.join("\n")}
              onChange={(event) =>
                update({
                  vision: {
                    ...state.vision,
                    repertoire: event.target.value.split("\n").map((line) => line.trim()).filter(Boolean),
                  },
                })
              }
            />
          </label>
        </fieldset>

        <fieldset className="space-y-4 rounded-2xl border border-white/10 p-4">
          <legend className="px-2 font-heading text-xl">Skład</legend>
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
          <legend className="px-2 font-heading text-xl">Kontakt</legend>
          <label className="block text-sm text-muted">
            Wstęp
            <input className={fieldClass} value={state.contact.intro} onChange={(event) => update({ contact: { ...state.contact, intro: event.target.value } })} />
          </label>
          <label className="block text-sm text-muted">
            E-mail
            <input className={fieldClass} value={state.contact.email} onChange={(event) => update({ contact: { ...state.contact, email: event.target.value } })} />
          </label>
          <label className="block text-sm text-muted">
            Instagram
            <input className={fieldClass} value={state.contact.instagramNote} onChange={(event) => update({ contact: { ...state.contact, instagramNote: event.target.value } })} />
          </label>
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

        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="submit" className="inline-flex min-h-11 items-center justify-center rounded-full bg-accent px-6 text-sm font-medium text-white">
            Zapisz na tym urządzeniu
          </button>
          <button
            type="button"
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/15 px-6 text-sm"
            onClick={() => {
              clearEditor();
              setState(editorFromContent(baseline));
              setMessage("Przywrócono treść z biuletynu.");
            }}
          >
            Przywróć oryginał
          </button>
        </div>
        {message ? <p className="text-sm text-muted">{message}</p> : null}
      </form>
      <p className="mt-8 text-xs text-muted">Sekcje w bazie: {SECTION_IDS.join(", ")}</p>
    </main>
  );
}
