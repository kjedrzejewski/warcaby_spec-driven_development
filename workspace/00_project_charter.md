# 00 — Karta projektu (Project Charter)

Dokument fundamentalny: definiuje **zasady pracy** w paradygmacie spec-driven
development (SDD), kryteria **DoD/DoR** oraz **słownik pojęć**. Pętla operacyjna i
reguły środowiska są w [AGENTS.md](AGENTS.md).

> Status: **W TRAKCIE INICJALIZACJI (task 000001).** Cel i domena ustalone z
> użytkownikiem (webowe warcaby 8×8). Sekcja §1 oraz specyfikacja i ADR stacku są
> **propozycją do przeglądu** — patrz karta *Inicjalizacja projektu* w `IN PROGRESS`.

---

## 1. Cel i zakres projektu

> **PROPOZYCJA DO PRZEGLĄDU** (task 000001). Wartości poniżej wynikają z ustaleń
> z użytkownikiem; doprecyzowania w `01_specification.md`.

- **Cel (problem do rozwiązania):** dostarczyć **estetyczną, webową grę w warcaby**
  (wariant **klasyczny 8×8**), grywalną w przeglądarce bez instalacji, z dbałością
  o oprawę wizualną i **warstwę dźwiękową**.
- **Zakres (in scope):** pełna rozgrywka wg zasad klasycznych 8×8; tryb
  **człowiek vs człowiek** (lokalny hot‑seat na jednym urządzeniu); tryb
  **człowiek vs AI** z **3 poziomami trudności**; wykrywanie końca gry
  (wygrana/remis); **cofanie ruchu (Undo)**; oprawa wizualna i dźwiękowa
  (efekty: ruch, bicie, awans na damkę, koniec gry; możliwość wyciszenia).
- **Poza zakresem (out of scope) na MVP:** gra sieciowa/online i multiplayer
  zdalny; konta użytkowników i logowanie; trwała historia/zapisywanie partii;
  rankingi; warianty inne niż 8×8 (np. 10×10 międzynarodowe); podpowiedzi/„hint”
  najlepszego ruchu; aplikacje natywne/mobilne (poza responsywną przeglądarką).
- **Interesariusze / użytkownicy:** gracze rekreacyjni (dwie osoby przy jednym
  urządzeniu lub jedna osoba grająca z AI); właściciel produktu (użytkownik
  zlecający). Brak ról administracyjnych na MVP.
- **Domena:** klasyczne warcaby (English/American draughts) na planszy 8×8 —
  reguły ruchu, bicia (obowiązkowego), awansu na damkę i warunków zakończenia gry.
- **Stack technologiczny (proponowany):** **full‑stack TypeScript** — backend
  Node.js + Fastify (autorytatywny silnik reguł i AI, REST API), frontend
  Vite + TypeScript (render Canvas, Web Audio), testy Vitest, współdzielone typy
  reguł. Decyzja w ADR [decisions/0001_wybor_stacku.md](decisions/0001_wybor_stacku.md).
  Node 22 + npm są już w obrazie; **zależności (`node_modules`) instaluje Docker na
  etapie budowy obrazu** (`npm ci`) i wystawia przez anonimowy wolumen (ADR
  [0003](decisions/0003_zaleznosci_przez_docker.md)) — **nie** doraźnym `npm install`
  w kontenerze. Pełna odtwarzalność; zmiana zależności wymaga rebuildu z
  `--renew-anon-volumes`.

## 2. Zasady pracy SDD

1. **Specyfikacja jest źródłem prawdy.** `01_specification.md` wiernie opisuje
   bieżącą funkcjonalność systemu i jest aktualizowana wraz z każdą zmianą.
2. **Traceability.** Wymagania mają stabilne ID (`REQ-001`, ...). Taski linkują
   `REQ-...`, których dotyczą; testy odwołują się do acceptance criteria / ID wymagań.
3. **Jedna zmiana = jeden task = jedna karta na kanbanie**, przechodząca pełną
   pętlę SDD (plan → implementacja → testy → aktualizacja dokumentacji).
4. **Lokalizacja pliku taska = jego status** (`tasks/TO_DO|IN_PROGRESS|DONE`).
5. **Limit WIP:** maksymalnie **jeden** task w `IN_PROGRESS/` naraz; dekompozycja
   dużych zleceń na sekwencyjnie realizowane podzadania.
6. **Brak zgadywania.** Przy niejednoznaczności agent dopytuje użytkownika
   (zasada jednoznaczności, AGENTS.md §3).
7. **Spójność spec-system.** Rozbieżność rozstrzyga użytkownik (czy poprawić
   system, czy specyfikację).
8. **Środowisko zmienia się wyłącznie przez pliki dockerowe + rebuild** — żadnych
   instalacji w działającym kontenerze.
9. **Decyzje projektowe → ADR.** Istotne decyzje (w tym wybór stacku) uzasadnione
   w `decisions/` i linkowane z architektury.

## 3. Definition of Ready (DoR)

Task może przejść z **TO DO** do **IN PROGRESS**, gdy:

- [ ] Ma spisane, weryfikowalne **acceptance criteria**.
- [ ] Wskazuje sekcję specyfikacji / **ID wymagań** (`REQ-...`), których dotyczy
      (lub jawnie zaznacza, że wprowadza nowe `REQ-...`).
- [ ] Zakres jest jednoznaczny (brak otwartych pytań blokujących start); ewentualne
      niejasności rozstrzygnięte z użytkownikiem.
- [ ] Zależności (inne taski, decyzje, narzędzia) są zidentyfikowane; jeśli wymaga
      nowego toolchainu — wiadomo, że potrzebny będzie rebuild.
- [ ] Limit WIP pozwala na start (brak innego taska w `IN_PROGRESS/`).

## 4. Definition of Done (DoD)

Task może przejść do **DONE**, gdy spełnione są jego acceptance criteria **oraz**:

- [ ] **(taski implementacyjne)** Zaimplementowane **testy jednostkowe i
      funkcjonalne** dla nowej/zmienionej funkcjonalności, powiązane z acceptance
      criteria / ID wymagań.
- [ ] **(taski implementacyjne)** Uruchomiony **PEŁNY** zestaw testów projektu z
      wynikiem pozytywnym — **wszystkie zielone** (nie tylko nowe).
- [ ] Zaktualizowane pliki projektowe tam, gdzie to konieczne:
      `01_specification.md`, `02_architecture.md`, `CHANGELOG.md`, charter/DoD.
- [ ] (Jeśli dotyczy) zapisane ADR dla nietrywialnych decyzji.
- [ ] Wykonana lekka weryfikacja spójności spec-system w obszarze zmiany.
- [ ] Karta na kanbanie i lokalizacja pliku taska zaktualizowane do `DONE`;
      `WORKLOG.md` wyczyszczony (reset do pustego szablonu).

> Dla tasków nie-implementacyjnych (np. czysto dokumentacyjnych/decyzyjnych)
> kryteria testowe stosuje się odpowiednio — jeśli nie dotyczą, zaznacz to wprost
> w tasku, ale **nigdy nie pomijaj** aktualizacji dokumentacji i spójności.

## 5. Słownik pojęć (glossary)

| Pojęcie | Definicja |
|---------|-----------|
| **SDD** | Spec-driven development — specyfikacja i pliki projektowe są źródłem prawdy; każda zmiana przechodzi przez jawną pętlę. |
| **Task** | Najmniejsza, niezależnie weryfikowalna jednostka zmiany; plik w `tasks/`, którego lokalizacja oznacza status. |
| **Karta (kanban)** | Reprezentacja taska na tablicy `03_kanban_board.md`; spójna z lokalizacją pliku taska. |
| **Acceptance criteria** | Warunki, które muszą być spełnione, by uznać task za zrealizowany; podstawa testów. |
| **DoR** | Definition of Ready — warunki startu taska (TO DO → IN PROGRESS). |
| **DoD** | Definition of Done — warunki zamknięcia taska (→ DONE). |
| **REQ-XXX** | Stabilny identyfikator wymagania w `01_specification.md` (traceability). |
| **ADR** | Architecture Decision Record — udokumentowana istotna decyzja (kontekst, opcje, decyzja, konsekwencje). |
| **WIP** | Work In Progress — limit równoległej pracy (tu: 1 task w `IN_PROGRESS/`). |
| **Epik** | Task nadrzędny grupujący/linkujący podzadania powstałe z dekompozycji. |
| **WORKLOG** | Pamięć robocza aktywnego taska; czyszczona po zamknięciu (DONE). |
| **CHANGELOG** | Kuratorowana, czytelna dla człowieka historia zmian systemu. |
| **Stack** | Zestaw technologii (język, frameworki, narzędzia) budowanego systemu; tu początkowo nieokreślony. |
| **Toolchain** | Narzędzia stacku (runtime, menedżer pakietów, test-runner) dodawane do obrazu przez edycję Dockerfile + rebuild. |
| _<dodawaj kolejne pojęcia w miarę rozwoju projektu>_ | |
