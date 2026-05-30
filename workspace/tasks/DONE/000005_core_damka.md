# 000005 — core: damka (awans, ruch, bicie)

- **ID:** 000005
- **Status:** DONE
- **Typ:** implementacyjny
- **Epik / task nadrzędny:** 000001
- **Powiązane wymagania:** REQ-006 (awans — domknięcie/testy), REQ-007 (ruch i bicie damki)

> **Uwaga zakresowa:** mechanika awansu pionów (REQ-006) jest już zaimplementowana w
> 000004 (`applyMove` tworzy damkę, awans przez bicie kończy łańcuch). Tu domykamy
> REQ-006 testami „awansowana damka faktycznie rusza się jako damka” oraz dodajemy
> **ruch i bicie damki** (REQ-007): wszystkie 4 kierunki po przekątnej o 1 pole,
> łańcuch bić ze zmianą kierunku, brak awansu damki. Bicie obowiązkowe obejmuje teraz
> wspólnie piony i damki.

## Cel / opis
Awans piona na damkę po dotarciu na ostatni rząd (z zasadą zakończenia tury, gdy
awans nastąpił ruchem bicia) oraz ruch i bicie damki po przekątnej w obu kierunkach
o jedno pole (damka „krótka”, reguły angielskie), z biciem łańcuchowym.

## Acceptance criteria
- [x] Awans na damkę na ostatnim rzędzie; awans w wyniku bicia kończy turę (REQ-006)
      — z 000004; tu domknięte testem „awansowana damka rusza jako damka”.
- [x] Damka rusza się i bije w obu kierunkach o 1 pole (REQ-007) — `pieceDirections`.
- [x] Bicie wielokrotne damką wg zasad łańcucha (ze zmianą kierunku; pętla → start).
- [x] Testy: ruchy/bicia damki (4 kierunki), łańcuch damką, mieszane bicie obowiązkowe,
      brak awansu damki, inkrement licznika braku postępu.

## Powiązanie testów z kryteriami
| Acceptance criterion | Test(y) | REQ |
|----------------------|---------|-----|
| Ruch damki (4 kierunki, też wstecz) | `rules/king.test.ts` (ruch damki) | REQ-007 |
| Bicie damki (też wstecz, wybór) | `rules/king.test.ts` (bicie damki) | REQ-007 |
| Łańcuch damką (zmiana kierunku, pętla→start) | `rules/king.test.ts` | REQ-007 |
| Awansowana damka rusza jako damka | `rules/king.test.ts` (awans→damka) | REQ-006 |
| Mieszane bicie obowiązkowe (pion+damka) | `rules/king.test.ts` | REQ-005 |
| Licznik braku postępu (ruch damki) | `rules/king.test.ts` | REQ-011 |

## Definition of Ready (DoR)
- [x] Zależy od 000004. Acceptance criteria spisane.

## Definition of Done (DoD)
- [x] AC spełnione; **pełny zestaw testów zielony (53/53)**; typecheck OK; dokumentacja
      zaktualizowana (spec REQ-006/007, architektura, ADR 0005 nota, CHANGELOG, README).
- [x] Kanban + lokalizacja = DONE; WORKLOG wyczyszczony.

## Wynik
Uogólniono `src/rules/moves.ts` na typ bierki (`pieceDirections`): damka „krótka”
(4 kierunki, 1 pole), łańcuch ze zmianą kierunku, bez awansu; bicie obowiązkowe
wspólne dla pionów i damek. 11 nowych testów (w tym bicie w pętli z powrotem na pole
startowe). **Adversarialna weryfikacja wieloagentowa: 0 potwierdzonych błędów** z 5
znalezisk. Pełny zestaw 53/53 zielony; typecheck OK.
