# 000006 — core: warunki zakończenia gry (wygrana / remis)

- **ID:** 000006
- **Status:** DONE
- **Typ:** implementacyjny
- **Epik / task nadrzędny:** 000001
- **Powiązane wymagania:** REQ-010, REQ-011

## Cel / opis
Wykrywanie końca gry: wygrana, gdy przeciwnik nie ma bierek lub legalnego ruchu
(zablokowany); remis przy **50 półruchach** bez postępu (bez bicia i bez ruchu
zwykłego piona). Aktualizacja `GameStatus` i licznika braku postępu w `applyMove`.

## Acceptance criteria
- [x] Wygrana po wyczerpaniu bierek przeciwnika (REQ-010).
- [x] Wygrana po zablokowaniu (brak legalnych ruchów) przeciwnika (REQ-010).
- [x] Remis po 50 półruchach bez postępu; licznik resetowany przy biciu/ruchu piona (REQ-011).
- [x] Testy: każdy z trzech warunków + reset licznika (+ pierwszeństwo blokady, strażnik, symetria).

## Powiązanie testów z kryteriami
| Acceptance criterion | Test(y) | REQ |
|----------------------|---------|-----|
| Wygrana — brak bierek | `rules/status.test.ts` (computeStatus + applyMove + symetria) | REQ-010 |
| Wygrana — blokada | `rules/status.test.ts` (blokada, izolacja od braku bierek) | REQ-010 |
| Remis po 50 + reset/inkrement licznika | `rules/status.test.ts` (remis, reset, ciągłość) | REQ-011 |
| Pierwszeństwo blokady, strażnik partii | `rules/status.test.ts` | REQ-010 |

## Definition of Ready (DoR)
- [x] Zależy od 000004/000005. Acceptance criteria spisane.

## Definition of Done (DoD)
- [x] AC spełnione; **pełny zestaw testów zielony (68/68)**; typecheck OK; dokumentacja
      zaktualizowana (spec REQ-010/011, architektura, ADR 0005 nota, CHANGELOG, README).
- [x] Kanban + lokalizacja = DONE; WORKLOG wyczyszczony.

## Wynik
`computeStatus(state)` + `DRAW_NO_PROGRESS_PLIES=50` w `rules/moves.ts`, wpięte w
`applyMove` (status liczony po zmianie tury; blokada > remis); `applyMove` odmawia
ruchu w zakończonej partii; `isGameOver` w domenie. 15 nowych testów. **Adversarialna
weryfikacja wieloagentowa: 0 potwierdzonych błędów** z 6 znalezisk. Pełny zestaw
68/68 zielony; typecheck OK. **Silnik reguł `core` kompletny.**
