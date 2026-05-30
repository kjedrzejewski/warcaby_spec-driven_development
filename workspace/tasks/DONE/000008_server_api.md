# 000008 — server: autorytatywne REST API reguł

- **ID:** 000008
- **Status:** DONE
- **Typ:** implementacyjny
- **Epik / task nadrzędny:** 000001
- **Powiązane wymagania:** REQ-009, REQ-010, REQ-011, NFR-007

## Cel / opis
Wystawić w `server` (Fastify) autorytatywne, bezstanowe endpointy oparte o `core`:
`POST /api/legal-moves`, `POST /api/apply-move` (walidacja + nowy stan), `GET /healthz`.
Walidacja wejścia; brak persystencji (NFR-007). AI **nie** liczy się na serwerze (ADR 0002).

## Acceptance criteria
- [x] `POST /api/legal-moves` zwraca legalne ruchy dla przesłanego `GameState`.
- [x] `POST /api/apply-move` zwraca nowy `GameState` lub błąd walidacji (400) dla ruchu
      nielegalnego (REQ-009); status końca gry zgodny z `core` (REQ-010/011).
- [x] Walidacja schematu wejścia (JSON schema); 400 dla złego wejścia i ruchu nielegalnego.
- [x] Testy integracyjne (Fastify inject) dla każdego endpointu, w tym ścieżki błędów.

## Powiązanie testów z kryteriami
| Acceptance criterion | Test(y) | REQ |
|----------------------|---------|-----|
| /api/legal-moves | `server/routes.test.ts` | REQ-009 |
| /api/apply-move (nowy stan + status) | `server/routes.test.ts` | REQ-009/010/011 |
| Walidacja schematu / 400 | `server/routes.test.ts` (złe wejście, ruch nielegalny) | REQ-009 |

## Definition of Ready (DoR)
- [x] Zależy od 000004–000006 (reguły). Acceptance criteria spisane.

## Definition of Done (DoD)
- [x] AC spełnione; **pełny zestaw testów zielony (87/87)**; typecheck i build OK;
      dokumentacja (spec §5.2/REQ-009, architektura, CHANGELOG, README) zaktualizowana.
- [x] Kanban + lokalizacja = DONE; WORKLOG wyczyszczony.

## Wynik
`server/src/routes.ts`: `registerRulesRoutes` z `POST /api/legal-moves` i
`/api/apply-move` (core: legalMoves/applyMove; `IllegalMoveError` → 400), walidacja
schematu JSON wejścia; wpięte w `buildApp`. 5 testów integracyjnych (Fastify inject).
Bezstanowy, bez persystencji (NFR-007); AI nie na serwerze (ADR 0002). 87/87 zielony.
