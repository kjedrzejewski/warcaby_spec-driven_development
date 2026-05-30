# 000003 — core: model domeny, plansza i ustawienie startowe

- **ID:** 000003
- **Status:** DONE
- **Typ:** implementacyjny
- **Epik / task nadrzędny:** 000001
- **Powiązane wymagania:** REQ-001, REQ-008, NFR-002, NFR-003
- **ADR:** [0004 — reprezentacja planszy i konwencje współrzędnych](../../decisions/0004_reprezentacja_planszy.md)

## Cel / opis
Zaimplementować w `core` typy domenowe (`Color`, `PieceType`, `Piece`, `Position`,
`Board`, `Move`, `GameStatus`, `GameMode`, `Difficulty`, `GameState`) oraz funkcję
budującą **stan początkowy** (plansza 8×8, 12 vs 12 na ciemnych polach, ruch Hebana).

## Acceptance criteria
- [x] Typy domenowe wg `01_specification.md` §4 zdefiniowane i wyeksportowane
      (`src/domain/types.ts`, re-eksport z `src/index.ts`).
- [x] `createInitialState()` zwraca poprawne ustawienie 12 vs 12 (REQ-001) z turą Hebana.
- [x] Reprezentacja planszy operuje wyłącznie na ciemnych polach (inwariant + `isPlayable`/
      `playablePositions`); brak zależności platformowych (izomorficzność, ADR 0002/0004).
- [x] Testy jednostkowe: liczność i pozycje bierek startowych, kolor strony na ruchu.

## Powiązanie testów z kryteriami
| Acceptance criterion | Test(y) | REQ |
|----------------------|---------|-----|
| Typy domenowe zdefiniowane/eksportowane | typecheck + `domain/*.test.ts` (importują z `index.js`) | §4 |
| Ustawienie startowe 12 vs 12, tura Hebana | `domain/state.test.ts`, `domain/board.test.ts` | REQ-001, REQ-008 |
| Reprezentacja tylko na ciemnych polach | `domain/board.test.ts` (inwariant + isPlayable) | REQ-001 |
| Liczność/pozycje/strona na ruchu | `domain/board.test.ts`, `domain/state.test.ts` | REQ-001/008 |

## Definition of Ready (DoR)
- [x] Acceptance criteria spisane; zależy od 000002 (scaffolding).

## Definition of Done (DoD)
- [x] AC spełnione; **pełny zestaw testów zielony (21/21)**; typecheck i build OK;
      dokumentacja zaktualizowana (spec REQ-001 → Zaimplementowane, architektura, ADR
      0004, CHANGELOG, README).
- [x] Kanban + lokalizacja = DONE; WORKLOG wyczyszczony.

## Wynik
Dodano model domeny w `@warcaby/core` (`src/domain/types.ts|board.ts|state.ts`,
re-eksport z `index.ts`) oraz ADR 0004 (reprezentacja planszy + konwencje
współrzędnych). `createInitialState()` daje 12 vs 12 na ciemnych polach z turą
Hebana. 18 nowych testów; pełny zestaw 21/21 zielony; typecheck i `npm run build` OK.
