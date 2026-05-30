# 000004 — core: ruchy i bicia zwykłych pionów

- **ID:** 000004
- **Status:** DONE
- **Typ:** implementacyjny
- **Epik / task nadrzędny:** 000001
- **Powiązane wymagania:** REQ-002, REQ-003, REQ-004, REQ-005, REQ-006 (awans pionów), REQ-008, REQ-009
- **ADR:** [0005 — reprezentacja ruchu i sekwencji bić](../../decisions/0005_reprezentacja_ruchu.md)

> **Doprecyzowanie zakresu:** awans piona na damkę (REQ-006) jest nieodłączny od
> poprawnych reguł piona (kończy łańcuch bić — REQ-004) i jest realizowany tutaj
> (`applyMove` tworzy damkę). **Ruch/bicie damki (REQ-007)** pozostaje w 000005 —
> do tego czasu `legalMoves` nie generuje ruchów damki (placeholder). Wykrywanie
> końca gry (REQ-010/011) pozostaje w 000006 (status pozostaje `InProgress`).

## Cel / opis
Generacja legalnych ruchów i bić dla zwykłych pionów: ruch o 1 pole po przekątnej do
przodu, bicie do przodu, **bicie obowiązkowe** (gdy istnieje — tylko bicia) i
**łańcuchowe** (wymuszona kontynuacja), naprzemienność tur i walidacja ruchu.

## Acceptance criteria
- [x] `legalMoves(state)` zwraca poprawne ruchy zwykłych pionów (REQ-002).
- [x] Bicie pionem do przodu z usunięciem bitej bierki (REQ-003).
- [x] Gdy istnieje bicie — generowane są **wyłącznie** bicia (REQ-005).
- [x] Bicie wielokrotne wymusza kontynuację tym samym pionem (REQ-004).
- [x] `applyMove` zmienia stronę na ruchu (REQ-008) i odrzuca ruch nielegalny (REQ-009).
- [x] Testy: przypadki brzegowe (krawędzie, brak ruchu, wybór spośród wielu bić).

## Powiązanie testów z kryteriami
| Acceptance criterion | Test(y) | REQ |
|----------------------|---------|-----|
| Ruch piona / krawędzie / kierunek | `rules/moves.test.ts` (ruch zwykłego piona) | REQ-002 |
| Bicie + usunięcie bierki | `rules/moves.test.ts` (bicie piona) | REQ-003 |
| Bicie obowiązkowe (tylko bicia) | `rules/moves.test.ts`, `rules/moves.audit.test.ts` | REQ-005 |
| Łańcuch / wymuszona kontynuacja | `rules/moves.test.ts`, `rules/moves.audit.test.ts` | REQ-004 |
| Awans pionów (ruch i bicie) | `rules/moves.test.ts` (awans na damkę) | REQ-006 |
| Zmiana tury / niemutowalność / licznik | `rules/moves.test.ts`, `rules/moves.audit.test.ts` | REQ-008/011 |
| Walidacja nielegalnych ruchów | `rules/moves.test.ts`, `rules/moves.audit.test.ts` | REQ-009 |
| Wybór spośród wielu bić | `rules/moves.test.ts` | REQ-005 |

## Definition of Ready (DoR)
- [x] Zależy od 000003 (model). Acceptance criteria spisane.

## Definition of Done (DoD)
- [x] AC spełnione; **pełny zestaw testów zielony (42/42)**; typecheck OK; dokumentacja
      zaktualizowana (spec REQ-002…009, architektura, ADR 0005, CHANGELOG, README).
- [x] Kanban + lokalizacja = DONE; WORKLOG wyczyszczony.

## Wynik
`src/rules/moves.ts`: `legalMoves`/`applyMove` dla pionów (ruch, bicie obowiązkowe i
łańcuchowe, awans, naprzemienność tur, walidacja `IllegalMoveError`); `cloneBoard` w
domenie. ADR 0005 (reprezentacja ruchu). 21 nowych testów (14 scenariuszowych +
7 audytowych). **Adversarialna weryfikacja wieloagentowa (Workflow): 0 potwierdzonych
błędów** z 14 znalezisk (reszta poza zakresem 000004 lub luki w testach — domknięte).
Pełny zestaw 42/42 zielony; typecheck OK.
