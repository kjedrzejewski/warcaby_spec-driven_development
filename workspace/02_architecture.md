# 02 — Architektura systemu

Szczegółowy opis architektury budowanego systemu. Istotne decyzje (w tym **wybór
stacku**) muszą być uzasadnione w ADR (`decisions/`) i **stąd linkowane**.

> 🟢 **ZAAKCEPTOWANA (task 000001).** Architektura wynika z zatwierdzonych wymagań
> (`01_specification.md`) i decyzji ADR 0001 (stack) oraz ADR 0002 (rozkład reguł/AI).

---

## 1. Kontekst i cele architektoniczne

Drivery (z `01_specification.md` §3):
- **Deterministyczny, testowalny silnik reguł** niezależny od UI (NFR‑002/003).
- **AI** z 3 poziomami trudności, licząca **bez blokowania UI** (NFR‑001).
- **Estetyka i dźwięk** — płynny render (Canvas) i efekty (Web Audio) (NFR‑004).
- **Niskie tarcie środowiskowe** — toolchain już w obrazie; zależności wchodzą przez
  build obrazu, rebuild potrzebny tylko przy ich zmianie (ADR 0003).
- Architektura **„z backendem”** (decyzja użytkownika), z możliwością przyszłej
  rozbudowy (np. tryb online) bez przepisywania rdzenia.

## 2. Stack technologiczny

- **Status:** **proponowany** (ADR 0001).
- **Język:** TypeScript (całe repo).
- **Frontend (`web`):** Vite + TypeScript; render **Canvas 2D**; dźwięk **Web Audio API**.
- **Backend (`server`):** Node.js 22 (w obrazie) + **Fastify**; serwuje frontend i
  REST API silnika reguł/AI.
- **Rdzeń (`core`):** współdzielony pakiet TypeScript — typy domenowe, silnik reguł, AI.
- **Testy:** **Vitest** (jednolicie dla `core`, `server`, `web`).
- **Build/dev:** Vite (frontend), tsx/tsc (backend); monorepo przez npm workspaces.
- **Decyzja → ADR:** [decisions/0001_wybor_stacku.md](decisions/0001_wybor_stacku.md)
- **Toolchain a środowisko:** Node 22 + npm są **w obrazie**; **zależności instaluje
  Docker na etapie budowy obrazu** (`npm ci` z lockfile — ADR 0003) i wystawia przez
  anonimowy wolumen `node_modules` — **nie** doraźnym `npm install` w kontenerze.
  Pełna odtwarzalność; zmiana zależności → edycja manifestów + Dockerfile + rebuild
  `docker compose up -d --build --force-recreate --renew-anon-volumes`.

## 3. Widok komponentów (high-level)

- **`core` (silnik domeny)** — **izomorficzny** TypeScript (działa w Node i w
  przeglądarce), bez zależności od UI/sieci/platformy: reprezentacja planszy i bierek,
  generacja legalnych ruchów, walidacja, bicie obowiązkowe i łańcuchowe, awans na
  damkę, wykrywanie końca gry (w tym remis 50 półruchów), **AI** (minimax + alfa‑beta,
  funkcje oceny per poziom). Jedyna implementacja reguł (NFR‑002; ADR 0002).
- **`server` (backend Fastify)** — serwuje statyczny build `web`; **autorytatywne**
  REST oparte o `core`: `POST /api/legal-moves`, `POST /api/apply-move`, `GET /healthz`
  (zaimplementowane w 000008: walidacja schematu, 400 przy ruchu nielegalnym).
  Bezstanowy (stan partii w żądaniu) — brak bazy danych na MVP. **AI nie liczy się tu.**
- **`web` (frontend)** — render planszy/bierek na Canvas, obsługa wejścia
  (mysz/dotyk/**klawiatura**, NFR‑005), animacje, **warstwa dźwiękowa** (Web Audio),
  panel sterowania (nowa gra, tryb, poziom, Undo, wyciszenie), wskaźnik tury/statusu.
  Trzyma bieżący `GameState`; używa `core` lokalnie do podpowiedzi legalnych ruchów i
  do **AI w Web Workerze** (§5.3); ruchy zatwierdza autorytatywnie przez `/api/apply-move`.

```text
┌─────────────────────────────────────┐      HTTP/REST       ┌──────────────────────────┐
│              web (Vite)             │  ────────────────▶  │      server (Fastify)     │
│  Canvas render + Web Audio          │  POST /api/legal-moves│  serwuje build web/       │
│  input (mouse/touch/keyboard), UI   │  POST /api/apply-move │  autorytatywne reguły     │
│  trzyma GameState                   │  GET  /healthz        │  (bez AI)                 │
│  ┌───────────────────────────────┐  │                      └─────────────┬────────────┘
│  │ Web Worker: AI (core)         │  │                                    │ import
│  └───────────────────────────────┘  │                                    │
└──────────────────┬──────────────────┘                                    │
                   │ import (typy/reguły/AI)                                │
                   └──────────────────────► core (TS, izomorficzny) ◄───────┘
                              typy domenowe · silnik reguł · AI
```

### 3.1 Struktura repozytorium (monorepo, npm workspaces)

```text
/workspace
├── package.json            # workspaces, skrypty (test/build/dev), Vitest + TS
├── tsconfig.base.json      # wspólna konfiguracja TS
├── vitest.config.ts        # jednolity runner (packages/**/*.test.ts)
└── packages/
    ├── core/               # @warcaby/core — izomorficzny silnik reguł + AI
    │   ├── src/domain/     #   model domeny: types.ts, board.ts, state.ts (000003)
    │   ├── src/rules/      #   reguły: moves.ts — legalMoves/applyMove/computeStatus (000004–000006)
    │   └── src/ai/         #   AI: chooseMove, negamax+α-β, ocena, PRNG (000007)
    ├── server/             # @warcaby/server — Fastify (/healthz, REST, statyk web)
    └── web/                # @warcaby/web — Vite + TS (Canvas, Web Audio, UI)
```

Zrealizowane w tasku 000002 (scaffolding): konfiguracja, `GET /healthz`, serwowanie
`web/dist`, sanity-testy (core + server). W tasku **000003** dołożono **model domeny**
w `core` (`src/domain/`: typy, plansza, stan startowy — REQ-001; ADR 0004). W tasku
**000004** dołożono **reguły ruchu i bicia zwykłych pionów** (`src/rules/moves.ts`:
`legalMoves`, `applyMove` — bicie obowiązkowe i łańcuchowe, awans, walidacja;
REQ-002/003/004/005/006/008/009; ADR 0005). W tasku **000005** uogólniono generację
na **damkę** (`pieceDirections` — ruch/bicie w 4 kierunkach o 1 pole, „krótka” damka;
REQ-006 domknięcie / REQ-007). W tasku **000006** dodano **wykrywanie końca gry**
(`computeStatus` w `applyMove` — wygrana przez brak bierek/blokadę, remis po 50
półruchach; REQ-010/011). **Silnik reguł `core` jest kompletny.** W tasku **000007**
dodano **AI** (`src/ai/`: `chooseMove` — negamax+α-β, ocena pozycji, PRNG na ziarnie;
REQ-013/014, ADR 0006). **Warstwa `server` (000008) i `web` (000009–000014) ukończone**
zgodnie z ADR 0007 (czysta logika testowana w Node + cienkie adaptery DOM/Canvas/Audio/
Worker): render, hot-seat, vs AI w workerze, dźwięk, Undo/nowa gra, finisz jakościowy.

## 4. Przepływy danych / interakcje

**Tura gracza (hot‑seat lub strona gracza vs AI):**
1. `web` pyta o legalne ruchy (lokalnie przez `core` lub `POST /api/legal-moves`).
2. Gracz wybiera bierkę i cel; `web` wymusza bicie obowiązkowe i łańcuch (REQ‑004/005).
3. Ruch zastosowany (`apply-move`): nowy `GameState`, animacja + dźwięk (REQ‑017/018).
4. Sprawdzenie końca gry (REQ‑010/011); zmiana strony (REQ‑008).

**Tura AI (vs AI):**
1. `web` zleca obliczenie ruchu **Web Workerowi** (`core` + `GameState` + `Difficulty`).
2. Worker zwraca wybrany `Move`; `web` zatwierdza go przez `POST /api/apply-move`,
   po czym odtwarza animację/dźwięk i aktualizuje stan.

**Undo (REQ‑015):** `web` cofa ostatni wpis z `history`; w trybie vs AI cofa parę
(ruch AI + ruch gracza), przywracając pozycję sprzed ruchu gracza.

## 5. Decyzje architektoniczne (rejestr ADR)

| ADR | Tytuł | Status | Data |
|-----|-------|--------|------|
| [0001](decisions/0001_wybor_stacku.md) | Wybór stacku technologicznego (full‑stack TypeScript) | Zaakceptowany | 2026-05-30 |
| [0002](decisions/0002_rozklad_regul_i_ai.md) | Rozkład odpowiedzialności: reguły na serwerze, AI w przeglądarce, `core` współdzielony | Zaakceptowany | 2026-05-30 |
| [0003](decisions/0003_zaleznosci_przez_docker.md) | Zależności (`node_modules`) instalowane przez Docker (entrypoint) | Zaakceptowany | 2026-05-30 |
| [0004](decisions/0004_reprezentacja_planszy.md) | Reprezentacja planszy (siatka 8×8, inwariant „tylko ciemne pola”) i konwencje współrzędnych | Zaakceptowany | 2026-05-30 |
| [0005](decisions/0005_reprezentacja_ruchu.md) | Reprezentacja ruchu/sekwencji bić (łańcuch = 1 `Move`) i kontrakt `applyMove` | Zaakceptowany | 2026-05-30 |
| [0006](decisions/0006_podejscie_ai.md) | Podejście AI: minimax + alfa-beta, ocena pozycji, deterministyczne ziarno | Zaakceptowany | 2026-05-30 |
| [0007](decisions/0007_architektura_web.md) | Architektura web: warstwy testowalne (czysta logika w Node) + cienkie adaptery DOM/Canvas/Audio/Worker | Zaakceptowany | 2026-05-30 |

## 6. Przekrojowe aspekty (cross-cutting)

- **Obsługa błędów:** API zwraca czytelny błąd przy ruchu nielegalnym (REQ‑009);
  `web` sygnalizuje go wizualnie/dźwiękowo bez zmiany stanu.
- **Konfiguracja:** parametry rozgrywki (próg remisu, głębokości AI) skupione w `core`.
- **Bezpieczeństwo/prywatność:** brak danych osobowych, brak persystencji serwerowej
  (NFR‑007); walidacja wejścia API po stronie serwera.
- **Wydajność AI:** liczenie poza głównym wątkiem renderu (serwer lub Web Worker) — NFR‑001.

## 7. Ryzyka i długi techniczne

- **Izomorficzność `core`** (ADR 0002): musi działać w Node i w przeglądarce — zakaz
  zależności platformowych; pilnować przy projektowaniu API modułu.
- **Strojenie AI „trudny”** (głębokość vs czas, NFR‑001) — wymaga pomiarów w Web Workerze.
- **Zgodność reguł** klasycznych 8×8 (np. awans kończący bicie, REQ‑006) — pokryć testami
  przypadków brzegowych.
- **Brak persystencji** oznacza utratę partii po odświeżeniu (świadome na MVP).
