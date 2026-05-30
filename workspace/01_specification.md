# 01 — Specyfikacja systemu

Jednolita, **aktualna** specyfikacja budowanego systemu. Opisuje **stan bieżący**
funkcjonalności (nie historię — ta jest w [CHANGELOG.md](CHANGELOG.md)).

> 🟢 **ZAAKCEPTOWANA (task 000001).** Zakres i decyzje zatwierdzone przez
> użytkownika; otwarte pytania **rozstrzygnięte** (patrz §8). **MVP zaimplementowany**
> (taski 000003–000014): kompletny silnik reguł i AI w `core`, autorytatywne REST w
> `server`, grywalny frontend (hot-seat + vs AI, dźwięk, Undo/nowa gra) w `web`.
> Wszystkie REQ-001…019 i NFR-001…007 mają status *Zaimplementowane*.

## Zasady prowadzenia specyfikacji

- Aktualizuj specyfikację **wraz z każdą zmianą** systemu — ma wiernie odpowiadać
  bieżącej funkcjonalności.
- Nadawaj wymaganiom **stabilne identyfikatory** `REQ-XXX` (sekwencyjnie), aby
  taski i testy mogły się do nich odwoływać (traceability). **Nie zmieniaj
  znaczenia istniejącego ID** — przy istotnej zmianie dodaj nowe `REQ-...` lub
  oznacz stare jako wycofane.
- Przy wykryciu rozbieżności spec ↔ system **zapytaj użytkownika**, czy zmiana ma
  być wprowadzona w systemie, czy w specyfikacji (reguła spójności).

---

## 1. Przegląd systemu

- **Nazwa:** Webowe Warcaby (robocza; klasyczne 8×8).
- **Opis w jednym zdaniu:** Estetyczna, przeglądarkowa gra w klasyczne warcaby 8×8
  z trybami człowiek‑vs‑człowiek (lokalny hot‑seat) i człowiek‑vs‑AI (3 poziomy
  trudności), z oprawą wizualną i dźwiękową.
- **Użytkownicy / aktorzy:** dwóch graczy przy jednym urządzeniu (hot‑seat); jeden
  gracz grający z AI. Brak ról administracyjnych na MVP.
- **Stan implementacji:** **MVP zaimplementowany** (taski 000003–000014; pełny zestaw testów zielony).

### Wariant zasad (ustalenie kluczowe)
Implementujemy **klasyczne warcaby angielskie/amerykańskie (English/American
draughts) na planszy 8×8**:
- Gra toczy się wyłącznie na **ciemnych polach**.
- **Piony (zwykłe)** poruszają się i biją **tylko do przodu** po przekątnej.
- **Bicie jest obowiązkowe**; przy wielu możliwościach gracz wybiera dowolną
  (bez „reguły większościowej” znanej z wariantu międzynarodowego).
- **Damka** porusza się i bije po przekątnej **w obu kierunkach o jedno pole**
  („krótka” damka — reguły angielskie, nie „latająca”).

### Strony i motyw wizualny (ustalone)
- **Strony:** **Heban** (ciemne bierki) vs **Klon** (jasne bierki) — nazewnictwo
  spójne z motywem drewnianym. **Heban (ciemne) rozpoczyna** partię (REQ-008).
- **Motyw:** klasyczna **drewniana** plansza i bierki (ciepła paleta drewna:
  ciemny heban / jasny klon, ramka i pola w odcieniach drewna). Cel: elegancka,
  „analogowa” estetyka z płynnymi animacjami i dopasowaną warstwą dźwiękową.

## 2. Wymagania funkcjonalne

> Status: {Proponowane | Zaimplementowane | Wycofane}.

| ID | Opis wymagania | Status | Powiązane taski / testy |
|------|----------------|--------|--------------------------|
| REQ-001 | Plansza 8×8; gra na ciemnych polach; ustawienie startowe **12 vs 12** pionów na trzech najbliższych rzędach każdej strony. | **Zaimplementowane** | core: `createInitialBoard`/`createInitialState` (000003); testy `domain/board.test.ts`, `domain/state.test.ts` |
| REQ-002 | Ruch zwykłego piona: o **jedno pole po przekątnej do przodu** na pole puste. | **Zaimplementowane** | core: `legalMoves` (000004); testy `rules/moves.test.ts` |
| REQ-003 | Bicie pionem: **przeskok do przodu** nad sąsiednim pionem przeciwnika na puste pole bezpośrednio za nim; bity pion jest usuwany. | **Zaimplementowane** | core: `legalMoves`/`applyMove` (000004); testy `rules/moves.test.ts` |
| REQ-004 | **Bicie wielokrotne (łańcuch):** po biciu, jeśli ten sam pion może bić dalej, **musi** kontynuować w tej samej turze. | **Zaimplementowane** | core: `manCaptureMoves` DFS (000004); testy `rules/moves.test.ts`, `rules/moves.audit.test.ts` |
| REQ-005 | **Bicie obowiązkowe:** jeśli istnieje jakiekolwiek bicie, gracz musi wykonać bicie; wybór spośród dostępnych bić jest dowolny. | **Zaimplementowane** | core: `legalMoves` (000004); testy `rules/moves.test.ts`, `rules/moves.audit.test.ts` |
| REQ-006 | **Awans na damkę:** pion, który zatrzyma się na ostatnim (przeciwnym) rzędzie, zostaje damką; jeśli pion osiąga ostatni rząd ruchem bicia, awansuje i tura się kończy (bez dalszego bicia jako damka — reguła angielska). | **Zaimplementowane** | core: `applyMove` + terminacja łańcucha (000004); awansowana damka rusza jako damka (000005); testy `rules/moves.test.ts`, `rules/king.test.ts` |
| REQ-007 | **Ruch i bicie damki:** po przekątnej w **obu kierunkach o jedno pole**; bicie wielokrotne damką wg tych samych zasad łańcucha. | **Zaimplementowane** | core: `pieceDirections`/`legalMoves` — damka „krótka”, 4 kierunki, łańcuch ze zmianą kierunku (000005); testy `rules/king.test.ts` |
| REQ-008 | **Naprzemienność tur**; stroną rozpoczynającą jest **Heban (ciemne)**. | **Zaimplementowane** | strona startowa w `createInitialState` (000003); naprzemienność w `applyMove` (000004); testy `rules/moves.*test.ts` |
| REQ-009 | **Walidacja ruchów:** system generuje zbiór legalnych ruchów dla stanu i odrzuca ruchy nielegalne (z czytelnym sygnałem dla gracza). | **Zaimplementowane** | core: `legalMoves`/`applyMove`/`IllegalMoveError` (000004); API z walidacją i 400 (000008); UI dopuszcza tylko legalne cele, sygnał `illegal` (000010) |
| REQ-010 | **Warunki zwycięstwa:** gracz wygrywa, gdy przeciwnik nie ma pionów **lub** nie ma żadnego legalnego ruchu (zablokowany). Stan gry wskazuje zwycięzcę. | **Zaimplementowane** | core: `computeStatus` w `applyMove` (000006); testy `rules/status.test.ts` |
| REQ-011 | **Remis:** brak postępu przez **50 półruchów** bez bicia i bez ruchu zwykłego piona skutkuje remisem (bez reguły powtórzenia pozycji na MVP). | **Zaimplementowane** | core: `computeStatus` + `noProgressCounter` (próg `DRAW_NO_PROGRESS_PLIES=50`, 000006); testy `rules/status.test.ts` |
| REQ-012 | **Tryb człowiek vs człowiek (hot‑seat):** dwoje graczy na jednym urządzeniu, naprzemiennie, na tej samej planszy. | **Zaimplementowane** | web: `game/controller.ts` (selekcja, łańcuch, bicie obowiązkowe) + wejście mysz/dotyk/klawiatura (000010); test pełnej partii do rozstrzygnięcia |
| REQ-013 | **Tryb człowiek vs AI:** gracz wybiera stronę i **poziom trudności (3: łatwy / średni / trudny)**; AI wykonuje legalne ruchy automatycznie w swojej turze. | **Zaimplementowane** | silnik AI (000007) + tryb vs AI w UI: wybór strony/poziomu, `AiSession` + Web Worker, automatyczny ruch AI (000011, `web/game/ai-session.ts`) |
| REQ-014 | **Poziomy AI:** *łatwy* — ruch zasadniczo losowy spośród legalnych (z respektowaniem bicia obowiązkowego); *średni* — przeszukiwanie z ograniczoną głębokością i prostą funkcją oceny; *trudny* — głębsze przeszukiwanie (minimax + alfa‑beta) z lepszą oceną pozycji. AI liczona **w przeglądarce (Web Worker)**, by nie blokować UI (NFR‑001). | **Zaimplementowane** | core: `chooseMove` — Easy/Medium/Hard, negamax+α-β, PRNG (000007, ADR 0006); liczona w **Web Workerze** (`ai/ai.worker.ts`, `ai/worker-solver.ts`, 000011) — nieblokujące UI |
| REQ-015 | **Cofanie ruchu (Undo):** cofnięcie ostatniego ruchu. W trybie vs AI Undo przywraca stan sprzed ostatniego ruchu gracza (cofa parę: ruch AI + ruch gracza). | **Zaimplementowane** | web: `GameController` stos snapshotów + `undo` (H2H); `AiSession.undoToHuman` (para vs AI) (000013); testy `controller.undo.test.ts`, `ai-session.test.ts` |
| REQ-016 | **Nowa gra / restart:** rozpoczęcie nowej partii z wyborem trybu, strony i (dla AI) poziomu trudności. | **Zaimplementowane** | web: panel `#controls` + `newGame` (tryb/strona/poziom), przycisk i ekran końca „Nowa gra” (000011/000013) |
| REQ-017 | **Warstwa dźwiękowa:** odrębne efekty dla ruchu, bicia, awansu na damkę, zakończenia gry oraz sygnału ruchu nielegalnego; **globalne wyciszenie** i regulacja głośności; gra w pełni funkcjonalna bez dźwięku. | **Zaimplementowane** | web: `audio/sound.ts` (`SoundPlayer`, zdarzenia→dźwięk, mute/głośność trwałe w sesji) + Web Audio (`audio/web-audio-backend.ts`, 000012); odporne na brak/awarię audio (NFR-005); testy `audio/sound.test.ts` |
| REQ-018 | **Oprawa wizualna / UX:** podświetlenie wybranego piona i jego legalnych ruchów (oraz pól bicia), animacja ruchu i bicia, czytelny wskaźnik tury i statusu (trwa gra / wygrana / remis), spójny motyw graficzny planszy i bierek. | **Zaimplementowane** | render + wskaźnik (000009); podświetlenie selekcji/celów/bić + kursor (000010); animacje dopinane w 000014 |
| REQ-019 | **Responsywność i sterowanie:** obsługa myszy i dotyku; układ działający na ekranach desktop i mobile. | **Zaimplementowane** | skalowanie renderu (000009); sterowanie mysz/dotyk/klawiatura (000010); dopięcie mobile w 000014 |

_Zaimplementowane dotąd (silnik `core`): REQ-001 (000003); REQ-002/003/004/005/006/008/009 (000004); REQ-006(domknięcie)/007 — damka (000005); REQ-010/011 — koniec gry (000006). Silnik reguł kompletny. W toku: AI (REQ-013/014), server i web._

## 3. Wymagania niefunkcjonalne

| ID | Kategoria | Opis | Status |
|------|-----------|------|--------|
| NFR-001 | Wydajność | Ruch AI obliczany bez zauważalnego blokowania UI; cel czasu odpowiedzi dla poziomu „trudny” w granicach ~1–2 s na typowym sprzęcie (próg do potwierdzenia/strojenia). | **Zaimplementowane** (AI w Web Workerze; „trudny” na starcie ~0,7 s) |
| NFR-002 | Poprawność | Silnik reguł jest **czysty i deterministyczny** (ten sam stan → te same legalne ruchy/wynik), niezależny od warstwy UI. | **Zaimplementowane** (czysty `core`, deterministyczne AI na ziarnie) |
| NFR-003 | Testowalność | Reguły gry i AI pokryte testami jednostkowymi/funkcjonalnymi; logika oddzielona od renderu i wejścia. | **Zaimplementowane** (133 testy; logika web oddzielona od DOM — ADR 0007) |
| NFR-004 | UX / estetyka | Spójny motyw wizualny i płynne animacje (cel ~60 fps); czytelne stany gry. | **Zaimplementowane** (motyw drewniany, animacja ślizgu ruchu, wskaźnik/overlay) |
| NFR-005 | Dostępność | Wystarczający kontrast, możliwość gry bez dźwięku oraz **pełna obsługa klawiatury** (nawigacja po polach i wykonanie ruchu) — **w zakresie MVP**. | **Zaimplementowane** (klawiatura + kursor, focus-visible, gra bez dźwięku) |
| NFR-006 | Przenośność | Działa w aktualnych przeglądarkach (Chrome, Firefox, Safari, Edge) bez instalacji po stronie użytkownika. | **Zaimplementowane** (standardowe API przeglądarki; build Vite; układ responsywny) |
| NFR-007 | Prywatność | MVP nie zbiera danych osobowych ani nie utrwala partii na serwerze (brak kont, brak bazy danych). | **Zaimplementowane** (serwer bezstanowy, brak bazy/kont) |

## 4. Model danych / domena

Model domenowy (niezależny od UI; współdzielone typy między backendem a frontendem).

> **Zaimplementowany w `@warcaby/core`** (task 000003): `src/domain/types.ts` (typy),
> `src/domain/board.ts` (plansza i predykaty pól), `src/domain/state.ts` (stan
> startowy). Typy są **JSON-serializowalne** (REST + Web Worker). Reprezentacja
> planszy (siatka 8×8 z inwariantem „tylko ciemne pola”) i konwencje współrzędnych
> (`(row+col)` nieparzyste = pole grywalne; Heban na dole, Klon na górze): **ADR 0004**.
> Reguły ruchu/bicia pionów i kontrakt `applyMove` (`src/rules/moves.ts`, task 000004):
> `Move` jako jeden ruch z `captures[]`, walidacja przez `IllegalMoveError` — **ADR 0005**.

- **Color** — `Dark` | `Light` (kolory bierek; konkretna prezentacja w motywie).
- **PieceType** — `Man` (zwykły pion) | `King` (damka).
- **Piece** — `{ color: Color, type: PieceType }`.
- **Position** — współrzędne pola grywalnego (ciemnego) na planszy 8×8 (np. `{row, col}` 0–7).
- **Square** — pole planszy: puste lub zajęte przez `Piece` (tylko ciemne pola są grywalne).
- **Board** — rozkład bierek na planszy 8×8.
- **Move** — `{ from: Position, to: Position, captures: Position[], promotion: boolean }`
  (jeden krok lub pełna sekwencja bicia — do doprecyzowania reprezentacji w tasku silnika).
- **GameStatus** — `InProgress` | `Win(Color)` | `Draw`.
- **GameMode** — `HumanVsHuman` | `HumanVsAI`.
- **Difficulty** — `Easy` | `Medium` | `Hard`.
- **GameState** — `{ board, turn: Color, status: GameStatus, history: Move[], mode, difficulty?, noProgressCounter }`.

## 5. Interfejsy (API / UI / integracje)

### 5.1 UI (frontend)
- Jeden główny ekran gry: **plansza 8×8** + panel sterowania (**Nowa gra** z wyborem
  trybu/strony/poziomu, **Undo**, **wyciszenie/głośność**), **wskaźnik tury i statusu**.
- Interakcja: wybór własnej bierki → podświetlenie legalnych celów → wskazanie pola
  docelowego; wymuszanie bicia obowiązkowego; animacje ruchu/bicia; efekty dźwiękowe.

### 5.2 API (backend — bezstanowe, autorytatywne dla reguł)
Backend serwuje statyczny frontend i jest **autorytatywnym silnikiem reguł**. Stan
partii trzyma klient; serwer waliduje/stosuje ruchy (brak bazy danych na MVP).
**AI nie jest liczona na serwerze** — działa w przeglądarce (Web Worker, §5.3).
**Zaimplementowane (task 000008, Fastify):** walidacja schematu wejścia, 400 dla ruchu
nielegalnego/w zakończonej partii; testy integracyjne `server/routes.test.ts`.

- `POST /api/legal-moves` — wejście: `GameState`; wyjście: lista legalnych ruchów.
- `POST /api/apply-move` — wejście: `GameState` + `Move`; wyjście: nowy `GameState`
  lub błąd walidacji (ruch nielegalny). **Autorytatywne** źródło stanu po ruchu.
- `GET /healthz` — kontrola żywotności.

> Decyzja (ADR 0002): reguły są **autorytatywne na serwerze**; moduł `core` jest
> **współdzielony** i działa też w przeglądarce, gdzie zasila podpowiedzi legalnych
> ruchów w UI oraz przeszukiwanie AI.

### 5.3 AI w przeglądarce (Web Worker)
- AI (`core`) liczona w **Web Workerze**, by nie blokować renderu (NFR‑001).
- Wejście: `GameState` + `Difficulty`; wyjście: wybrany `Move`.
- Po wyborze ruchu klient potwierdza/stosuje go autorytatywnie przez `POST /api/apply-move`.

## 6. Model rozgrywki — przepływ tury (skrót)

1. Wyznacz legalne ruchy dla strony na ruchu (jeśli istnieje bicie → tylko bicia, REQ-005).
2. Gracz/AI wybiera ruch; przy biciu z możliwą kontynuacją — wymuś łańcuch (REQ-004).
3. Zastosuj ruch (usuń zbite bierki, ew. awans na damkę REQ-006).
4. Zaktualizuj licznik „braku postępu” (reset przy biciu/ruchu piona) — REQ-011.
5. Sprawdź warunki końca (REQ-010/011); jeśli gra trwa — zmień stronę (REQ-008).
6. Odtwórz odpowiedni dźwięk i animację (REQ-017/018).

## 7. Ograniczenia i założenia

- Wariant: **klasyczne warcaby 8×8** (angielskie); nie wariant międzynarodowy 10×10.
- Tryb wieloosobowy: **wyłącznie lokalny hot‑seat** (bez sieci) na MVP.
- Stack: **full‑stack TypeScript** (Node + Fastify, Vite, Vitest) — ADR
  [decisions/0001_wybor_stacku.md](decisions/0001_wybor_stacku.md).
- Środowisko: kontener Docker, agent non‑root bez prawa ręcznych instalacji (system/
  global i lokalnych); Node 22 + npm są w obrazie, a **zależności (`node_modules`)
  instaluje Docker na etapie budowy obrazu** (`npm ci`) i wystawia przez anonimowy
  wolumen (ADR 0003) — pełna odtwarzalność; zmiana zależności wymaga rebuildu z
  `--renew-anon-volumes`.
- Brak persystencji serwerowej i kont użytkowników na MVP.

## 8. Decyzje (rozstrzygnięte przy przeglądzie)

Wszystkie pytania z przeglądu zostały rozstrzygnięte przez użytkownika i wbudowane
w wymagania/architekturę:

- [x] **Próg remisu (REQ-011):** **50 półruchów** bez postępu → remis; **bez** reguły
      powtórzenia pozycji na MVP.
- [x] **Rozkład silnika reguł (§5.2):** reguły **autorytatywne na serwerze**; `core`
      współdzielony (działa też w kliencie). Szczegóły: ADR 0002.
- [x] **AI „trudny” (REQ-014/§5.3):** liczona **w przeglądarce (Web Worker)**;
      docelowa głębokość/limit czasu do strojenia w tasku AI (cel NFR‑001 ~1–2 s).
- [x] **Kolory i kto zaczyna (REQ-008):** strony **Heban** (ciemne) vs **Klon** (jasne);
      **Heban rozpoczyna**.
- [x] **Dostępność (NFR-005):** **pełna obsługa klawiatury w MVP**.
- [x] **Estetyka:** **motyw drewniany** (klasyczna plansza i bierki, ciepła paleta).
