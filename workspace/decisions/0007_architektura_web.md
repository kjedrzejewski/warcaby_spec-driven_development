# 0007 — Architektura frontendu `web`: warstwy testowalne, render Canvas, lokalny `core`

- **ID:** 0007
- **Status:** Zaakceptowany
- **Data:** 2026-05-30
- **Powiązane:** REQ-012…019, NFR-002/003/004/005, tasks 000009–000014, ADR 0001/0002

## Kontekst
Taski 000009–000014 budują frontend (render, rozgrywka, AI w workerze, dźwięk, Undo/
nowa gra, finisz). Ograniczenia: środowisko testowe to **Vitest w Node** bez `jsdom`/
`happy-dom` (zakaz instalacji zależności — ADR 0003), więc DOM/Canvas/Web Audio/Worker
**nie są dostępne w testach**. Jednocześnie NFR-003 wymaga pokrycia logiki testami, a
NFR-002 — jednej implementacji reguł. Trzeba ustalić architekturę, która jest
testowalna mimo braku DOM w testach.

## Rozważane opcje
1. **Ścisła separacja: czysta logika (testowana w Node) + cienkie adaptery DOM/Canvas/
   Audio/Worker (weryfikowane typecheckiem i buildem).** Logika gry, geometria pól,
   wyzwalanie dźwięku, klient AI itp. nie dotykają DOM i przyjmują zależności przez
   wstrzykiwanie (np. backend audio, solver AI, funkcja `fetch`).
2. **Testy w przeglądarce / z jsdom.** Wymaga nowych zależności (rebuild) — wykluczone
   polityką ADR 0003 w tym etapie.
3. **Brak testów warstwy web.** Łamie NFR-003.

## Decyzja
**Opcja 1.** Struktura `packages/web/src/`:
- `render/geometry.ts` — czyste mapowanie pole↔piksel i metryki planszy (testowane).
- `render/theme.ts` — paleta **motywu drewnianego** (Heban/Klon, pola, ramka) + czyste
  helpery kolorów (testowane).
- `render/board-renderer.ts` — rysowanie na `CanvasRenderingContext2D` (cienkie; typ
  z lib DOM, wykonywane tylko w przeglądarce; weryfikowane typecheck/build).
- `game/controller.ts` — **czysty kontroler gry** (stan + selekcja + legalne cele +
  zastosowanie ruchu + Undo + nowa gra) oparty o `@warcaby/core`; bez DOM (testowany).
- `game/move-applier.ts` — interfejs zastosowania ruchu z dwiema implementacjami:
  **lokalna** (`core.applyMove`, domyślna — natychmiastowa, deterministyczna) oraz
  **serwerowa** (`POST /api/apply-move`). Patrz „autorytatywność” niżej.
- `ai/ai-client.ts` — orkiestracja ruchu AI ze **wstrzykiwanym solverem** (w produkcji
  Web Worker; w testach mock) — `ai/ai.worker.ts` to cienki adapter workera.
- `audio/sound.ts` — warstwa dźwięku ze **wstrzykiwanym backendem** (Web Audio w
  produkcji, mock w testach); mapowanie zdarzenie→dźwięk, wyciszenie/głośność (testowane).
- `input/` — obsługa myszy/dotyku/klawiatury; logika nawigacji klawiaturą czysta (testowana).
- `ui/` — czyste helpery widoku (np. tekst statusu, etykiety) — testowane.
- `main.ts` — cienki bootstrap spinający warstwy z DOM/Canvas (nietestowany jednostkowo).

**Autorytatywność reguł (ADR 0002).** `core` jest **jedyną** implementacją reguł i
działa też w przeglądarce. Kontroler stosuje ruchy domyślnie **lokalnie** (`core`,
natychmiast, offline, testowalnie); serwerowy `POST /api/apply-move` pozostaje
**autorytatywnym walidatorem** dostępnym przez `move-applier` (i używanym pod sieć).
Ponieważ klient i serwer uruchamiają **ten sam** kod `core`, stany nie mogą się
rozjechać (NFR-002) — lokalne zastosowanie jest równoważne autorytatywnemu.

**Render:** Canvas 2D, motyw drewniany (ciepła paleta: ciemny heban / jasny klon,
pola i ramka w odcieniach drewna). Skalowanie do kontenera (responsywność, REQ-019).

## Konsekwencje
- **Pozytywne:** logika gry/UI pokryta testami w Node mimo braku DOM (NFR-003);
  jedna implementacja reguł (NFR-002); brak nowych zależności (ADR 0003); adaptery
  DOM/Canvas/Audio/Worker cienkie i wymienne (łatwe mockowanie, gotowość pod sieć).
- **Negatywne / koszty:** sam render/Canvas i bootstrap nie są testowane jednostkowo
  (weryfikacja typecheck + build + smoke/e2e logiki w 000014); część kontraktu API
  (serwerowy applier) używana opcjonalnie — domyślnie gra lokalnie.
- **Wpływ na środowisko:** brak (Canvas/Web Audio/Worker to API przeglądarki; Vite już
  w obrazie).
- **Wpływ na specyfikację/architekturę:** doprecyzowuje §5.1/§5.3 (warstwy web,
  lokalny core + worker AI); rejestr ADR w `02_architecture.md` §5.
