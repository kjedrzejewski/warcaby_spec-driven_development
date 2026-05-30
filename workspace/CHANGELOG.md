# CHANGELOG

Kuratorowana, czytelna dla człowieka historia zmian **systemu**. Uzupełnia
`01_specification.md`, która opisuje tylko **stan bieżący**. Aktualizowana
**przy zamykaniu taska** (przejściu do `DONE`).

Format inspirowany [Keep a Changelog](https://keepachangelog.com/pl/1.1.0/).
Kategorie wpisów: **Dodano**, **Zmieniono**, **Naprawiono**, **Usunięto**,
**Bezpieczeństwo**. Każdy wpis może linkować task (`tasks/DONE/XXXXXX_...md`)
i wymagania (`REQ-...`).

---

## [Unreleased]

### Dodano
- **(NFR-004/005/006, REQ-018/019) Finisz jakościowy MVP.** Animacja ślizgu ruchu
  (requestAnimationFrame, ~60 fps, z tokenem przeciw nakładaniu), responsywność
  (media query mobile, skalowanie do kontenera) i dostępność (`:focus-visible`, kursor
  klawiatury). **Smoke/e2e**: pełne partie H2H oraz vs AI (Easy/Medium) dochodzą do
  rozstrzygnięcia bez wyjątków (`web/smoke.test.ts`). Pełny zestaw **136 testów** zielony.
  Task: tasks/DONE/000014_finisz_jakosc.md

### Naprawiono
- **Odporność i cykl życia warstwy web** (wykryte adversarialną weryfikacją wieloagentową
  warstwy web): `AiSession.maybePlayAi` opakowane w try/catch — błąd/zawieszenie solvera
  zdejmuje flagę „AI myśli” i odblokowuje UI zamiast zamrażać grę; `createWorkerSolver`
  i `ai.worker.ts` obsługują błędy (Promise zawsze się rozstrzyga); nowa gra **terminuje
  poprzedni worker** i unieważnia sesję (`dispose`) — bez wycieków i błądzących re-renderów;
  `undoToHuman` nie cofa samego otwarcia AI; AudioContext wznawiany przy odtwarzaniu;
  globalny handler klawiatury nie przechwytuje zdarzeń z kontrolek panelu (NFR-005);
  animacja odporna na resize. (Część taska 000014.)

### Zmieniono
- **Zależności (`node_modules`) instalowane przez Docker na etapie budowy obrazu**
  (`npm ci` z lockfile) i wystawiane przez anonimowy wolumen — zamiast ręcznego
  `npm install`. **Pełna odtwarzalność** środowiska (rebuild od zera odtwarza całość);
  doraźna instalacja w żywym kontenerze zablokowana (non-root + offline-npm). Rebuild:
  `docker compose up -d --build --force-recreate --renew-anon-volumes`. ADR 0003.
  Task: tasks/DONE/000015_zaleznosci_przez_docker.md

### Dodano
- **(REQ-015/016/010/011) Undo, nowa gra i ekran końca w `web`.** Dodano cofanie ruchu
  (`GameController` stos snapshotów stanu + `undo`/`canUndo`; w trybie vs AI
  `AiSession.undoToHuman` cofa parę AI+gracz do tury gracza). Przycisk „Cofnij”
  (wyłączany, gdy brak czego cofać / AI liczy), restart przez panel oraz **ekran
  zakończenia** (wygrana/remis) z przyciskiem „Nowa gra”. Testy `controller.undo.test.ts`,
  rozszerzone `ai-session.test.ts`. Task: tasks/DONE/000013_web_undo_nowa_gra.md
- **(REQ-017) Warstwa dźwiękowa w `web` (Web Audio).** `SoundPlayer` (`audio/sound.ts`)
  mapuje zdarzenia rozgrywki (ruch/bicie/awans/wygrana/remis/nielegalny) na dźwięki,
  z **globalnym wyciszeniem** i regulacją głośności (trwałe w sesji). Backend Web Audio
  (`audio/web-audio-backend.ts`, syntezowane tony) wstrzykiwany; brak/awaria audio nie
  blokuje gry (NFR-005). Zdarzenia z kontrolera (gracz i AI) zasilają dźwięk jednolicie.
  Testy `audio/sound.test.ts`. Task: tasks/DONE/000012_web_dzwiek.md
- **(REQ-013/014) Tryb człowiek vs AI w `web` (Web Worker).** Dodano `AiSession`
  (`game/ai-session.ts`) koordynującą grę vs AI: po ruchu gracza AI rusza się
  automatycznie w swojej turze; ruch liczony w **Web Workerze** (`ai/ai.worker.ts`,
  `ai/worker-solver.ts`) — nieblokujące UI (NFR-001), wskaźnik „AI myśli”. Panel wyboru
  trybu/strony/poziomu. Solver abstrahowany (`ai/solver.ts`); testy z `localSolver`
  obejmują pełną partię vs AI do rozstrzygnięcia. Task: tasks/DONE/000011_web_tryb_ai.md
- **(REQ-012/009/018/019) Rozgrywka hot-seat (H2H) w `web`.** Dodano czysty
  `GameController` (`game/controller.ts`): selekcja bierki, podświetlenie legalnych
  celów i pól bicia, wykonanie ruchu (lokalny `core`), **wymuszanie bicia obowiązkowego**
  i **łańcucha krok-po-kroku** (rekonstrukcja pól lądowania), zdarzenia rozgrywki
  (move/capture/promote/win/draw/illegal). Sterowanie mysz/dotyk (`input/pointer.ts`)
  i **pełna obsługa klawiatury** (`input/keyboard.ts`, kursor + Enter; NFR-005). Testy
  obejmują pełną partię do rozstrzygnięcia napędzaną przez `clickAt`. Task: tasks/DONE/000010_web_rozgrywka_hotseat.md
- **(REQ-018/019) Render planszy w `web` (Canvas, motyw drewniany).** Ustalono
  architekturę frontendu (**ADR 0007**: czysta logika testowana w Node + cienkie
  adaptery DOM/Canvas/Audio/Worker). Dodano render planszy 8×8 i bierek (Heban/Klon,
  ciepła paleta drewna), wskaźnik tury/statusu, skalowanie do kontenera. Czyste warstwy
  (`render/geometry.ts`, `render/theme.ts`, `ui/status.ts`) pokryte testami; renderer i
  bootstrap weryfikowane typecheckiem i buildem. Task: tasks/DONE/000009_web_render_planszy.md
- **(REQ-009/010/011) Autorytatywne REST API reguł w `server` (Fastify).** Dodano
  `POST /api/legal-moves` (`{state}` → `{moves}`) i `POST /api/apply-move` (`{state, move}`
  → `{state}` lub **400** `IllegalMove`) oparte o `core`, z walidacją schematu JSON
  wejścia. Serwer bezstanowy — stan w żądaniu, brak persystencji (NFR-007); AI nie
  liczona na serwerze (ADR 0002). Testy integracyjne (Fastify inject) `server/routes.test.ts`.
  Task: tasks/DONE/000008_server_api.md
- **(REQ-013/014) Silnik AI w `core` (3 poziomy).** Dodano `chooseMove(state, difficulty,
  {seed?, depth?})`: **Easy** — ruch losowy z legalnych (PRNG na ziarnie, respektuje bicie
  obowiązkowe); **Medium** — negamax + alfa-beta, mała głębokość, ocena materiału; **Hard**
  — większa głębokość, ocena materiał+pozycja. Deterministyczne przy ustalonym ziarnie
  (NFR-002); orientacyjny czas „trudny” na starcie ~0,7 s (NFR-001). ADR 0006. AI w Web
  Workerze — task 000011. Poprawność potwierdzona adversarialną weryfikacją wieloagentową
  i testami (`ai/ai.test.ts`). Task: tasks/DONE/000007_core_ai.md
- **(REQ-010/011) Wykrywanie końca gry w `core`.** Dodano `computeStatus(state)`
  i wpięto je w `applyMove`: **wygrana**, gdy strona na ruchu nie ma bierek lub jest
  zablokowana (brak legalnych ruchów); **remis** przy 50 półruchach bez postępu
  (`DRAW_NO_PROGRESS_PLIES`); wygrana-przez-blokadę ma pierwszeństwo przed remisem.
  `applyMove` odmawia teraz ruchu w zakończonej partii (`IllegalMoveError`). Tym samym
  **silnik reguł `core` jest kompletny**. Poprawność potwierdzona adversarialną
  weryfikacją wieloagentową (0 błędów) i 15 nowymi testami (pełny zestaw 68/68 zielony).
  Task: tasks/DONE/000006_core_zakonczenie_gry.md
- **(REQ-006/007) Ruch i bicie damki w `core`.** Uogólniono generację ruchów na typ
  bierki (`pieceDirections`): **damka** rusza i bije po przekątnej w **obu kierunkach**
  o 1 pole („krótka” damka angielska), z biciem łańcuchowym ze zmianą kierunku; damka
  nie awansuje. Bicie obowiązkowe (REQ-005) obejmuje teraz wspólnie piony i damki.
  Domknięto REQ-006 (awansowana damka rusza jako damka). Poprawność potwierdzona
  adversarialną weryfikacją wieloagentową (0 błędów) i 11 nowymi testami, w tym
  bicie damką w pętli z powrotem na pole startowe (pełny zestaw 53/53 zielony).
  Task: tasks/DONE/000005_core_damka.md
- **(REQ-002/003/004/005/006/008/009) Reguły ruchu i bicia zwykłych pionów w `core`.**
  Dodano `legalMoves(state)` i `applyMove(state, move)` (`src/rules/moves.ts`): ruch
  o 1 pole po przekątnej do przodu, bicie do przodu z usunięciem bierki, **bicie
  obowiązkowe** (gdy istnieje — tylko bicia) i **łańcuchowe** z wymuszoną kontynuacją,
  **awans piona** na damkę (kończy turę i łańcuch), naprzemienność tur oraz walidacja
  ruchu (`IllegalMoveError`). Reprezentacja ruchu (łańcuch = jeden `Move`) i kontrakt
  `applyMove`: **ADR 0005**. Poprawność reguł potwierdzona adversarialną weryfikacją
  wieloagentową (0 błędów) i 21 nowymi testami (pełny zestaw 42/42 zielony). Damka
  (REQ-007) i koniec gry (REQ-010/011) — kolejne taski.
  Task: tasks/DONE/000004_core_ruchy_bicia_pionow.md
- **(REQ-001) Model domeny i ustawienie startowe w `core`.** Dodano typy domenowe
  (`Color`, `PieceType`, `Piece`, `Position`, `Square`, `Board`, `Move`, `GameStatus`,
  `GameMode`, `Difficulty`, `GameState`) oraz funkcje planszy (`isPlayable`, `pieceAt`,
  `playablePositions`, `createInitialBoard`, `countPieces`) i `createInitialState()`
  budujący poprawny stan początkowy (12 vs 12 na ciemnych polach, tura **Hebana** —
  REQ-008). Reprezentacja planszy i konwencje współrzędnych: **ADR 0004**. Typy są
  JSON-serializowalne (REST + Web Worker). Testy: 18 nowych (pełny zestaw 21/21 zielony).
  Task: tasks/DONE/000003_core_model_domeny.md
- **Scaffolding monorepo (core/server/web).** Założono monorepo npm workspaces w
  TypeScript: `@warcaby/core` (izomorficzny silnik — szkielet), `@warcaby/server`
  (Fastify z `GET /healthz` i serwowaniem buildu frontendu) oraz `@warcaby/web`
  (Vite + TS). Skonfigurowano Vitest (jednolity runner), typecheck i build; testy
  zielone (core sanity + server `/healthz`). (Zależności zainstalowano wówczas
  ręcznie — **skorygowane w 000015** na instalację przez Docker na etapie budowy
  obrazu.) Task: tasks/DONE/000002_scaffolding_monorepo.md
- **Inicjalizacja projektu (warcaby webowe).** Ustalono cel i domenę: estetyczna,
  przeglądarkowa gra w **klasyczne warcaby 8×8** z trybami człowiek‑vs‑człowiek
  (hot‑seat) i człowiek‑vs‑AI (3 poziomy), z oprawą wizualną i dźwiękową.
  Spisano specyfikację (REQ-001…019, NFR-001…007), uzupełniono kartę projektu i
  architekturę, podjęto decyzje: **ADR 0001** (stack: full‑stack TypeScript) i
  **ADR 0002** (reguły autorytatywne na serwerze, AI w przeglądarce, `core`
  współdzielony). Zdekomponowano pracę na backlog tasków 000002–000014.
  Task: tasks/DONE/000001_inicjalizacja_projektu.md

<!--
Przykład wpisu przy zamykaniu taska:

## [Unreleased]
### Dodano
- (REQ-001) Krótki opis nowej funkcjonalności. Task: tasks/DONE/000002_....md
-->
