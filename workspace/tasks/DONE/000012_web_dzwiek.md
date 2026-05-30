# 000012 — web: warstwa dźwiękowa (Web Audio)

- **ID:** 000012
- **Status:** DONE
- **Typ:** implementacyjny
- **Epik / task nadrzędny:** 000001
- **Powiązane wymagania:** REQ-017, NFR-005

## Cel / opis
Warstwa dźwiękowa przez Web Audio API: odrębne efekty dla ruchu, bicia, awansu na
damkę, zakończenia gry i sygnału ruchu nielegalnego; **globalne wyciszenie** i
regulacja głośności. Gra w pełni funkcjonalna bez dźwięku (NFR-005).

## Acceptance criteria
- [x] Efekty dźwiękowe wyzwalane przy zdarzeniach (move/capture/promote/win/draw/illegal).
- [x] Wyciszenie/głośność (przyciski + suwak), preferencja zapamiętana w `sessionStorage`.
- [x] Brak/awaria dźwięku nie blokuje rozgrywki (try/catch; NFR-005).
- [x] Testy logiki wyzwalania/wyciszenia z mockowanym backendem.

## Powiązanie testów z kryteriami
| Acceptance criterion | Test(y) | REQ |
|----------------------|---------|-----|
| Mapowanie zdarzenie→dźwięk | `web/audio/sound.test.ts` | REQ-017 |
| Wyciszenie / głośność / trwałość | `web/audio/sound.test.ts` | REQ-017 |
| Odporność na awarię audio | `web/audio/sound.test.ts` | NFR-005 |

## Definition of Ready (DoR)
- [x] Zależy od 000010 (zdarzenia rozgrywki). Acceptance criteria spisane.

## Definition of Done (DoD)
- [x] AC spełnione; **pełny zestaw testów zielony (125/125)**; typecheck i build OK;
      dokumentacja (spec REQ-017, CHANGELOG, README) zaktualizowana.
- [x] Kanban + lokalizacja = DONE; WORKLOG wyczyszczony.

## Wynik
`audio/sound.ts` (`SoundPlayer`, wstrzykiwany backend+magazyn, mute/głośność, odporność),
`audio/web-audio-backend.ts` (syntezowane tony). Kontroler emituje zdarzenia (gracz+AI)
→ `sound.handle`. Kontrolki mute/głośność w UI. 6 testów. 125/125 zielony.
