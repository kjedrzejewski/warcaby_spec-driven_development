# 000002 — Scaffolding monorepo (core/server/web + toolchain)

- **ID:** 000002
- **Status:** DONE
- **Typ:** infrastrukturalny
- **Epik / task nadrzędny:** 000001 (Inicjalizacja)
- **Powiązane wymagania:** NFR-003, NFR-006 (fundament pod resztę REQ)

## Cel / opis
Założyć monorepo (npm workspaces) z pakietami `core`, `server`, `web` zgodnie z
ADR 0001, skonfigurować TypeScript, Vitest, Vite (web), Fastify (server) i podstawowy
`GET /healthz`. (Zależności początkowo instalowano `npm install` lokalnie —
**skorygowane w 000015/ADR 0003** na instalację build-time `npm ci` przez Docker.)

## Acceptance criteria
- [ ] Struktura `packages/core`, `packages/server`, `packages/web` + root `package.json`
      z workspaces; `npm install` w `/workspace` przechodzi. ✅ (140 paczek, OK)
- [x] TypeScript skonfigurowany dla wszystkich pakietów; `core` budowalny i importowalny
      przez `server` i `web`. ✅ (`npm run typecheck` + `npm run build` zielone)
- [x] Vitest uruchamialny z roota (`npm test`) — przykładowy test w `core` przechodzi.
      ✅ (3/3 testy)
- [x] `server` startuje (Fastify) i odpowiada `200` na `GET /healthz`; serwuje statyk z `web`.
      ✅ (smoke: `/healthz` → 200 `{status:ok,core:pong}`; `/` → 200, serwuje web/dist)
- [x] `web` buduje się produkcyjnie (Vite) i startuje pod dev. ✅ (`vite build` OK)
- [x] README/skróty uruchomieniowe opisane (dev/test/build). ✅

## Powiązanie testów z kryteriami
| Acceptance criterion | Test(y) | REQ |
|----------------------|---------|-----|
| Vitest działa | `core` sanity test | NFR-003 |
| `/healthz` | test Fastify (inject) | NFR-006 |

## Definition of Ready (DoR)
- [x] Acceptance criteria spisane i weryfikowalne.
- [x] REQ/NFR wskazane; zakres jednoznaczny.
- [x] Brak potrzeby rebuildu (toolchain w obrazie).

## Definition of Done (DoD)
- [x] AC spełnione; pełny zestaw testów zielony (3/3).
- [x] `02_architecture.md` (struktura repo) i `CHANGELOG.md` zaktualizowane; spec bez zmian.
- [x] Kanban + lokalizacja pliku = DONE; WORKLOG wyczyszczony.

## Notatki / linki
- ADR: [../../decisions/0001_wybor_stacku.md](../../decisions/0001_wybor_stacku.md),
  [../../decisions/0002_rozklad_regul_i_ai.md](../../decisions/0002_rozklad_regul_i_ai.md)
