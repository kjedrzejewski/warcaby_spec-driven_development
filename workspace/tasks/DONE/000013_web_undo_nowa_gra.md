# 000013 — web: Undo, nowa gra, wskaźnik statusu

- **ID:** 000013
- **Status:** DONE
- **Typ:** implementacyjny
- **Epik / task nadrzędny:** 000001
- **Powiązane wymagania:** REQ-015, REQ-016, REQ-010, REQ-011

## Cel / opis
Cofanie ruchu (Undo) oraz nowa gra/restart z wyborem trybu/strony/poziomu, a także
finalny, czytelny komunikat zakończenia (wygrana/remis). W trybie vs AI Undo cofa
parę ruchów (AI + gracza), przywracając pozycję sprzed ruchu gracza.

## Acceptance criteria
- [x] Undo cofa ostatni ruch (H2H) / parę ruchów (vs AI: `undoToHuman`) — REQ-015.
- [x] Nowa gra/restart z wyborem trybu/strony/poziomu (panel + przycisk + ekran końca).
- [x] Czytelny ekran zakończenia (overlay „Wygrana — …”/„Remis” + „Nowa gra”) — REQ-010/011.
- [x] Testy logiki Undo (snapshot/historia) i resetu gry.

## Powiązanie testów z kryteriami
| Acceptance criterion | Test(y) | REQ |
|----------------------|---------|-----|
| Undo H2H (snapshot, bicie) + reset | `web/game/controller.undo.test.ts` | REQ-015 |
| Pair-undo vs AI | `web/game/ai-session.test.ts` (undoToHuman) | REQ-015 |

## Definition of Ready (DoR)
- [x] Zależy od 000010/000011. Acceptance criteria spisane.

## Definition of Done (DoD)
- [x] AC spełnione; **pełny zestaw testów zielony (130/130)**; typecheck i build OK;
      dokumentacja (spec REQ-015/016, CHANGELOG, README) zaktualizowana.
- [x] Kanban + lokalizacja = DONE; WORKLOG wyczyszczony.

## Wynik
`GameController` stos cofania (`undo`/`canUndo`, snapshoty), `AiSession.undoToHuman`
(para vs AI), przycisk „Cofnij” (wyłączany gdy brak/AI liczy), overlay końca + „Nowa gra”.
5 nowych testów. 130/130 zielony.
