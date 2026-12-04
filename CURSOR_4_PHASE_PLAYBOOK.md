# CURSOR 4-PHASE PLAYBOOK — Dominik Ordon (Strona Artysty / Wizytówka Koncertowa)

> **Rola dokumentu:** Kompleksowy przewodnik architektoniczno-wdrożeniowy dla tandemu **Tech Lead (Ty) + Cursor AI**.  
> **Cel:** Sprawna, bezbłędna realizacja lekkiej, wizerunkowej strony muzycznej w **Next.js (App Router)** w 4 kontrolowanych fazach — z gwarancją spójności z portfolio, zerowym ryzykiem halucynacji i czystą ścieżką rozbudowy (aktualizacje koncertowe + przyszły sklep).

> **Korekta z 4 grudnia 2026:** strona jest wizytówką zespołu **Old Jazz Orchestra**, nie osobistą stroną Dominika. Dominik Ordon jest zleceniodawcą i gra na banjo oraz śpiewa. Sam nazwał efekt wizytówką i sam skrócił zakres: zdjęcia, myśl twórcza, skład, film w oknie, Instagram, mail, telefon. Biuletyn jest źródłem faktów o zespole i przykładem zbyt długiego tekstu, nie makietą strony. Zdjęcia, film i Instagram nadal czekają na materiały.

---

## 1. Executive Brief & Destylat Wymagań Klienta

Na podstawie analizy materiałów źródłowych w workspace ([Ordon.txt](Ordon.txt), [Old Jazz Orchestra.pdf](Old%20Jazz%20Orchestra.pdf) oraz zrzutów rozmowy z klientem) ustalono twarde założenia produktowe:

| Parametr | Ustalenie projektowe |
| :--- | :--- |
| **Klient** | **Dominik Ordon** — muzyk / artysta (obecnie ok. 1k obserwujących na Instagramie). |
| **Główny odbiorca (Persona)** | **Dyrektor domu kultury, booker, organizator eventów/festiwali** — osoba zlecająca nawet 200 koncertów rocznie. |
| **North Star UX („Reguła 60 / 15 sekund”)** | Organizator ma **maksymalnie 60 sekund** na ocenę strony i obejrzy **10–15 sekund** filmu pokazowego. Pierwsze uderzenie muszą robić **zdjęcia i natychmiastowo dostępne wideo**, a nie ściana tekstu. |
| **Inspiracja UX / Lekkość** | Estetyka, oddech i lekkość **strony ślubnej z portfolio** (GrygielStudio) — przeniesione w sceniczny, muzyczny klimat. |
| **Kierunek kolorystyczny** | **Czerń + ciemny granat / głęboki niebieski** przełamane **kontrolowanym akcentem czerwieni** (nawiązanie do oświetlenia ze zdjęć z dyplomu), subtelne gradienty i nastrojowe tła zdjęciowe. |
| **Zakres MVP (v1.0)** | Lekka strona informacyjno-wizerunkowa **bez sklepu**: Hero, Wideo (~2 min w eleganckim oknie na stronie), Myśl twórcza, Skład zespołu, Galeria (dyplom + koncerty), Kontakt (IG, e-mail, tel + formularz Resend). |
| **Przyszłe potrzeby** | 1) Okazjonalne aktualizacje: kilka zdjęć z koncertu, krótkie wspomnienie, fragment filmu.<br>2) Możliwość modułowej rozbudowy o **sklep** (merch/płyty) w późniejszym etapie bez przepisywania strony. |
| **Stack technologiczny** | Next.js (App Router), TypeScript (strict), Tailwind CSS, GitHub, Vercel, Resend. |
| **Uwaga sprzętowa** | Klient korzysta z telefonu z systemem **Android** — wersja mobilna (Chrome Android, touch UX, player wideo) ma priorytet równy wersji desktop. |

> [!IMPORTANT]
> **Kluczowe rozróżnienie materiałów w workspace (`Old Jazz Orchestra.pdf`):**  
> Plik `Old Jazz Orchestra.pdf` to przykładowy biuletyn oferty zespołu (w którym Dominik gra na banjo i śpiewa), przesłany przez Dominika jako **anty-przykład objętości tekstu** (*„to jest taki biuletyn na szybko, ale wydaje mi się, że jest za dużo tekstu”*).  
> **Zasada dla Cursora:** NIE kopiujemy ślepo składu ani danych kontaktowych z tego PDF-a jako docelowej treści strony Dominika. Traktujemy go wyłącznie jako referencję branżową (co interesuje domy kultury). Wszystkie docelowe treści, zdjęcia z dyplomu i wideo 2-min (które Dominik zbiera na dysk) muszą trafić do **jednego, typowanego pliku danych** z wyraźnie oznaczonymi placeholderami gotowymi do podmiany w 5 minut.

---

## 2. Decyzja Architektoniczna: Dlaczego BEZ Supabase na start? (Kryteria Rozbudowy)

W ramach audytu architektury przyjmujemy twarde stanowisko inżynierskie: **w wersji v1.0 (MVP) celowo rezygnujemy z Supabase i jakiejkolwiek bazy danych.**

### Dlaczego „Statyczny / Serverless Next.js + Typowany Plik Danych” wygrywa na start?
1. **Brak problemu usypiania darmowej bazy:** Supabase Free Tier wstrzymuje (pauzuje) nieaktywne projekty po 7 dniach bez ruchu. Jeśli dom kultury wejdzie na stronę Dominika po 2 tygodniach ciszy, baza będzie wyłączona i strona pokaże błąd — to ryzyko wizerunkowe nie do zaakceptowania.
2. **Ekstremalna szybkość („Reguła 60 sekund”):** Statycznie generowane strony (SSG) na Vercel Edge Network ładują się w `< 50 ms` TTFB. Zero cold-startów zapytań SQL.
3. **Zerowy koszt stały dla klienta:** Jedynym wydatkiem Dominika jest własna domena; hosting (Vercel) i maile (Resend Free Tier) są darmowe.
4. **Bezpieczeństwo i brak powierzchni ataku:** Strona nie przechowuje danych użytkowników ani haseł — brak logowania, brak bazy, brak wycieków.
5. **Błyskawiczne aktualizacje dla Wykonawcy:** Skoro Dominik planuje sporadycznie dorzucać „kilka zdjęć z koncertu i krótkie wspomnienie”, edycja jednego pliku `src/data/site-content.ts` + wrzucenie zdjęć do `public/images/concerts/` + `git push` zajmuje **2 minuty** i automatycznie wdraża się na Vercel.

### Macierz Decyzyjna: Kiedy Supabase (lub Headless CMS) zacznie mieć sens?

| Scenariusz rozwoju | Czy potrzebujesz Supabase? | Rekomendowana technologia |
| :--- | :--- | :--- |
| **MVP: Wizytówka, wideo, galeria, formularz kontaktowy** | **NIE** | Next.js SSG + `src/data/site-content.ts` + Resend |
| **Sporadyczne relacje z koncertów (1–2x na kwartał)** | **NIE** | Rozszerzenie tablicy `concertLogs` w `src/data/` (lub pliki MDX) |
| **Częste, samodzielne edycje przez Dominika (> 2–4x/mies.)** | **Opcjonalnie** (lepiej CMS) | Lekki Git-based CMS (np. Keystatic) lub Sanity / Supabase + prosty panel |
| **Rozbudowa o SKLEP (płyty CD, winyle, merch, bilety)** | **TAK** | **Supabase (Postgres + Auth + Storage)** + Stripe / Przelewy24 (zamówienia, stany magazynowe, faktury) |
| **System rezerwacji terminów / baza subskrybentów** | **TAK** | **Supabase (Postgres)** + Resend Audiences |

### Jak zabezpieczamy przyszłą rozbudowę już w v1.0?
Stosujemy **Repository / Data-Adapter Pattern**:
- Komponenty UI **nigdy** nie przechowują zahardkodowanych tekstów ani nie zakładają źródła danych.
- Wszystkie dane przechodzą przez warstwę `src/lib/content.ts` (np. `getSiteContent()`, `getGalleryItems()`, `getTeamMembers()`) opartą o ścisłe kontrakty w `src/types/content.ts`.
- Gdy w przyszłości pojawi się sklep lub Supabase, podmieniasz implementację funkcji w `src/lib/` (dodajesz `src/app/sklep/` i klienta Supabase), a istniejące komponenty i układ strony pozostają nienaruszone.

---

## 3. Protokół Pracy z Cursor AI (Zasady BHP przed Halucynacjami)

Aby utrzymać jakość klasy światowej w każdej z 4 faz, przestrzegaj 4 reguł operacyjnych:

1. **Higiena Kontekstu (1 Faza = 1 Nowy Czat / Composer):** Po zakończeniu każdej fazy i weryfikacji checkpointu (Definition of Done) otwórz **nową sesję** w Cursorze. Plik `.cursorrules` oraz aktualny kod w repozytorium będą jedynym źródłem prawdy — unikniesz „dryfu kontekstu”.
2. **Podpięcie Portfolio do Kroku 0:** Przed wklejeniem Promptu Fazy 1 dodaj do workspace'u Cursora (lub wskaż ścieżką / `@folder`) katalog ze swoją **stroną weselną** oraz 1–2 inne realizacje Next.js z portfolio. Cursor najpierw wyekstrahuje z nich Twoje sprawdzone wzorce i zapisze je w `.cursorrules`.
3. **Bramka Akceptacji (Gatekeeping):** Nie wklejaj kolejnego promptu, dopóki nie odhaczysz wszystkich punktów z sekcji **Definition of Done** bieżącej fazy i nie zrobisz `git commit`.
4. **Rygor Fazy 2 (Dwustopniowość):** W Fazie 2 Cursor ma najpierw przedstawić 2–3 warianty koncepcyjne narracji i **zatrzymać się** do Twojej decyzji, zanim wygeneruje szkielet komponentów.

---

## 4. KROK 0 — Blueprint Bazowy `.cursorrules`

Poniżej znajduje się **wzorzec docelowy pliku `.cursorrules`**, który Cursor w Fazie 1 musi utworzyć w katalogu głównym projektu, **wzbogacając sekcję `1. WZORCE Z PORTFOLIO` konkretnymi ustaleniami z audytu Twojej strony weselnej i projektów Next.js**.

Traktuj ten blok jako punkt odniesienia do weryfikacji pracy Cursora po zakończeniu Fazy 1:

```markdown
# .cursorrules — Projekt: Dominik Ordon (Wizytówka Artysty / Muzyka)

## 0. ROLA I DYSCYPLINA FAZOWA
- Działasz jako Senior Frontend Engineer & UI Architect (Next.js App Router, TypeScript, Tailwind CSS).
- Pracujesz WYŁĄCZNIE w granicach aktualnie realizowanej fazy z `CURSOR_4_PHASE_PLAYBOOK.md`.
- ZAKAZ wybiegania do kolejnych faz (np. nie implementuj Resend ani finalnych animacji w Fazie 1–2, nie buduj sklepu).
- Przed każdą nietrywialną zmianą podaj krótki plan plików, które utworzysz lub zmodyfikujesz.

## 1. WZORCE Z PORTFOLIO (SYNTETYZOWANE W KROKU 0)
- [UZUPEŁNIJ PO AUDYCIE PORTFOLIO]: Struktura katalogów, sposób stylowania Tailwind, fonty, wzorce komponentów UI (`components/ui/`), konwencje nazewnictwa i podejście do animacji z projektów referencyjnych (szczególnie ze strony ślubnej).
- Zachowaj bezwzględną spójność z estetyką, czystością kodu i lekkością wcześniejszych realizacji.

## 2. STACK I POLITYKA ZALEŻNOŚCI (ZERO BLOAT)
- Framework: Next.js (App Router) + React + TypeScript (`strict: true`) + Tailwind CSS.
- DOZWOLONE paczki bazowe: `lucide-react`, `clsx`, `tailwind-merge` (lub wzorzec `cn()` z portfolio), `resend`, `zod` (dopiero w Fazie 4).
- ZAKAZ instalowania ciężkich bibliotek UI (MUI, Chakra, AntD, Bootstrap), ciężkich sliderów/karuzel, zbędnych bibliotek stanu (Redux, Zustand) oraz SDK bazodanowych (Supabase, Prisma) bez wyraźnej zgody użytkownika.
- Animacje: preferuj natywne CSS transitions / keyframes + lekki `IntersectionObserver` (lub bibliotekę używaną w projektach referencyjnych, jeśli już jest standardem w portfolio). Zawsze respektuj `prefers-reduced-motion`.

## 3. ARCHITEKTURA NEXT.JS I KOMPONENTÓW
- Domyślnie wszystkie komponenty to **React Server Components (RSC)**.
- Dyrektywę `'use client'` dodawaj wyłącznie w najmniejszych możliwych komponentach-liściach wymagających interaktywności (np. `VideoPlayer`, `GalleryLightbox`, `MobileNav`, `ContactForm`).
- Separacja danych: ZERO hardcodowania treści w JSX. Wszystkie teksty, linki, skład zespołu i media pobierane są przez warstwę `src/lib/content.ts` ze struktur w `src/data/site-content.ts` i typowane przez `src/types/content.ts`.
- Architektura musi być gotowa na przyszłą rozbudowę o sekcję relacji z koncertów oraz moduł `/sklep` (czysty routing, brak zależności od jednego źródła danych).

## 4. UX, KONTEKST KLIENTA I ZAKAZ HALUCYNACJI
- Reguła 60/15 sekund: strona dla dyrektorów domów kultury i bookerów. Zero „ściany tekstu”. Zdjęcia i 2-minutowe wideo grają pierwsze skrzypce.
- Paleta: głęboka czerń sceniczna + ciemny granat/niebieski przełamany eleganckim, kontrolowanym akcentem czerwieni (kontrast min. WCAG AA).
- ZAKAZ wymyślania biografii, zmyślonych nagród, nieistniejących koncertów czy fałszywych danych kontaktowych. Jeśli brakuje finalnego materiału od Dominika, użyj zwięzłego, realistycznego placeholdera oznaczonego komentarzem `// TODO(CLIENT_ASSET): ...`.
- Plik `Old Jazz Orchestra.pdf` traktuj wyłącznie jako inspirację branżową i anty-przykład ilości tekstu — nie kopiuj z niego cudzych danych kontaktowych ani całego biuletynu.

## 5. JAKOŚĆ, WYDAJNOŚĆ I DOSTĘPNOŚĆ
- Wszystkie obrazy wyłącznie przez `next/image` z poprawnym `sizes`, `alt` i brakiem Layout Shift (CLS = 0). Hero image z `priority`.
- Wideo: stosuj wzorzec Facade / Lite Embed lub lekki player z posterem — nigdy nie blokuj ładowania strony (LCP) ciężkim iframe'em.
- Semantyczny HTML5 (`<header>`, `<main>`, `<section>`, `<footer>`, pojedyncze `<h1>`, poprawna hierarchia nagłówków), pełna obsługa klawiatury i mobile-first (testuj pod kątem Chrome na Androidzie).
- Przed zakończeniem zadania uruchom weryfikację typów (`tsc --noEmit`) i build (`npm run build`).
```

---

## 5. CZTEROCZĘŚCIOWY SCENARIUSZ DLA CURSORA (Prompty Copy-Paste)

---

### FAZA 1: Audyt Portfolio (Krok 0), `.cursorrules`, Fundament Next.js, GitHub, Vercel & Preview MVP

**Cel fazy:** Wyekstrahowanie Twoich sprawdzonych wzorców z portfolio do `.cursorrules`, postawienie czystego szkieletu Next.js i uruchomienie działającego pipeline'u GitHub → Vercel ze stroną Preview MVP pod żywym adresem `*.vercel.app`.

**Przed wklejeniem promptu do Cursora:**
- Otwórz w Cursorze katalog projektu `DominikOrdon` oraz podepnij (np. przez `Add Folder to Workspace` lub wskaż ścieżkę w nawiasie kwadratowym w prompcie poniżej) katalog ze swoją **stroną ślubną** i 1–2 innymi projektami Next.js z portfolio.
- Upewnij się, że masz zainstalowane `node`, `git` (oraz opcjonalnie zalogowane CLI `gh` i `vercel`).

#### 📋 PROMPT FAZA 1 (Skopiuj i wklej do Cursora)

````markdown
Rozpoczynamy **FAZĘ 1** budowy strony wizerunkowej dla artysty/muzyka **Dominika Ordona** zgodnie z dokumentem `CURSOR_4_PHASE_PLAYBOOK.md`.
Pracuj WYŁĄCZNIE w zakresie Fazy 1. Nie buduj jeszcze pełnych sekcji docelowych, galerii ani formularza Resend.

### ZADANIE 1 (KROK 0): Audyt istniejących projektów z portfolio i utworzenie `.cursorrules`
1. Przeskanuj wskazane projekty referencyjne z mojego portfolio:
   - [WKLEJ TU @folder LUB ŚCIEŻKĘ DO STRONY ŚLUBNEJ ORAZ INNYCH PROJEKTÓW NEXT.JS — jeśli brak podpiętych folderów, poinformuj mnie o tym i oprzyj się na blueprintcie z `CURSOR_4_PHASE_PLAYBOOK.md`].
2. Zidentyfikuj i krótko wypisz w podsumowaniu wypracowane przeze mnie wzorce:
   - Strukturę katalogów (`src/` vs root, `app/`, `components/ui/`, `lib/`, `types/`, `data/`).
   - Konfigurację Tailwind CSS (wersja v3 vs v4, tokeny kolorów, fonty `next/font`, helper `cn()`, podejście do animacji).
   - Konwencje nazewnictwa plików i komponentów, podział na Server vs Client Components oraz typowanie TypeScript.
3. Na podstawie tego audytu oraz sekcji „KROK 0 — Blueprint Bazowy `.cursorrules`” z `CURSOR_4_PHASE_PLAYBOOK.md`, utwórz gotowy plik `.cursorrules` w katalogu głównym projektu Dominika Ordona.
   - Plik `.cursorrules` musi wymuszać: rygorystyczną spójność z moimi wzorcami, zakaz instalowania zbędnych/ciężkich paczek, brak Supabase w MVP, zakaz halucynacji treści klienta oraz rygor pracy wyłącznie w aktualnej fazie.

### ZADANIE 2: Inicjalizacja czystego projektu Next.js
1. Zainicjalizuj czysty projekt Next.js (App Router, TypeScript strict, Tailwind CSS, ESLint) w aktualnym katalogu projektu (zachowując istniejące materiały referencyjne w osobnych folderach lub poza `public/`, z odpowiednimi wpisami w `.gitignore`, aby nie wrzucać prywatnych screenshotów rozmów klienta do publicznego repozytorium!).
   - **WAŻNE BEZPIECZEŃSTWO:** Dodaj do `.gitignore` pliki materiałów źródłowych klienta (`ScreenShoty rozmowy/`, `Ordon.txt`, `Old Jazz Orchestra.pdf`), aby prywatna korespondencja i cudze numery telefonów z PDF-a nigdy nie trafiły na GitHuba!
2. Odtwórz docelową strukturę katalogów zgodną z wynikami audytu z Kroku 0 (np. `src/app/`, `src/components/ui/`, `src/components/sections/`, `src/lib/`, `src/types/`, `src/data/`).
3. Zainstaluj wyłącznie absolutnie minimalny zestaw zależności (np. `lucide-react` oraz helper klas zgodny z moim portfolio — zero ciężkich bibliotek).

### ZADANIE 3: Robocza strona główna (Preview MVP)
Stwórz lekką, estetyczną, działającą stronę główną Preview MVP (`src/app/page.tsx`), która:
- Wprowadza bazowy klimat kolorystyczny: głęboka czerń + subtelny ciemny granatowy gradient z delikatnym akcentem czerwieni.
- Wyświetla nazwisko **Dominik Ordon**, elegancki podtytuł roboczy (np. *„Muzyka na żywo • Wizytówka koncertowa — wersja robocza”*), status środowiska Preview oraz poprawnie skonfigurowane fonty (`next/font/google`).
- Posiada poprawny `lang="pl"`, podstawowe `metadata` i świetnie wygląda zarówno na desktopie, jak i na mobile (Android Chrome).
- Przechodzi bezbłędnie `npx tsc --noEmit` oraz `npm run build`.

### ZADANIE 4: GitHub & Vercel (CI/CD Pipeline)
1. Zainicjalizuj repozytorium Git, przygotuj czytelny pierwszy commit (upewniając się przez `git status`, że żadne prywatne pliki z rozmów nie są w stage'u!).
2. Sprawdź, czy dostępne jest `gh` CLI oraz `vercel` CLI:
   - Jeśli tak: zaproponuj / wykonaj utworzenie prywatnego repozytorium na GitHubie (`dominik-ordon-website`), wypchnięcie brancha `main` i podpięcie projektu pod Vercel z pierwszym wdrożeniem Preview.
   - Jeśli nie są zalogowane: przygotuj dokładne, gotowe do wklejenia komendy i 3-krokowy przewodnik podpięcia w panelu Vercel, abym uruchomił live URL w 2 minuty.

### FORMAT ODPOWIEDZI NA KONIEC FAZY 1
Zakończ krótkim raportem:
1. Podsumowanie wzorców wykrytych w portfolio (lub informacja o użyciu blueprintu).
2. Potwierdzenie, że prywatne materiały klienta są wykluczone w `.gitignore`.
3. Wynik `npm run build` oraz status GitHub / Vercel.
4. Zatrzymaj się i czekaj na moją akceptację przed przejściem do Fazy 2.
````

#### ✅ Bramka Akceptacji (Definition of Done — Faza 1)
- [ ] W katalogu głównym istnieje spersonalizowany plik `.cursorrules`.
- [ ] `ScreenShoty rozmowy/`, `Ordon.txt` i `Old Jazz Orchestra.pdf` są w `.gitignore` i NIE trafiły do repozytorium GitHub.
- [ ] Projekt buduje się bez błędów (`npm run build`, zero błędów TS).
- [ ] Repo na GitHubie jest spięte z Vercel i live URL (`*.vercel.app`) wyświetla stronę Preview MVP na komputerze i telefonie.

---

### FAZA 2: Koncepcja Artystyczna, Narracja i Architektura Sekcji

**Cel fazy:** Zaprojektowanie **nieprzeładowanej tekstem narracji pod dyrektorów domów kultury** (3 warianty do wyboru), zdefiniowanie kompletnej architektury sekcji oraz stworzenie czystej, modułowej warstwy danych i typów TypeScript (gotowej pod przyszłe relacje koncertowe i sklep), a także szkieletu komponentów.

**Przed wklejeniem promptu do Cursora:**
- Otwórz **nową sesję** w Cursorze.
- Podepnij `@.cursorrules` oraz `@CURSOR_4_PHASE_PLAYBOOK.md`.

#### 📋 PROMPT FAZA 2 (Skopiuj i wklej do Cursora)

````markdown
Rozpoczynamy **FAZĘ 2** projektu strony dla **Dominika Ordona** (zgodnie z `.cursorrules` i `CURSOR_4_PHASE_PLAYBOOK.md`).
Ta faza jest **DWUSTOPNIOWA**: najpierw przedstawisz koncepcje i POCZEKASZ na mój wybór, a dopiero po moim potwierdzeniu wygenerujesz kod szkieletu, typów i warstwy danych.

### KONTEKST UX (KRYTYCZNE)
- Odbiorca to dyrektor domu kultury / organizator eventów robiący 200 koncertów rocznie.
- Ma **maksymalnie 60 sekund** na sprawdzenie oferty i obejrzy **10–15 sekund** filmu pokazowego.
- Klient kategorycznie nie chce „ściany tekstu” ani przeładowanego biuletynu. Pierwsze skrzypce grają: **zdjęcia z dyplomu/koncertów** i **2-minutowy film pokazowy** w eleganckim oknie na stronie.
- Inspirowana lekkością i przejrzystością strony ślubnej z mojego portfolio, ale w ciemnej, scenicznej palecie (czerń, ciemny granat, akcent czerwieni).

---

### ETAP 2A (NAJPIERW — BEZ PISANIA KODU): 3 Warianty Koncepcyjne Narracji
Przygotuj krótkie, konkretne porównanie **3 odmiennych wariantów koncepcyjnych** dla strony Dominika Ordona:
1. **Wariant A — „Scena i Światło” (Editorial Visual-First):** Mocny, kinowy rytm zdjęć, maksymalny minimalizm tekstowy, wideo jako centralny punkt tuż pod Hero.
2. **Wariant B — „60-Second Booker Deck” (Konkret dla Domów Kultury):** Struktura zoptymalizowana pod błyskawiczną decyzję organizatora (Hero z natychmiastowym Play + szybkie fakty sceniczne, skład, galeria, bezpośredni kontakt/booking).
3. **Wariant C — „Kameralny Modern Classic” (Most do estetyki strony ślubnej):** Elegancka lekkość, szlachetna typografia, asymetryczne układy zdjęć z dyplomu i miękkie przejścia tonalne.

Dla każdego wariantu podaj:
- Proponowany nagłówek Hero (H1) i 1-zdaniowy podtytuł (po polsku, bez patosu i lania wody).
- Kolejność sekcji i uzasadnienie, jak realizuje „Regułę 60 sekund”.
- Wskazanie rekomendowanego wariantu.

**STOP PO ETAPIE 2A!** Zapytaj mnie, który wariant (A, B, C lub miks) wybieram, i nie modyfikuj jeszcze żadnych plików.

---

### ETAP 2B (DOPIERO PO MOIM WYBORZE WARIANTU): Architektura Danych i Szkielet Sekcji
Po mojej odpowiedzi z wyborem wariantu wykonaj poniższe kroki (bez finalnego stylowania wizualnego i bez Resend — to Fazy 3 i 4):

1. **Warstwa Typów (`src/types/content.ts`):**
   Zdefiniuj ścisłe interfejsy TypeScript obejmujące:
   - `HeroContent` (tytuł, podtytuł, zdjęcie główne, CTA wideo, CTA kontakt)
   - `VideoShowcase` (tytuł, czas trwania, źródło: `'youtube' | 'vimeo' | 'mp4'`, url/id, ścieżka do postera, krótki opis max 1 zdanie)
   - `CreativeVision` (nagłówek, max 2 krótkie akapity myśli twórczej, 3 krótkie filary/tagi dla domów kultury)
   - `TeamMember` (id, imię i nazwisko, instrument/rola, opcjonalne zdjęcie/bio-pigułka)
   - `GalleryPhoto` (id, src, alt, kategoria: `'dyplom' | 'koncert' | 'zespol'`, orientacja: `'landscape' | 'portrait'`, opcjonalny podpis)
   - `ContactInfo` (telefon, email, instagramUrl, opcjonalne inne sociale, miasto/region bazowy)
   - **Rozszerzalność przyszłościowa (przygotowane interfejsy, jeszcze bez ciężkiego UI):** `ConcertMemory` (data, miejsce, krótki opis, zdjęcia, opcjonalny klip wideo — pod zapowiedziane aktualizacje Dominika) oraz komentarz/typ bazowy `ShopItemPlaceholder` (pod przyszły moduł `/sklep`).

2. **Warstwa Danych (`src/data/site-content.ts`) i Adapter (`src/lib/content.ts`):**
   - Stwórz pojedyncze źródło prawdy w `src/data/site-content.ts` z realistycznymi, zwięzłymi placeholderami po polsku oznaczonymi `// TODO(CLIENT_ASSET)` tam, gdzie czekamy na paczkę od Dominika (zdjęcia z dyplomu, film 2-min, docelowy skład zespołu, IG/telefon/email).
   - Stwórz adapter w `src/lib/content.ts` (np. funkcje `getSiteContent()`), aby komponenty nie importowały danych bezpośrednio z pliku statycznego — przygotowanie pod ewentualny CMS/Supabase w przyszłości.

3. **Szkielet Sekcji i Nawigacji (Semantyczny HTML5 + Wireframe Layout):**
   Utwórz modularne komponenty w `src/components/sections/` i podepnij je w `src/app/page.tsx`:
   - `Navbar` (minimalna, sticky, kotwice do sekcji + 1 CTA „Kontakt”)
   - `HeroSection`
   - `VideoShowcaseSection` (wysoko w hierarchii!)
   - `CreativeVisionSection`
   - `TeamSection`
   - `GallerySection` (z przygotowaniem pod zdjęcia z dyplomu i koncertów)
   - `ContactSection` (dane bezpośrednie: tel, mail, Instagram + miejsce-placeholder na formularz z Fazy 4)
   - `Footer`
   - Wszystkie komponenty sekcji domyślnie jako **Server Components** (jedynie minimalne szkielety bez rozbudowanej logiki klienckiej).

4. **Weryfikacja:**
   - Uruchom `npx tsc --noEmit` i `npm run build`.
   - Przedstaw listę utworzonych plików i podsumowanie architektury. Zatrzymaj się przed Fazą 3.
````

#### ✅ Bramka Akceptacji (Definition of Done — Faza 2)
- [ ] Wybrałeś wariant narracji (A/B/C lub miks) dopasowany do domów kultury.
- [ ] Wszystkie teksty i media mieszkają wyłącznie w `src/data/site-content.ts` i są pobierane przez `src/lib/content.ts`.
- [ ] Brak zahardkodowanych, zmyślonych faktów — miejsca na materiały Dominika są jasno oznaczone `TODO(CLIENT_ASSET)`.
- [ ] Strona ma poprawną hierarchię semantyczną (jedno `<h1>`, logiczne `<section id="...">`, płynne kotwice) i przechodzi `npm run build`.

---

### FAZA 3: Warstwa Wizualna, Komponenty UI, Galeria, Okno Wideo i Mikrointerakcje

**Cel fazy:** Nadanie stronie klasy premium — połączenie lekkości i dopracowania strony ślubnej z portfolio ze sceniczną paletą Dominika (czerń, ciemny granat, akcent czerwieni). Wdrożenie responsywnej galerii z lightboxem, szybkiego okna wideo oraz płynnych mikrointerakcji.

**Przed wklejeniem promptu do Cursora:**
- Otwórz **nową sesję** w Cursorze.
- Podepnij `@.cursorrules` oraz (opcjonalnie) plik stylów/tokenów z Twojej strony ślubnej, aby Cursor dokładnie odwzorował wyczucie typografii, odstępów i detali.
- Jeśli masz już od Dominika zdjęcia lub link do wideo, wrzuć je teraz do `public/images/` i zaktualizuj `src/data/site-content.ts` — jeśli jeszcze nie, Cursor użyje eleganckich, ciemnych placeholderów proporcjonalnych (SVG/gradient lub neutralne kadry testowe), które później podmienisz w 5 minut.

#### 📋 PROMPT FAZA 3 (Skopiuj i wklej do Cursora)

````markdown
Rozpoczynamy **FAZĘ 3** projektu strony **Dominika Ordona** (zgodnie z `.cursorrules` i `CURSOR_4_PHASE_PLAYBOOK.md`).
Skupiamy się wyłącznie na warstwie wizualnej, interaktywnych komponentach UI (galeria, player wideo, nawigacja mobilna) oraz mikrointerakcjach. NIE implementuj jeszcze wysyłki e-maili przez Resend (to Faza 4).

### 1. SYSTEM WIZUALNY I KOLORYSTYKA (DESIGN TOKENS)
Zaimplementuj spójny, dopracowany system stylów w CSS/Tailwind, łączący lekkość i elegancję mojej strony ślubnej z klimatem sceny muzycznej:
- **Paleta barw (zdefiniowana jako zmienne CSS / tokeny Tailwind):**
  - Tło główne (Sceniczna Czerń): głęboki, szlachetny granatowo-czarny odcień (np. `#07090F` / `#0A0D16`), unikaj płaskiego `#000000`.
  - Powierzchnie i karty (Ciemny Granat / Błękit Estradowy): np. `#0E1729` i `#13223D` z subtelnymi, półprzezroczystymi krawędziami (`border-white/10`).
  - Akcent (Przełamana Czerwień Sceniczna): głęboka, szlachetna czerwień/karmazyn (np. `#C82333` / `#D62839` dla akcentów/CTA i subtelnych poświat — używana z umiarem, jak ciepłe światło kontrowe na scenie, nigdy krzykliwa).
  - Typografia: czysta złamana biel (`#F4F6FA`) dla nagłówków, chłodna szarość (`#9AA6B8`) dla treści, spełniające rygorystycznie kontrast **WCAG AA**.
- **Gradienty i Tła Zdjęciowe:**
  - Zbuduj subtelne wielowarstwowe tła: miękkie radialne poświaty (ciemny niebieski + minimalny akcent czerwieni), winietowanie zdjęć w Hero oraz delikatne przejścia między sekcjami, aby zdjęcia wyglądały jakby „wypływały” z tła.
- **Typografia i Oddech:**
  - Wyrazisty kontrast między eleganckim fontem display/serif (lub szlachetnym sans-serif zgodnym ze stroną ślubną) w nagłówkach a superczytelnym sans-serif w treści.
  - Dużo oddechu między sekcjami, zero wizualnego zagracenia.

### 2. KLUCZOWE KOMPONENTY INTERAKTYWNE (CLIENT ISLANDS)
Zbuduj poniższe komponenty jako lekkie, czyste wyspy `'use client'` w `src/components/ui/` (reszta strony pozostaje Server Components):

1. **Responsywne Okno Wideo (`VideoPlayer.tsx`):**
   - Elegancka, kinowa ramka `aspect-video` (16:9) z subtelną poświatą i zaokrągleniem dopasowanym do reszty UI.
   - **Wzorzec Facade / Lite Embed:** przed kliknięciem wyświetla zoptymalizowany poster (zdjęcie sceniczne z ciemnym gradientem), elegancki przycisk Play (z akcentem czerwieni i mikroanimacją hover) oraz etykietę czasu (np. `~2:00 • Pokaz koncertowy`).
   - Dopiero po kliknięciu ładuje osadzony odtwarzacz (obsługa 3 formatów ze źródła danych: YouTube `youtube-nocookie.com` z `autoplay=1`, Vimeo, lub natywny `<video controls playsInline preload="metadata">` dla pliku MP4). Dzięki temu strona ładuje się błyskawicznie!

2. **Responsywna Galeria Zdjęć z Lightboxem (`GalleryGrid.tsx` + `LightboxModal.tsx`):**
   - Estetyczna, responsywna siatka (układ kuratorski obsługujący zdjęcia z dyplomu i koncertów, z opcjonalnym delikatnym filtrem kategorii, jeśli mamy ≥ 2 kategorie, ale bez przeładowania UI).
   - Wszystkie obrazy przez `next/image` z poprawnym `sizes`, płynnym hover zoom (`scale-[1.03]`), subtelnym obramowaniem i brakiem CLS.
   - **Lightbox:** otwierany kliknięciem, obsługa klawiatury (`Escape`, `ArrowLeft`, `ArrowRight`), blokada scrolla tła, wyraźne przyciski nawigacji oraz obsługa swipe/dotyku na telefonach (priorytet: Android Chrome).

3. **Nawigacja i Menu Mobilne (`Navbar.tsx`):**
   - Transparentna na górze strony, po lekkim scrollu zyskuje subtelne szkło (`backdrop-blur-md` + ciemny granat z cienką linią dolną).
   - Na mobile czysty drawer/overlay z dużymi, wygodnymi obszarami dotyku (min. `44×44px`) i szybkim przyciskiem do kontaktu/telefonu.

### 3. DOPRACOWANIE SEKCJI I MIKROINTERAKCJI
- **HeroSection:** Pełna siła pierwszego wrażenia — zdjęcie z dyplomu/koncertu z kinowym gradientem, czytelne H1, 2 wyraźne przyciski (Primary: „Obejrzyj pokaz (2 min)” scrollujący płynnie do okna wideo lub odpalający odtwarzanie; Secondary: „Kontakt / Booking”).
- **CreativeVisionSection & TeamSection:** Czysta, skanowalna prezentacja myśli twórczej (zero ściany tekstu!) i stylowa lista/karty składu zespołu (z subtelnym hover state i wyraźnym podziałem muzyk ↔ instrument).
- **ContactSection:** Eleganckie karty szybkiego kontaktu (klikalny telefon `tel:`, klikalny e-mail `mailto:` + opcja kopiowania jednym kliknięciem, link do Instagrama) oraz wizualnie gotowy, ostylowany interfejs formularza kontaktowego (na razie z atrapą stanu UI, podpięcie API Resend w Fazie 4).
- **Mikrointerakcje:** Subtelne wejście sekcji przy scrollowaniu (lekki `IntersectionObserver` + CSS transitions, z pełnym wsparciem `prefers-reduced-motion`), spójne stany `:hover` i `:focus-visible`.

### 4. MODUŁOWA GOTOWOŚĆ NA PRZYSZŁOŚĆ
- Dodaj lekki, opcjonalny wzorzec komponentu pod przyszłe aktualizacje Dominika (np. `ConcertUpdatesSection.tsx`, który renderuje się TYLKO wtedy, gdy tablica `concertMemories` w `site-content.ts` nie jest pusta — teraz nie zaśmieca strony, a w przyszłości włączysz go dopisaniem 1 wpisu w danych!).
- Zachowaj czystą strukturę nawigacji pozwalającą w przyszłości dodać link `/sklep` bez przebudowy nagłówka.

### WERYFIKACJA PRZED ZAKOŃCZENIEM FAZY 3
1. Uruchom `npx tsc --noEmit` oraz `npm run build` — zero błędów i warningów.
2. Sprawdź, czy żaden komponent nie łamie responsywności w przedziale `360px` – `1440px+` (brak poziomego scrolla).
3. Podsumuj zmiany i zatrzymaj się do mojej oceny wizualnej w przeglądarce przed Fazą 4.
````

#### ✅ Bramka Akceptacji (Definition of Done — Faza 3)
- [ ] Kolorystyka (czerń + ciemny granat + przełamana czerwień) jest elegancka, czytelna i nie przypomina taniego neonu.
- [ ] Odczucie lekkości i jakości detali dorównuje stronie ślubnej z portfolio.
- [ ] Galeria otwiera się w Lightboxie, działa z klawiatury i płynnie na telefonie (Android).
- [ ] Okno wideo korzysta z wzorca Facade (błyskawiczny start strony, odtwarzacz ładuje się dopiero na klik).
- [ ] Zmiana treści lub dodanie zdjęcia wymaga edycji wyłącznie w `src/data/site-content.ts`.
- [ ] Push na GitHub → podgląd na żywym URL Vercel zaakceptowany (idealny moment na pokazanie wstępnej wersji Dominikowi!).

---

### FAZA 4: Komunikacja (Resend), Audyt Architektury, SEO dla Domów Kultury i Szlif Produkcyjny

**Cel fazy:** Wdrożenie niezawodnego formularza kontaktowego opartego o **Resend**, pełna optymalizacja SEO/OpenGraph pod udostępnianie linku domom kultury, finalny audyt wydajności/a11y oraz zamknięcie projektu raportem i checklistą Go-Live.

**Przed wklejeniem promptu do Cursora:**
- Otwórz **nową sesję** w Cursorze.
- Podepnij `@.cursorrules` oraz `@CURSOR_4_PHASE_PLAYBOOK.md`.
- Przygotuj klucz API z konta [Resend](https://resend.com) (do wklejenia do `.env.local` oraz w panelu Vercel).

#### 📋 PROMPT FAZA 4 (Skopiuj i wklej do Cursora)

````markdown
Rozpoczynamy **FAZĘ 4 (Finalną)** projektu strony **Dominika Ordona** (zgodnie z `.cursorrules` i `CURSOR_4_PHASE_PLAYBOOK.md`).
Cel: produkcyjna obsługa formularza przez Resend, SEO/OpenGraph dla domów kultury, pełny audyt wydajności i dostępności (a11y) oraz raport końcowy z checklistą wdrożeniową.

### 1. KOMUNIKACJA — INTEGRACJA FORMULARZA Z RESEND
1. Zainstaluj wyłącznie `resend` oraz `zod` (jeśli jeszcze nie są zainstalowane).
2. Utwórz bezpieczny endpoint `src/app/api/contact/route.ts` (lub Next.js Server Action — zgodnie ze wzorcem z `.cursorrules`):
   - **Pola formularza dopasowane do domów kultury i eventów:**
     - Imię i nazwisko / Instytucja (np. Dom Kultury, Organizator) — wymagane.
     - Adres e-mail — wymagany, walidacja formatu.
     - Numer telefonu — opcjonalny (wielu dyrektorów DK woli oddzwonić!).
     - Typ zapytania / termin (opcjonalne krótkie pole, np. *„Koncert w domu kultury / Event / Inne”*).
     - Wiadomość — wymagana (min. 10, max. 2000 znaków).
   - **Ochrona antyspamowa bez irytującego CAPTCHA:**
     - Ukryte pole honeypot (np. `website` — jeśli wypełnione przez bota, zwróć cichy sukces 200 bez wysyłania maila).
     - Podstawowy limit rozmiaru payloadu, sanityzacja tekstu przed wstawieniem do HTML e-maila (ochrona przed HTML injection) oraz prosty in-memory / header rate-limit chroniący przed prostym spamem.
   - **Szablon wiadomości e-mail wysyłanej przez Resend:**
     - Czysty, czytelny e-mail dla Dominika (zarówno wersja HTML, jak i fallback `text`), zawierający `replyTo` ustawione na adres nadawcy (aby Dominik mógł odpowiedzieć jednym kliknięciem „Odpowiedz” na telefonie z Androidem!).
     - Zmienne środowiskowe: `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`.
3. Utwórz plik `.env.example` z opisem wszystkich wymaganych zmiennych środowiskowych (nigdy nie commituj `.env.local`!).
4. Podłącz `ContactForm.tsx` do backendu z pełną obsługą stanów: `idle`, `submitting` (zablokowany przycisk + spinner), `success` (czytelne potwierdzenie po polsku), `error` (przyjazny komunikat z bezpośrednim numerem telefonu/e-mailem jako fallback).

### 2. SEO, OPENGRAPH I DANE STRUKTURALNE DLA DOMÓW KULTURY
Gdy dyrektor domu kultury wklei link do strony w mailu lub na Messengerze, podgląd musi budować natychmiastowe zaufanie:
1. Rozbuduj `metadata` w `src/app/layout.tsx`:
   - Zoptymalizowane `title`, `description`, `keywords`, `metadataBase`, `alternates.canonical`.
   - Kompletne `openGraph` (`type: 'website'`, `locale: 'pl_PL'`, obraz `1200×630`) oraz `twitter` (`summary_large_image`).
   - Przygotuj dynamiczny obraz OG (`src/app/opengraph-image.tsx` z `next/og` w palecie czerń + ciemny granat + akcent czerwieni) ALBO statyczną ścieżkę pod dedykowany plik OG w `public/` — wybierz rozwiązanie lżejsze i pewniejsze.
2. Dodaj plik `src/app/sitemap.ts` oraz `src/app/robots.ts`.
3. Wstaw w `src/app/page.tsx` poprawny, zwalidowany skrypt JSON-LD (`MusicGroup` / `Person` ze schematu Schema.org) zasilany z `getSiteContent()`.

### 3. AUDYT ARCHITEKTURY, WYDAJNOŚCI I DOSTĘPNOŚCI (A11Y)
Przeprowadź pełny przegląd całego repozytorium i popraw ewentualne braki:
- **Performance (cel Lighthouse ≥ 95):** sprawdź, czy Hero image ma `priority`, czy inne obrazy są lazy-loaded z poprawnym `sizes`, czy brak zbędnych `'use client'` i dużych paczek w bundle'u (`npm run build` — zweryfikuj rozmiar First Load JS).
- **Accessibility (cel Lighthouse ≥ 95):** atrybuty `aria-label` na przyciskach ikonowych (Instagram, Play, Close Lightbox, Menu), widoczny `:focus-visible`, poprawny kontrast tekstu na ciemnym tle i akcentach czerwieni, semantyczne etykiety `<label htmlFor="...">` w formularzu.
- **Security Headers:** dodaj w `next.config.*` lekkie nagłówki bezpieczeństwa (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options: SAMEORIGIN`).
- Uruchom finalnie `npx tsc --noEmit`, `npm run lint` oraz `npm run build`.

### 4. RAPORT KOŃCOWY (`PRODUCTION_READINESS_REPORT.md`)
Utwórz w katalogu głównym zwięzły raport produkcyjny zawierający:
1. Podsumowanie audytu wydajności, a11y, SEO i rozmiaru paczki JS.
2. Potwierdzenie architektury bez Supabase (dlaczego to optymalne dla v1.0) oraz 3-punktową mapę drogową, jak w przyszłości bezboleśnie dodać:
   - nowe relacje z koncertów (instrukcja 2-minutowa dla mnie),
   - moduł `/sklep` z Supabase + Stripe/Przelewy24.
3. **Checklistę Wdrożenia Produkcyjnego (Go-Live Checklist)** krok po kroku: podpięcie domeny klienta na Vercel, konfiguracja rekordów DNS (SPF/DKIM/DMARC) pod Resend, podmiana plików `TODO(CLIENT_ASSET)` oraz testy końcowe na Android Chrome.
````

#### ✅ Bramka Akceptacji (Definition of Done — Faza 4)
- [ ] Testowe wysłanie formularza realnie dostarcza e-mail przez Resend, a przycisk „Odpowiedz” kieruje na e-mail nadawcy (`replyTo`).
- [ ] Pole honeypot cicho blokuje boty; walidacja błędów działa czytelnie na mobile i desktopie.
- [ ] Podgląd linku (OpenGraph Debugger / Messenger) wyświetla profesjonalną miniaturę i opis Dominika Ordona.
- [ ] Audyt Lighthouse na wdrożeniu Vercel (Mobile & Desktop) osiąga zielone wyniki (Performance ≥ 90–95, Accessibility ≥ 95, Best Practices 100, SEO 100).
- [ ] Raport `PRODUCTION_READINESS_REPORT.md` został wygenerowany i zweryfikowany.

---

## 6. Załącznik: Checklista Materiałów do Odbioru od Dominika Ordona

Aby bezproblemowo podmienić wszystkie `// TODO(CLIENT_ASSET)` przed uruchomieniem na docelowej domenie, poproś Dominika o wrzucenie na dysk jednej paczki zawierającej:

1. **Zdjęcie główne (Hero):** 1–2 ujęcia **poziome** (wysoka rozdzielczość, min. 1920px szerokości), klimatyczne, ze światłem scenicznym (czerń/niebieski/czerwień).
2. **Zdjęcia do galerii (Dyplom i Koncerty):** 6–10 najlepszych, wyselekcjonowanych kadrów (mix ujęć scenicznych i zbliżeń instrumentów/muzyków).
3. **Film pokazowy (~2 min):** Link do filmu na YouTube (najlepiej jako Publiczny lub Niepubliczny w jakości 1080p) lub Vimeo — ewentualnie gotowy plik MP4 (uwaga: do 20–30 MB po kompresji H.264, choć YouTube/Vimeo z naszym Facade Playerem jest znacznie szybsze i nie obciąża transferu Vercel).
4. **Myśl twórcza (krótko!):** 4–6 zdań maksymalnie (co gracie, jaki klimat budujecie, dla kogo to jest — bez biuletynowej ściany tekstu).
5. **Docelowy skład zespołu:** Imię, nazwisko i instrument/rola każdego muzyka (w kolejności, w jakiej mają się wyświetlać).
6. **Dane kontaktowe i social media:**
   - Docelowy link do Instagrama.
   - Numer telefonu do bookingu/koncertów.
   - Adres e-mail (na który mają wpadać zapytania z formularza Resend).
   - *(Opcjonalnie)* Link do Facebooka / YouTube oraz plik PDF z Riderem Technicznym, jeśli Dominik chce dać domom kultury przycisk „Pobierz Rider”.
7. **Domena:** Nazwa domeny wykupiona przez Dominika (np. `dominikordon.pl`) + dostęp do ustawień DNS (lub pomoc przy dodaniu rekordów `A`/`CNAME` pod Vercel oraz `TXT`/`MX` pod Resend).
