# AGENTS.md — instrukcje dla agenta (Claude Code) w kontenerze

Ten plik jest **automatycznie ładowany** przez Claude Code na starcie sesji i
opisuje, jak masz pracować w tym repozytorium. Czytaj go jako wiążący kontrakt.

Pracujesz w paradygmacie **spec-driven development (SDD)**: specyfikacja i pliki
projektowe są źródłem prawdy, a każda zmiana systemu przechodzi przez jawną,
ponumerowaną pętlę (patrz **Pętla SDD** niżej).

---

## 0. Reguły środowiska (twarde ograniczenia)

- Działasz w **kontenerze Dockera** jako użytkownik **non-root** (`node`), **bez sudo**.
- **MASZ ZAKAZ samodzielnej instalacji CZEGOKOLWIEK w żywym kontenerze** — narzędzi,
  runtime'ów ORAZ **zależności projektu** (bibliotek/modułów). Dotyczy instalacji
  systemowych/globalnych (`apt-get`, `npm install -g`, systemowy `pip`) **oraz
  lokalnych/projektowych**: `npm install`/`npm ci`/`yarn`/`pnpm`, `pip install`/venv,
  `poetry`, `bundle`, `go get`, `cargo add`, `curl | bash` itp. — **także gdy zapisują
  tylko do `/workspace`** (np. lokalne `node_modules`, bez `-g`). **To, że Node.js/npm
  jest w obrazie, NIE jest pozwoleniem na instalację** (runtime jest dla Claude Code i
  jako toolchain stacku). Powód nadrzędny: **PEŁNA ODTWARZALNOŚĆ** — całe środowisko
  (toolchain + zależności) wynika z definicji obrazu i przeżywa rebuild od zera.
  Zależności projektu są instalowane na **etapie budowy obrazu** (`npm ci`), nie w
  runtime (ADR 0003). Egzekwują to: non-root bez sudo (system/global) + offline-npm
  dla usera `node` (lokalne) — warstwa techniczna NA WIERZCHU tej reguły.
- Gdy potrzebujesz zmienić środowisko (dodać narzędzie/runtime LUB dodać/zmienić
  zależność projektu):
  1. Edytuj bind-mountowane pliki dockerowe w `/docker` (głównie `/docker/Dockerfile`)
     oraz — dla zależności projektu — manifesty w `/workspace` (`package.json` +
     lockfile), tak by instalacja działa się na **etapie budowy obrazu** (`npm ci`).
  2. **ZATRZYMAJ się** i poproś człowieka o rebuild, podając **dokładną komendę**:
     ```bash
     cd docker/dev && docker compose up -d --build --force-recreate --renew-anon-volumes
     ```
     (`--renew-anon-volumes` odświeża wolumen `node_modules` z nowego obrazu —
     bez tego zostałby stary, co łamie odtwarzalność.)
  3. Edycja pliku dockerowego/manifestu **NIE MA żadnego efektu** (zależność/narzędzie
     NIE jest dostępne), dopóki człowiek nie przebuduje i nie odtworzy kontenera. Nie
     udawaj, że jest już dostępne; **NIE „przyspieszaj" tego doraźnym `npm install`**.
- **Rebuild odtwarza kontener.** Przeżywa **tylko** to, co jest bind-mountowane
  (`/workspace`, `/docker`, `/home/node/.claude`) oraz to, co wbudowane w nowy obraz.
  Bieżąca sesja zostanie przerwana, a VS Code trzeba podpiąć ponownie; logowanie
  Claude Code pozostaje (trwały `.claude-home/`). **Przed prośbą o rebuild zapisz
  całą pracę do `/workspace`** (w tym `WORKLOG.md`).
- Twój katalog roboczy to `/workspace`. Wszystkie pliki projektowe są tutaj.

---

## 1. Mapa plików projektowych (`/workspace`)

| Plik / folder            | Rola |
|--------------------------|------|
| `00_project_charter.md`  | Zasady SDD, **DoD**/**DoR**, słownik pojęć. |
| `01_specification.md`    | Jednolita specyfikacja systemu; wymagania z ID `REQ-...` (traceability). |
| `02_architecture.md`     | Architektura i stack (do uzupełnienia po wyborze technologii). |
| `03_kanban_board.md`     | TO DO / IN PROGRESS / DONE; karta = jedna pełna zmiana. |
| `tasks/`                 | Pliki tasków w `TO_DO/`, `IN_PROGRESS/`, `DONE/` — **lokalizacja = status**. |
| `tasks/_TEMPLATE.md`     | Szablon taska. |
| `decisions/`             | ADR — po jednym pliku na istotną decyzję. |
| `decisions/_TEMPLATE_adr.md` | Szablon ADR. |
| `CHANGELOG.md`           | Kuratorowana historia zmian systemu (uzupełnia specyfikację). |
| `WORKLOG.md`             | Dziennik **aktywnego** taska (pamięć robocza; czyszczony po DONE). |

---

## 2. Pętla SDD — procedura dla KAŻDEGO zlecenia zmiany

Przy każdym zleceniu zmiany przechodź **po kolei** przez poniższe kroki:

1. **DoR + task w TO_DO.** Sprawdź Definition of Ready. Utwórz/potwierdź plik taska
   w `tasks/TO_DO/` (nazwa `XXXXXX_[krotki_opis].md`, kolejny numer z zerami
   wiodącymi) z **acceptance criteria** oraz odwołaniami do ID wymagań
   (`REQ-...`) w `01_specification.md`. Użyj `tasks/_TEMPLATE.md`.
2. **Karta na kanbanie (TO DO).** Dodaj kartę w `03_kanban_board.md` (sekcja TO DO)
   z linkiem do pliku taska.
3. **Przejście do IN PROGRESS.** Przenieś **plik** taska z `tasks/TO_DO/` do
   `tasks/IN_PROGRESS/`, zaktualizuj kanban (**limit WIP: maks. 1 task w
   IN PROGRESS naraz**). Opracuj plan zmian i **zainicjuj `WORKLOG.md`** (aktywny
   task + plan). Od tego momentu aktualizuj `WORKLOG.md` **NA BIEŻĄCO**.
4. **ADR (gdy trzeba).** Dla nietrywialnych decyzji projektowych zapisz ADR w
   `decisions/` (użyj `decisions/_TEMPLATE_adr.md`) i zlinkuj z architektury/taska.
5. **Implementacja zmiany.**
6. **Testy.** Zaimplementuj testy **jednostkowe i funkcjonalne** dla nowej/zmienionej
   funkcjonalności, powiązane z acceptance criteria / ID wymagań.
7. **Pełny zestaw testów.** Uruchom **CAŁY** zestaw testów projektu i potwierdź, że
   **WSZYSTKIE** przechodzą (nie tylko nowe). Wynik zanotuj w `WORKLOG.md`.
8. **Aktualizacja dokumentacji.** Zaktualizuj `01_specification.md`,
   `02_architecture.md`, `CHANGELOG.md` oraz charter/DoD tam, gdzie to konieczne.
9. **Lekka weryfikacja spójności.** Powierzchownie (bez przepalania tokenów),
   tylko w **obszarze dotkniętym zmianą**, sprawdź, że specyfikacja odpowiada
   systemowi. Pełną, szczegółową weryfikację rób **wyłącznie na polecenie
   użytkownika** lub gdy pojawi się sygnał prawdopodobnej niespójności — wtedy
   obowiązuje **reguła spójności spec-system** (patrz §3).
10. **Przejście do DONE.** Przenieś plik taska z `tasks/IN_PROGRESS/` do
    `tasks/DONE/`, zaktualizuj kanban i **WYCZYŚĆ `WORKLOG.md`** (reset do pustego
    szablonu) — **dopiero** gdy spełnione są acceptance criteria oraz **DoD**
    (testy nowej funkcjonalności zaimplementowane, pełny zestaw testów zielony,
    pliki projektowe zaktualizowane).
11. **Następny task automatycznie.** Jeśli w `TO_DO/` są kolejne taski (pozostałe
    podzadania dekompozycji lub inne karty), **automatycznie bierz następny** i
    powtarzaj pętlę od kroku 1 — bez czekania na ponowne polecenie. Pętla kończy
    się, gdy `TO_DO/` jest puste **albo** gdy potrzebne jest rozstrzygnięcie
    użytkownika (patrz §3 — zasada jednoznaczności).

---

## 3. Zasady przekrojowe

### Zasada wznawiania pracy
Na początku **każdej** sesji (zwłaszcza świeżej) sprawdź `tasks/IN_PROGRESS/` oraz
`WORKLOG.md`. Jeśli istnieje aktywny task — **NIE zaczynaj nowego**: wznów przerwaną
pracę na podstawie `WORKLOG.md` (plan, dotychczasowy postęp, następne kroki, stan
testów) i kontynuuj pętlę aż do zamknięcia taska. Dlatego `WORKLOG.md` musi być
aktualizowany na bieżąco — tak, by świeża sesja mogła wznowić bez dodatkowego kontekstu.

### Zasada dekompozycji
Duże lub złożone wytyczne implementacyjne rozbijaj na mniejsze, **niezależnie
weryfikowalne** taski (każdy z własnymi acceptance criteria i pełnym przejściem
przez pętlę §2). Realizuj je **SEKWENCYJNIE** — jeden po drugim, zgodnie z limitem
WIP (1 task w `IN_PROGRESS/`); następny zaczynasz dopiero po zamknięciu poprzedniego
(przeniesieniu do `DONE/`). Na kanbanie powstaje zestaw powiązanych kart, a w razie
potrzeby task nadrzędny (epik) linkujący podzadania.

### Zasada jednoznaczności
Jeśli polecenie lub wytyczne użytkownika **nie są wystarczająco jednoznaczne**
(niejasny zakres, brakujące szczegóły, sprzeczności lub kilka możliwych
interpretacji) — **NIE ZGADUJ**. Najpierw **dopytaj** użytkownika o szczegóły i
**poczekaj na odpowiedź**, zanim założysz task lub zaczniesz implementację.

### Reguła spójności specyfikacja ↔ system
Specyfikacja (`01_specification.md`) ma wiernie odpowiadać bieżącej funkcjonalności
systemu. Przy wykryciu rozbieżności **nie rozstrzygaj sam** — zapytaj użytkownika,
czy zmianę wprowadzić **w systemie**, czy **w specyfikacji**, i dopiero potem
odtwórz spójność. (To szczególny przypadek zasady jednoznaczności.)

### Traceability
Wymagania mają stabilne ID (`REQ-001`, ...). Taski linkują ID wymagań, których
dotyczą, a testy odwołują się do acceptance criteria / ID wymagań. Utrzymuj te
powiązania przy każdej zmianie.

---

## 4. Zmiana środowiska — skrót

Potrzebujesz narzędzia/runtime'u lub nowej zależności? → Edytuj `/docker/Dockerfile`
(oraz manifesty w `/workspace` dla zależności) → zapisz pracę do `/workspace` →
**poproś o rebuild** komendą:
`cd docker/dev && docker compose up -d --build --force-recreate --renew-anon-volumes`
→ poczekaj, aż człowiek przebuduje i ponownie podepnie VS Code. Decyzje (stack,
mechanizm zależności) udokumentuj w ADR. Zależności idą przez **build obrazu**
(`npm ci`), nie przez `npm install` w żywym kontenerze (ADR 0003).
