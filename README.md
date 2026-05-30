# Środowisko SDD dla Claude Code (Docker) + przykładowa gra

To repozytorium jest **dwiema rzeczami naraz**:

1. **Powtarzalne środowisko pracy** z [Claude Code](https://docs.anthropic.com/en/docs/claude-code)
   w paradygmacie **spec-driven development (SDD)** — skonteneryzowany (Docker)
   warsztat, do którego podpinasz się z VS Code, z jawną, ponumerowaną **pętlą SDD**,
   której agent przestrzega przy każdej zmianie.
2. **Działający dowód tej metodyki** — kompletna, grywalna gra w **warcaby**,
   zbudowana od zera przez agenta dokładnie według tej pętli i **wdrożona na Railway**.

> 🎮 **Demo na żywo:** https://warcaby-production.up.railway.app
> Kod gry: [`workspace/`](workspace/) · proces jej powstania: tablica
> [`workspace/03_kanban_board.md`](workspace/03_kanban_board.md) i taski [`workspace/tasks/DONE/`](workspace/tasks/DONE/).

Innymi słowy: `workspace/` to **nie pusty szablon** — to realny projekt doprowadzony
do MVP. Sam scaffold środowiska jest **niezależny od stacku** (generuje go
[`sdd.prompt.md`](sdd.prompt.md)); akurat w tym repo został już użyty do zbudowania
warcabów. Chcesz zacząć własny projekt na czysto? Patrz [„Użycie do własnego
projektu"](#użycie-do-własnego-projektu).

## Co tu znajdziesz

| Warstwa | Gdzie | Co to |
|---------|-------|-------|
| **Środowisko SDD** (reużywalne) | [`sdd.prompt.md`](sdd.prompt.md), [`docker/dev/`](docker/dev/), [`AGENTS.md`](AGENTS.md), [`workspace/AGENTS.md`](workspace/AGENTS.md) | Kontener z Claude Code + metodyka (pętla SDD, kanban, ADR, traceability). |
| **Przykładowy projekt** (warcaby) | [`workspace/`](workspace/) | Pełna gra: silnik reguł + AI, serwer, frontend; specyfikacja, architektura, ADR-y, taski. |
| **Wdrożenie produkcyjne** | [`docker/prod/`](docker/prod/), [`railway.json`](railway.json), [`deploy-railway.sh`](deploy-railway.sh) | Osobny, czysto-uruchomieniowy obraz gry + deploy na Railway jedną komendą. |

## Przykładowy projekt: warcaby (8×8)

Estetyczna, przeglądarkowa gra w **klasyczne warcaby angielskie/amerykańskie na
planszy 8×8** — tryby **człowiek-vs-człowiek** (hot-seat) i **człowiek-vs-AI**
(3 poziomy trudności), z oprawą wizualną (Canvas, animacje) i dźwiękową (Web Audio),
cofaniem ruchu i nową grą. **MVP ukończony** (cały backlog 000001–000015, **136 testów
zielonych**). Szczegóły: [`workspace/README.md`](workspace/README.md).

Stack — full-stack **TypeScript**, monorepo (npm workspaces):

- **`workspace/packages/core`** — izomorficzny silnik reguł i AI (Node + przeglądarka).
- **`workspace/packages/server`** — Fastify: autorytatywne REST reguł + serwowanie frontendu.
- **`workspace/packages/web`** — Vite + TS: render Canvas, Web Audio, UI.

Kluczowe decyzje udokumentowane jako ADR w [`workspace/decisions/`](workspace/decisions/)
(wybór stacku, rozkład reguł/AI, zależności przez Docker, reprezentacja planszy/ruchu,
podejście AI, architektura web).

## Jak to działa (model uruchomieniowy środowiska)

- **Człowiek** jest właścicielem cyklu życia kontenera: `build` / `up` / `rebuild`.
- **Agent** (Claude Code) działa *wewnątrz* kontenera jako "gość" i ma **zakaz
  instalowania czegokolwiek**. Aby zmienić środowisko, edytuje bind-mountowane
  pliki dockerowe (i manifesty zależności) i **prosi człowieka o rebuild** — zależności
  wchodzą wyłącznie przez **build obrazu** (`npm ci`), nigdy przez `npm install` w żywym
  kontenerze. Powód: **pełna odtwarzalność** środowiska (patrz [ADR 0003](workspace/decisions/0003_zaleznosci_przez_docker.md)).
- Node.js w obrazie jest **dla Claude Code i jako toolchain stacku** — nie jest
  pozwoleniem na doraźne instalacje (egzekwują to non-root bez sudo + offline-npm).
- Podłączenie odbywa się przez **VS Code → Dev Containers → "Attach to running
  container"** (NIE "Reopen in Container"; w repo celowo nie ma `devcontainer.json`).
- Z Claude Code korzystasz **przede wszystkim przez jego wtyczkę do VS Code**
  (rozszerzenie Claude Code) uruchomioną *wewnątrz* podpiętego kontenera; wtyczka
  wywołuje wbudowany w obraz `claude` (CLI w terminalu też działa). Logowanie jest
  **trwałe niezależnie od sposobu** — przeżywa rebuild dzięki `.claude-home/`.

## Układ katalogów

```text
.
├── README.md                  # ten plik — punkt wejścia
├── sdd.prompt.md              # generator środowiska SDD (źródło scaffoldu, stackowo-neutralny)
├── AGENTS.md                  # utrzymanie środowiska (dla CZŁOWIEKA, na hoście)
├── .gitignore
├── .dockerignore              # wspólny dla obu buildów (kontekst = korzeń repo)
├── railway.json               # konfiguracja Railway (dockerfilePath -> docker/prod/Dockerfile)
├── deploy-railway.sh          # deploy/aktualizacja gry na Railway (railway up)
├── docker/                    # WSZYSTKIE pliki dockerowe — podfoldery per use case
│   ├── dev/                   # ŚRODOWISKO SDD (praca agenta); bind-mount -> /docker
│   │   ├── Dockerfile         # Node.js LTS + Claude Code + git (non-root); build-time deps
│   │   ├── docker-compose.yml # długożyjący kontener, bind-mounty, anon-wolumen node_modules
│   │   └── .env.example       # opcjonalne zmienne (skopiuj do docker/dev/.env)
│   └── prod/                  # OBRAZ PRODUKCYJNY gry (deploy, np. Railway)
│       └── Dockerfile         # multi-stage: build (npm ci+build) -> runtime (Fastify: web/dist + REST)
├── workspace/                 # bind-mount -> /workspace (working_dir agenta); PRZYKŁADOWY PROJEKT (warcaby)
│   ├── README.md              # opis gry, stack, skróty komend
│   ├── AGENTS.md              # reguły środowiska + PĘTLA SDD (dla AGENTA w kontenerze)
│   ├── 00_project_charter.md  # zasady SDD, DoD/DoR, słownik pojęć
│   ├── 01_specification.md    # specyfikacja gry (REQ-001…019, NFR-001…007 — Zaimplementowane)
│   ├── 02_architecture.md     # architektura i stack (TypeScript monorepo)
│   ├── 03_kanban_board.md     # TO DO / IN PROGRESS / DONE (backlog zrealizowany)
│   ├── CHANGELOG.md           # kuratorowana historia zmian systemu
│   ├── WORKLOG.md             # dziennik aktywnego taska (pamięć robocza; pusty po DONE)
│   ├── packages/              # monorepo: core (silnik+AI), server (Fastify), web (Vite/Canvas)
│   ├── tasks/                 # taski; lokalizacja pliku = status na kanbanie
│   │   ├── _TEMPLATE.md        #   szablon taska
│   │   ├── TO_DO/             #   (puste — backlog zrealizowany)
│   │   ├── IN_PROGRESS/       #   limit WIP: maks. 1 task naraz (puste)
│   │   └── DONE/              #   000001…000015 — pełna ścieżka powstania gry
│   └── decisions/             # Architecture Decision Records (ADR 0001–0007 + szablon)
└── .claude-home/              # TRWAŁA sesja Claude Code; bind-mount -> /home/node/.claude
    └── .gitkeep               # (zawartość gitignore'owana — zawiera credentiale)
```

## Punkty montowania (host → kontener)

| Host           | Kontener             | Rola                                            |
|----------------|----------------------|-------------------------------------------------|
| `workspace/`   | `/workspace`         | Pliki projektowe SDD; `working_dir` agenta.     |
| `docker/dev/`  | `/docker`            | Pliki dockerowe (dev) — jedyny sposób zmiany środowiska. |
| `.claude-home/`| `/home/node/.claude` | Trwała sesja/credentiale Claude Code (przeżywa rebuild). |

## Szybki start (środowisko + Claude Code)

1. (Opcjonalnie) `cp docker/dev/.env.example docker/dev/.env` i uzupełnij zmienne.
2. `cd docker/dev && docker compose up -d --build` — zbuduj i uruchom kontener (status "Up").
3. W VS Code: **Dev Containers → Attach to running container →** `sdd-workspace`.
4. W podpiętym oknie kontenera zainstaluj/uruchom **wtyczkę Claude Code dla VS Code**
   (działa wewnątrz kontenera i wywołuje wbudowany `claude`). Zaloguj się raz —
   logowanie utrwala się w `.claude-home/` i przeżywa rebuild (to samo dotyczy
   logowania z CLI `claude` w terminalu). Po rebuildzie wtyczka może się
   doinstalować ponownie, ale **zalogowanie zostaje**.
5. Otwórz folder `/workspace` i pracuj zgodnie z
   [workspace/AGENTS.md](workspace/AGENTS.md) (reguły + pętla SDD).

## Uruchomienie przykładowej gry lokalnie

### A) Najprościej — z Dockera (obraz produkcyjny)

Samodzielny, czysto-uruchomieniowy obraz gry — **bez** dev-kontenera, VS Code i Claude
Code. Wystarczy Docker. Buduj **z korzenia repo** (taki jest `build.context`):

```bash
# 1. Zbuduj obraz gry (multi-stage: npm ci + build -> chudy runtime)
docker build -f docker/prod/Dockerfile -t warcaby .

# 2. Uruchom (serwer Fastify serwuje frontend web/dist + REST reguł)
docker run --rm -p 3000:3000 warcaby

# 3. Otwórz w przeglądarce
#    http://localhost:3000        (gra)
#    http://localhost:3000/healthz (healthcheck -> {"status":"ok", ...})
```

Port w kontenerze to **3000** (`ENV PORT`); aby wystawić na innym porcie hosta, zmień
mapowanie, np. `-p 8080:3000`. To dokładnie ten obraz, który leci na Railway
(`railway.json` → `docker/prod/Dockerfile`).

### B) W środowisku SDD (dev-kontener) — z hot-reloadem

Wewnątrz podpiętego dev-kontenera, w `/workspace` (zależności są **z obrazu** — nie
uruchamiaj `npm install`):

```bash
npm test            # pełny zestaw testów (Vitest), 136 zielonych
npm run dev:server  # backend Fastify na :3000 (REST reguł + /healthz)
npm run dev:web     # frontend Vite na :5173 (proxy /api, /healthz -> :3000)
npm start           # zbudowany backend serwujący też web/dist
```

Porty `3000` (server) i `5173` (Vite) są przebite na host w
[`docker/dev/docker-compose.yml`](docker/dev/docker-compose.yml).

### C) Deploy na Railway

Wersję produkcyjną wdrożysz (lub zaktualizujesz) jedną komendą — patrz
[„Deploy produkcyjny"](AGENTS.md#deploy-produkcyjny-railway) w `AGENTS.md`:

```bash
./deploy-railway.sh   # wymaga: railway login + railway link (projekt "warcaby")
```

## Użycie do własnego projektu

Środowisko jest **niezależne od stacku** — możesz potraktować warcaby jako wzorzec
i zacząć własny system. W skrócie: wyczyść zawartość projektu w `workspace/`
(`packages/`, wypełnione `tasks/DONE/`, ADR-y, treść specyfikacji/architektury),
zostawiając strukturę i pliki metodyki (`AGENTS.md`, charter, szablony, puste kanban/
WORKLOG). Pierwszy task (`000001_inicjalizacja_projektu`) prowadzi agenta przez wybór
technologii i domeny. Pełny, „od zera" scaffold odtworzysz, wykonując
[`sdd.prompt.md`](sdd.prompt.md).

## Dokumentacja

- **Utrzymanie środowiska (człowiek, host):** [AGENTS.md](AGENTS.md) — komendy
  build / up / attach / rebuild, bind-mounty, "jak dodać zależność", deploy, gdzie żyją credentiale.
- **Reguły i pętla SDD (agent, kontener):** [workspace/AGENTS.md](workspace/AGENTS.md).
- **Zasady projektu (SDD, DoD/DoR, słownik):** [workspace/00_project_charter.md](workspace/00_project_charter.md).
- **Przykładowy projekt (gra):** [workspace/README.md](workspace/README.md),
  [specyfikacja](workspace/01_specification.md), [architektura](workspace/02_architecture.md).
