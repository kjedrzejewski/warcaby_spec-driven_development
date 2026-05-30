# 000010 — web: rozgrywka hot-seat (interakcja, H2H)

- **ID:** 000010
- **Status:** DONE
- **Typ:** implementacyjny
- **Epik / task nadrzędny:** 000001
- **Powiązane wymagania:** REQ-012, REQ-009, REQ-018, REQ-019, NFR-005

## Cel / opis
Pełna rozgrywka **człowiek vs człowiek (hot-seat)**: wybór bierki, podświetlenie
legalnych ruchów/pól bicia, wykonanie ruchu, wymuszanie bicia obowiązkowego i
łańcucha, animacje ruchu/bicia. Sterowanie **myszą, dotykiem i klawiaturą** (NFR-005).
Ruchy zatwierdzane autorytatywnie przez `POST /api/apply-move`.

## Acceptance criteria
- [x] Wybór własnej bierki podświetla legalne cele i pola bicia (`getHighlights`) — REQ-018.
- [x] Legalny ruch aktualizuje stan; nielegalny odrzucany (selekcja tylko bierek z ruchami,
      tylko dozwolone cele, sygnał `illegal`) — REQ-009.
- [x] Bicie obowiązkowe i łańcuch wymuszane w UI (krok-po-kroku po polach lądowania).
- [x] Pełna obsługa klawiatury: kursor strzałkami + Enter/Spacja (`input/keyboard.ts`) — NFR-005.
- [x] Tryb H2H grywalny do rozstrzygnięcia — test pełnej partii przez `clickAt` (REQ-012).
- [x] Testy logiki interakcji (selekcja/cele/bicie/łańcuch/zdarzenia).

## Powiązanie testów z kryteriami
| Acceptance criterion | Test(y) | REQ |
|----------------------|---------|-----|
| Selekcja + legalne cele/bicia | `web/game/controller.test.ts` | REQ-018 |
| Bicie obowiązkowe / łańcuch krok-po-kroku | `web/game/controller.test.ts` | REQ-004/005 |
| Odrzucenie nielegalnego (illegal) | `web/game/controller.test.ts` | REQ-009 |
| Klawiatura (kursor/akcja) | `web/input/keyboard.test.ts` | NFR-005 |
| Mysz/dotyk → pole | `web/input/pointer.test.ts` | REQ-019 |
| Pełna partia H2H do końca | `web/game/controller.test.ts` | REQ-012 |

## Definition of Ready (DoR)
- [x] Zależy od 000008 (API) i 000009 (render). Acceptance criteria spisane.

## Definition of Done (DoD)
- [x] AC spełnione; **pełny zestaw testów zielony (112/112)**; typecheck i build OK;
      dokumentacja (spec REQ-012/009/018/019, CHANGELOG, README) zaktualizowana.
- [x] Kanban + lokalizacja = DONE; WORKLOG wyczyszczony.

## Wynik
`GameController` (selekcja, podświetlenia, łańcuch krok-po-kroku, bicie obowiązkowe,
zdarzenia), `move-applier` (lokalny core), `input/{keyboard,pointer}.ts`, render z
podświetleniami + kursorem; `main.ts` spina wejście. 15 nowych testów (w tym pełna
partia). 112/112 zielony.
