# 0005 — Reprezentacja ruchu i sekwencji bić; kontrakt `applyMove`

- **ID:** 0005
- **Status:** Zaakceptowany
- **Data:** 2026-05-30
- **Powiązane:** REQ-002, REQ-003, REQ-004, REQ-005, REQ-006, REQ-008, REQ-009,
  NFR-002, task 000004, ADR 0002, ADR 0004

## Kontekst
Task 000004 wprowadza silnik ruchów zwykłych pionów: generację legalnych ruchów,
bicie obowiązkowe i łańcuchowe oraz stosowanie ruchu. Trzeba ustalić **reprezentację
ruchu** (zwłaszcza wielokrotnego bicia) oraz **kontrakt `applyMove`** — bo z nich
korzystają: walidacja (REQ-009), serwer (`/api/apply-move`, autorytatywny — ADR 0002),
AI (przeszukiwanie drzewa, 000007) i UI (podświetlenia, animacje, 000009+).

Siły: spec §4 definiuje `Move = {from, to, captures[], promotion}`; silnik ma być
czysty/deterministyczny (NFR-002) i JSON-serializowalny; reguła angielska wymaga, by
**bicie było tylko do przodu** (dla pionów), **obowiązkowe** i **łańcuchowe**
(wymuszona kontynuacja), a **awans pionem na ostatnim rzędzie kończył turę**
(REQ-006), w tym przerywał łańcuch bić.

## Rozważane opcje
1. **Łańcuch bić = jeden `Move`** (`from`, `to` = końcowe lądowanie, `captures[]` =
   wszystkie zbite, `promotion`). `applyMove` **niezależne od ścieżki**: usuwa bierkę
   z `from`, usuwa bierki z `captures`, stawia (ew. awansowaną) bierkę w `to`.
   - **Zalety:** zgodne ze spec §4; jeden ruch = jedna tura (naturalne dla historii,
     Undo, AI); efekt na planszy jednoznaczny niezależnie od kolejności skoków
     (pola pośrednie i tak są puste przed i po). Prosta walidacja przez równość ruchu.
   - **Wady:** pełna **ścieżka** pośrednich lądowań nie jest częścią `Move` — UI musi
     ją odtworzyć dla animacji (możliwe z `from` + `captures`, albo dodamy `path`
     później w tasku UI, bez zmiany semantyki silnika).
2. **Każdy skok osobnym `Move`**, tura złożona z wielu Move.
   - **Zalety:** prostsza pojedyncza generacja.
   - **Wady:** łamie „jedna tura = jeden ruch”; komplikuje wymuszanie kontynuacji,
     historię, Undo i AI; niezgodne ze spec §4.
3. **`Move` z jawną listą lądowań `path[]`** zamiast samych końców.
   - **Zalety:** ścieżka jawna (animacja).
   - **Wady:** redundancja względem `from`+`captures`; odbiega od spec §4; więcej
     stanu do walidacji i serializacji.

## Decyzja
**Opcja 1.** `Move = {from, to, captures: Position[], promotion: boolean}`; wielokrotne
bicie to **jeden** `Move`. `applyMove` jest **niezależne od ścieżki**. Generacja:
- **Bicie obowiązkowe (REQ-005):** jeśli dla strony na ruchu istnieje jakiekolwiek
  bicie, `legalMoves` zwraca **wyłącznie** bicia.
- **Łańcuch (REQ-004):** DFS po skokach; jeśli po skoku możliwy jest kolejny, krótszy
  wariant **nie** jest zwracany (wymuszona kontynuacja). Zbite bierki pozostają na
  planszy do końca ruchu (blokują lądowanie, nie można bić tej samej dwa razy); pole
  startowe traktowane jako puste.
- **Awans (REQ-006):** pion kończący ruch/bicie na ostatnim rzędzie ma `promotion=true`;
  awans **kończy** łańcuch (pion nie bije dalej jako damka — reguła angielska).
- **Walidacja (REQ-009):** `applyMove` przyjmuje tylko ruch obecny w `legalMoves`
  (równość po `from`,`to`,zbiór `captures`,`promotion`); w przeciwnym razie rzuca
  **`IllegalMoveError`** (serwer mapuje na błąd 400).
- **Tura (REQ-008):** po zastosowaniu ruchu strona zmienia się na przeciwną.
- **Licznik braku postępu (REQ-011):** reset przy biciu **lub** ruchu piona (w 000004
  zawsze 0); inkrement tylko przy bezbiciowym ruchu damki (pojawi się w 000005).
- **Status końca gry (REQ-010/011):** **nie** ustalany w `applyMove` (pozostaje
  `InProgress`); wykrywanie wygranej/remisu dochodzi w tasku 000006.

## Konsekwencje
- **Pozytywne:** spójne ze spec; czysty, deterministyczny, serializowalny model ruchu;
  jeden ruch = jedna tura (historia/Undo/AI proste); jednoznaczna walidacja.
- **Negatywne / koszty:** animacja wielokrotnego bicia w UI wymaga odtworzenia ścieżki
  pośrednich lądowań (z `from`+`captures`) lub późniejszego dodania pomocniczego
  `path` w tasku UI — bez zmiany semantyki silnika.
- **Wpływ na środowisko:** brak (decyzja czysto projektowa).
- **Wpływ na specyfikację/architekturę:** doprecyzowuje §4 (Move) i §5.2 (kontrakt
  apply-move: błąd przy ruchu nielegalnym); rejestr ADR w `02_architecture.md` §5.

## Aktualizacja (task 000006 — koniec gry)
`applyMove` ustala teraz **status końca gry** przez `computeStatus(state)` (zniesiona
deferencja z pierwotnej decyzji): strona na ruchu bez bierek lub bez legalnych ruchów
→ wygrana przeciwnika (REQ-010); `noProgressCounter >= 50` → remis (REQ-011);
**wygrana-przez-blokadę ma pierwszeństwo przed remisem**. Dodatkowo `applyMove`
**odmawia ruchu w zakończonej partii** (`isGameOver(state.status)` → `IllegalMoveError`).
Status liczony jest na stanie PO zmianie tury, więc perspektywa `state.turn` = strona,
która ma się ruszać po ruchu. Bez nowego ADR — to domknięcie kontraktu z tej decyzji.

## Aktualizacja (task 000005 — damka)
Ten sam model ruchu/bicia rozszerzono na **damkę** bez nowego ADR: `pieceDirections(piece)`
zwraca 4 przekątne dla damki (1 pole, „krótka” damka angielska) i kierunki „do przodu”
dla piona; ta sama DFS bić obsługuje łańcuch damką ze zmianą kierunku. Damka nie awansuje;
awans dotyczy wyłącznie pionów. Bicie obowiązkowe (REQ-005) jest wspólne dla pionów i damek.
