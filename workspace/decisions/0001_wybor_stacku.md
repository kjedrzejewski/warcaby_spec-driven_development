# 0001 — Wybór stacku technologicznego

- **ID:** 0001
- **Status:** Zaakceptowany  <!-- Proponowany | Zaakceptowany | Odrzucony | Wycofany | Zastąpiony przez XXXX -->
- **Data:** 2026-05-30
- **Powiązane:** REQ-001…REQ-019, NFR-001…NFR-007, task 000001

## Kontekst
Budujemy **webową grę w warcaby 8×8** (zob. `01_specification.md`) z trybami
hot‑seat i vs AI (3 poziomy), z oprawą wizualną i dźwiękową. Użytkownik wybrał
architekturę **„z backendem”**, pozostawiając dobór konkretnych technologii agentowi.

Siły i ograniczenia:
- **Środowisko kontenera:** agent jest non‑root, **bez prawa instalacji systemowych**;
  zmiany środowiska wymagają edycji `docker/Dockerfile` + rebuildu proszonego u człowieka.
- **W obrazie jest już Node.js 22 + npm** (wymagane przez Claude Code, a zarazem
  runtime stacku). To jednak **NIE** uprawnia do instalacji zależności projektu w
  żywym kontenerze: dla **pełnej odtwarzalności** zależności (`node_modules`) są
  instalowane na **etapie budowy obrazu** (`npm ci` z lockfile) i wnoszone przez
  rebuild — nie doraźnym `npm install` (patrz ADR 0003).
- Potrzebny **autorytatywny, testowalny silnik reguł** (NFR‑002/003) oraz **AI**
  (minimax/alfa‑beta) — wspólny dla logiki gry i poziomów trudności.
- Zależy nam na **estetyce i animacjach** (Canvas) oraz **dźwięku** (Web Audio).
- Reguły gry i typy domenowe **warto współdzielić** między frontendem a backendem,
  by uniknąć duplikacji i rozjazdów.

## Rozważane opcje
1. **Full‑stack TypeScript** (frontend Vite + TS, backend Node + Fastify, testy Vitest,
   współdzielony pakiet typów/reguł).
   - **Zalety:** jeden język po obu stronach; **współdzielony silnik reguł i typy**;
     jeden test‑runner (Vitest); **toolchain już w obrazie** (zależności wchodzą przez build obrazu — ADR 0003); bogaty
     ekosystem (Canvas/Web Audio natywnie w przeglądarce); szybki dev‑loop (Vite HMR).
   - **Wady:** Node jako serwer wymaga utrzymania procesu; TypeScript wymaga konfiguracji
     buildu (mitigowane przez Vite/tsx).
2. **Backend w Pythonie (FastAPI) + frontend TS.**
   - **Zalety:** czytelny backend, pytest; dobre do silnika reguł.
   - **Wady:** **Python nie jest w obrazie → wymagany rebuild**; **dwa języki** i dwa
     test‑runnery; **brak współdzielenia typów/reguł** z frontendem (duplikacja logiki).
3. **Czysty frontend (bez backendu), statyczny hosting.**
   - **Zalety:** najprościej, brak serwera; cała logika w przeglądarce.
   - **Wady:** **sprzeczne z decyzją użytkownika „z backendem”**; brak autorytatywnego
     punktu dla reguł/AI; trudniejsze późniejsze rozszerzenia (np. online).

## Decyzja
Wybieramy **Opcję 1 — full‑stack TypeScript**:
- **Frontend:** Vite + TypeScript, render na **Canvas 2D**, dźwięk przez **Web Audio API**.
- **Backend:** Node.js (już w obrazie) + **Fastify** — serwuje frontend i wystawia
  REST API silnika reguł oraz AI (`/api/legal-moves`, `/api/apply-move`, `/api/ai-move`).
- **Współdzielony moduł** `core` (TypeScript): typy domenowe + silnik reguł + AI,
  używany przez backend (autorytatywnie) i opcjonalnie przez frontend.
- **Testy:** **Vitest** (jednolicie dla `core`, backendu i frontendu).
- **Język wspólny:** TypeScript w całym repo.

Kluczowe uzasadnienie: spełnia wymóg „z backendem”, maksymalizuje współdzielenie
logiki/typów, zapewnia jednolity i testowalny silnik reguł, a przy tym minimalizuje
tarcie środowiskowe (toolchain w obrazie; instalację zależności przejmuje Docker —
patrz ADR 0003).

## Konsekwencje
- **Pozytywne:** jeden język/test‑runner; współdzielony, deterministyczny silnik reguł
  (NFR‑002/003); naturalne Canvas/Web Audio;
  łatwa późniejsza rozbudowa (np. tryb online) dzięki istniejącemu backendowi.
- **Negatywne / koszty:** utrzymanie procesu Node i konfiguracji monorepo (workspaces);
  konieczność ustalenia granicy klient/serwer dla reguł i AI (otwarte pytanie spec §8).
- **Wpływ na środowisko:** toolchain (Node 22 + npm) jest już w obrazie. **Korekta
  (ADR 0003):** wcześniejsze „brak rebuildu” było błędne — dla pełnej odtwarzalności
  `node_modules` instaluje **Docker na etapie budowy obrazu** (`npm ci`) i wystawia je
  przez anonimowy wolumen; zmiana zależności wymaga rebuildu z odświeżeniem wolumenu
  (`cd docker && docker compose up -d --build --force-recreate --renew-anon-volumes`).
  Sam wybór stacku pozostaje aktualny.
- **Wpływ na specyfikację/architekturę:** uzupełnia `02_architecture.md` §2 (stack) i §3
  (komponenty: `core`, `server`, `web`); API zgodne z `01_specification.md` §5.2.
