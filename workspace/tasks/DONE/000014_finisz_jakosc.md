# 000014 — finisz: responsywność, dostępność, estetyka, smoke

- **ID:** 000014
- **Status:** DONE
- **Typ:** implementacyjny
- **Epik / task nadrzędny:** 000001
- **Powiązane wymagania:** NFR-004, NFR-005, NFR-006, REQ-018, REQ-019

## Cel / opis
Dopięcie jakości MVP: responsywność (desktop + mobile), dostępność (kontrast,
klawiatura), dopracowanie estetyki motywu drewnianego i animacji (~60 fps), oraz
testy typu smoke/e2e głównych ścieżek (H2H i vs AI do rozstrzygnięcia).

## Acceptance criteria
- [x] Układ działa na desktop i mobile (media query + skalowanie do kontenera) — REQ-019/NFR-006.
- [x] Kontrast i pełna obsługa klawiatury (`:focus-visible`, kursor, pominięcie kontrolek) — NFR-005.
- [x] Spójny motyw drewniany i animacja ślizgu ruchu (~60 fps, token) — NFR-004/REQ-018.
- [x] Smoke/e2e: pełna partia H2H i vs AI (Easy/Medium) dochodzą do zakończenia (`smoke.test.ts`).
- [x] Pełny zestaw testów projektu zielony (136/136).

## Powiązanie testów z kryteriami
| Acceptance criterion | Test(y) | REQ/NFR |
|----------------------|---------|---------|
| Pełna partia H2H i vs AI do końca | `web/smoke.test.ts` | REQ-012/013, NFR-006 |
| Odporność AI (błąd/ dispose / undo otwarcia) | `web/game/ai-session.test.ts` | NFR-001/005 |
| (render/animacja/responsywność/dostępność) | typecheck + build + recheck wieloagentowy | NFR-004/005 |

## Definition of Ready (DoR)
- [x] Zależy od 000009–000013. Acceptance criteria spisane.

## Definition of Done (DoD)
- [x] AC spełnione; **pełny zestaw testów zielony (136/136)**; typecheck i build OK;
      dokumentacja (spec NFR-001…007 + status MVP, architektura, CHANGELOG, README) spójna.
- [x] Kanban + lokalizacja = DONE; WORKLOG wyczyszczony.

## Wynik
Animacja ślizgu ruchu (rAF + token), media query mobile, `:focus-visible`, smoke H2H+vsAI.
**Adversarialna weryfikacja całej warstwy web** wykryła 8 realnych defektów odporności/
cyklu życia adapterów — wszystkie naprawione (try/catch w `maybePlayAi`, obsługa błędów
workera, `terminate`/`dispose` przy nowej grze, strażnik `undoToHuman`, auto-resume audio,
keydown pomijający kontrolki, animacja odporna na resize) i **potwierdzone re-checkiem
(8/8)**; dodano 3 testy regresyjne. Pełny zestaw 136/136 zielony.
