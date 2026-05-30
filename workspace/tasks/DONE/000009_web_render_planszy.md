# 000009 — web: render planszy (Canvas, motyw drewniany)

- **ID:** 000009
- **Status:** DONE
- **Typ:** implementacyjny
- **Epik / task nadrzędny:** 000001
- **Powiązane wymagania:** REQ-018, REQ-019, NFR-004
- **ADR:** [0007 — architektura web (warstwy testowalne, render Canvas, lokalny core)](../../decisions/0007_architektura_web.md)

## Cel / opis
Szkielet UI gry i render planszy 8×8 oraz bierek na Canvas 2D w **motywie drewnianym**
(Heban/Klon, ciepła paleta), z ustawieniem startowym z `core`. Wskaźnik tury/statusu.
Bez interakcji ruchu (to 000010).

## Acceptance criteria
- [x] Plansza 8×8 i bierki renderowane z `GameState` (`board-renderer.ts`, motyw drewno).
- [x] Czytelny wskaźnik tury i statusu gry (`ui/status.ts` → #status).
- [x] Render skaluje się do rozmiaru kontenera (DPR + ResizeObserver + CSS, REQ-019).
- [x] Testy jednostkowe logiki renderu: geometria (pole↔piksel), motyw, status.

## Powiązanie testów z kryteriami
| Acceptance criterion | Test(y) | REQ |
|----------------------|---------|-----|
| Mapowanie pole↔piksel, metryki | `web/render/geometry.test.ts` | REQ-018/019 |
| Motyw drewniany (pola/bierki/strony) | `web/render/theme.test.ts` | REQ-018 |
| Tekst tury/statusu | `web/ui/status.test.ts` | REQ-018 |

## Definition of Ready (DoR)
- [x] Zależy od 000002/000003. Acceptance criteria spisane.

## Definition of Done (DoD)
- [x] AC spełnione; **pełny zestaw testów zielony (97/97)**; typecheck i build OK;
      dokumentacja (spec REQ-018/019, architektura, ADR 0007, CHANGELOG, README).
- [x] Kanban + lokalizacja = DONE; WORKLOG wyczyszczony.

## Wynik
Architektura web (ADR 0007). `web/src/render/{geometry,theme,board-renderer}.ts`,
`ui/status.ts`, `main.ts` (bootstrap, DPR, ResizeObserver), `index.html` + `styles.css`
(motyw drewniany, responsywność). 10 testów czystej logiki; renderer/bootstrap przez
typecheck+build (bundle ~3,8 kB). 97/97 zielony.
