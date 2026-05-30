# 000011 — web: tryb vs AI (Web Worker)

- **ID:** 000011
- **Status:** DONE
- **Typ:** implementacyjny
- **Epik / task nadrzędny:** 000001
- **Powiązane wymagania:** REQ-013, REQ-014, NFR-001

## Cel / opis
Tryb **człowiek vs AI**: wybór strony i poziomu trudności; AI z `core` liczona w
**Web Workerze** (§5.3), bez blokowania UI (NFR-001). Po wyborze ruchu AI — zatwierdzenie
przez `POST /api/apply-move`, animacja i aktualizacja stanu.

## Acceptance criteria
- [x] Wybór strony gracza i poziomu przy nowej grze (panel `#controls`, `main.ts`) — REQ-013.
- [x] AI rusza się automatycznie w swojej turze, ruchem z Web Workera (`AiSession` +
      `worker-solver`) — REQ-013/014.
- [x] UI nieblokowane podczas liczenia AI (worker + flaga „AI myśli”) — NFR-001.
- [x] Testy: sesja AI (mock/local solver), integracja wyboru ruchu, pełna partia vs AI.

## Powiązanie testów z kryteriami
| Acceptance criterion | Test(y) | REQ |
|----------------------|---------|-----|
| Solver zwraca legalny/deterministyczny ruch | `web/ai/solver.test.ts` | REQ-013/014 |
| AI gra automatycznie w swojej turze | `web/game/ai-session.test.ts` | REQ-013 |
| Flaga „myśli” / nieblokowanie | `web/game/ai-session.test.ts` | NFR-001 |
| Pełna partia vs AI do rozstrzygnięcia | `web/game/ai-session.test.ts` | REQ-013/014 |

## Definition of Ready (DoR)
- [x] Zależy od 000007 (AI) i 000010 (rozgrywka). Acceptance criteria spisane.

## Definition of Done (DoD)
- [x] AC spełnione; **pełny zestaw testów zielony (119/119)**; typecheck i build OK;
      dokumentacja (spec REQ-013/014/§5.3, CHANGELOG, README) zaktualizowana.
- [x] Kanban + lokalizacja = DONE; WORKLOG wyczyszczony.

## Wynik
`ai/solver.ts` (AiSolver + localSolver), `ai/ai.worker.ts` + `ai/worker-solver.ts`
(Web Worker), `game/ai-session.ts` (koordynacja, flaga „myśli”); panel trybu/strony/
poziomu w `index.html`/`main.ts`. 7 testów. 119/119 zielony. (Pełny restart/Undo: 000013.)
