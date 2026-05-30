# Warcaby (webowe, 8×8)

Estetyczna, przeglądarkowa gra w **klasyczne warcaby 8×8** z trybami
człowiek‑vs‑człowiek (hot‑seat) i człowiek‑vs‑AI (3 poziomy), z oprawą wizualną i
dźwiękową. Dokumentacja produktu: [`01_specification.md`](01_specification.md),
architektura: [`02_architecture.md`](02_architecture.md), decyzje: [`decisions/`](decisions/).

## Stack

Full‑stack **TypeScript** (monorepo, npm workspaces) — ADR
[0001](decisions/0001_wybor_stacku.md) / [0002](decisions/0002_rozklad_regul_i_ai.md):

- **`packages/core`** — izomorficzny silnik reguł i AI (Node + przeglądarka).
- **`packages/server`** — Fastify: autorytatywne REST reguł + serwowanie frontendu.
- **`packages/web`** — Vite + TS: render Canvas, Web Audio, UI.

## Wymagania środowiska

Node 22 + npm są w obrazie kontenera. **Zależności (`node_modules`) instaluje Docker
na etapie budowy obrazu** (`npm ci`, ADR [0003](decisions/0003_zaleznosci_przez_docker.md))
i wystawia przez anonimowy wolumen — **nie uruchamiaj `npm install` w kontenerze**
(pełna odtwarzalność). Zmiana zależności = edycja `package.json`/lockfile + linii
`COPY` w `docker/dev/Dockerfile`, a następnie prośba o rebuild do człowieka:

```bash
cd docker/dev && docker compose up -d --build --force-recreate --renew-anon-volumes
```

## Skróty

```bash
# UWAGA: NIE uruchamiaj `npm install` — zależności są z obrazu (ADR 0003).
npm test           # pełny zestaw testów (Vitest) dla wszystkich pakietów
npm run typecheck  # kontrola typów
npm run build      # build core + web + server
npm run dev:server # backend (Fastify) na :3000
npm run dev:web    # frontend (Vite) na :5173 (proxy /api, /healthz -> :3000)
npm start          # uruchom zbudowany backend (serwuje też web/dist)
```

## Status

W budowie wg backlogu na tablicy [`03_kanban_board.md`](03_kanban_board.md)
(taski `tasks/`). Zrealizowane: inicjalizacja (000001), scaffolding monorepo (000002),
model domeny + ustawienie startowe w `core` (000003, REQ-001), reguły ruchu i bicia
pionów w `core` (000004, REQ-002/003/004/005/006/008/009), damka (000005, REQ-006/007),
koniec gry — wygrana/remis (000006, REQ-010/011), AI 3 poziomy (000007, REQ-013/014),
autorytatywne REST API reguł (000008), render planszy na Canvas (000009), rozgrywka
hot-seat z pełną obsługą klawiatury (000010), tryb vs AI w Web Workerze (000011),
warstwa dźwiękowa Web Audio (000012), Undo + nowa gra + ekran końca (000013), finisz
jakościowy: animacje, responsywność, dostępność, smoke/e2e (000014). **MVP ukończony —
cały backlog 000001–000015 zrealizowany; 136 testów zielonych.**
