# Spec-driven development z Claude Code — środowisko i gra zbudowana tą metodą

Trafiłeś na repozytorium, które jest **eksperymentem i jego wynikiem zarazem**:

- **Środowisko** — gotowy, powtarzalny warsztat (Docker + VS Code), w którym agent AI
  [Claude Code](https://docs.anthropic.com/en/docs/claude-code) pracuje w dyscyplinie
  **spec-driven development (SDD)**: specyfikacja jest źródłem prawdy, a każda zmiana
  przechodzi przez jawną, ponumerowaną pętlę.
- **Wynik** — w tym warsztacie agent zbudował od zera kompletną, grywalną grę w
  **warcaby** i wdrożył ją na Railway. Możesz w nią zagrać i prześledzić, krok po kroku,
  jak powstawała.

> 🎮 **Zagraj teraz:** https://warcaby-production.up.railway.app

Dla Ciebie jako czytelnika najciekawsze jest to, że nie zostaje tu sam kod. Zostaje
**cały ślad pracy**: specyfikacja z numerowanymi wymaganiami, tablica kanban, pliki
zadań przesuwane między statusami i rejestr decyzji projektowych (ADR). Widzisz nie
tylko *co* powstało, ale też *jak* i *dlaczego* — tak, jakbyś czytał dziennik pokładowy
projektu prowadzonego przez agenta.

## Co możesz tu zrobić

- **Zagrać** w gotową grę — [demo na żywo](https://warcaby-production.up.railway.app).
- **Zobaczyć, jak agent ją zbudował** — przejść ślad pracy: [„Jak powstała gra"](#jak-powstała-gra-proces-sdd).
- **Uruchomić ją u siebie** — jednym poleceniem Dockera: [„Uruchom u siebie"](#uruchom-u-siebie).
- **Użyć tego jako szablonu** dla własnego projektu: [„Zacznij własny projekt"](#zacznij-własny-projekt).

## Co to właściwie jest

Repo łączy trzy warstwy. Jeśli interesuje Cię tylko jedna, wiesz, gdzie patrzeć:

| Chcę… | Zajrzyj do… | Znajdziesz tam… |
|-------|-------------|-----------------|
| zobaczyć **metodę i środowisko** | [`sdd.prompt.md`](sdd.prompt.md), [`docker/dev/`](docker/dev/), [`AGENTS.md`](AGENTS.md) | kontener z Claude Code + reguły pracy (pętla SDD, kanban, ADR, traceability) |
| obejrzeć **gotowy projekt** | [`workspace/`](workspace/) | pełną grę: silnik reguł + AI, serwer, frontend, a do tego specyfikację, architekturę, ADR-y i historię zadań |
| **wdrożyć** grę na produkcję | [`docker/prod/`](docker/prod/), [`railway.json`](railway.json), [`deploy-railway.sh`](deploy-railway.sh) | osobny, lekki obraz produkcyjny + deploy na Railway jednym poleceniem |

Ważne, żeby się nie zdziwić: katalog `workspace/` to **nie pusty szablon**, tylko realny
projekt doprowadzony do MVP. Sama metoda jest niezależna od technologii — generuje ją
[`sdd.prompt.md`](sdd.prompt.md) — ale w tym konkretnym repo została już użyta do
zbudowania warcabów. Jeśli chcesz wystartować z czystym projektem, zajrzyj na koniec do
[„Zacznij własny projekt"](#zacznij-własny-projekt).

## Gra, którą zbudował agent

To estetyczne, przeglądarkowe **warcaby angielskie/amerykańskie na planszy 8×8**.
Możesz zagrać z drugą osobą na jednym ekranie (hot-seat) albo z komputerem (3 poziomy
trudności). Do tego oprawa wizualna na Canvasie (animacje), warstwa dźwiękowa (Web Audio),
cofanie ruchu i nowa gra. Projekt jest doprowadzony do **ukończonego MVP** — cały backlog
zadań (000001–000015) zrealizowany, **136 testów na zielono**.

Pod spodem jest to full-stack **TypeScript** w monorepo (npm workspaces):

- **`workspace/packages/core`** — izomorficzny silnik reguł i AI (działa tak samo w Node i w przeglądarce),
- **`workspace/packages/server`** — Fastify: autorytatywne API reguł (REST) + serwowanie frontendu,
- **`workspace/packages/web`** — Vite + TypeScript: render na Canvasie, dźwięk, interfejs.

Więcej szczegółów gry znajdziesz w [`workspace/README.md`](workspace/README.md).

## Jak powstała gra (proces SDD)

Tu zaczyna się część, dla której naprawdę warto otworzyć to repo. Gra nie powstała „za
jednym zamachem" — agent prowadził ją w **powtarzalnej pętli**, a każdy jej obrót zostawił
trwały ślad, który możesz teraz przeczytać:

- **Specyfikacja** [`workspace/01_specification.md`](workspace/01_specification.md) — co
  system ma robić, z numerowanymi wymaganiami (`REQ-001`, `REQ-002`, …), do których
  odwołują się zadania i testy.
- **Tablica kanban** [`workspace/03_kanban_board.md`](workspace/03_kanban_board.md) —
  przepływ pracy z limitem „jedno zadanie naraz".
- **Zadania** [`workspace/tasks/DONE/`](workspace/tasks/DONE/) — po jednym pliku na zmianę;
  ich położenie w katalogu (`TO_DO` / `IN_PROGRESS` / `DONE`) odzwierciedla status. Tu
  przeczytasz całą drogę od inicjalizacji projektu po finisz jakościowy.
- **Decyzje (ADR)** [`workspace/decisions/`](workspace/decisions/) — dlaczego wybrano taki
  stack, jak rozłożono reguły i AI, czemu zależności idą przez Dockera itd.

Jeśli zastanawiasz się, czy AI potrafi prowadzić projekt w sposób uporządkowany i
audytowalny — to repo jest właśnie taką próbką, którą możesz samodzielnie zweryfikować.

## Podział ról: Ty (człowiek) i agent

Środowisko jest celowo zaprojektowane tak, by role były jasno rozdzielone — to klucz do
„pełnej odtwarzalności", o którą cały czas chodzi:

- **Ty** jesteś właścicielem cyklu życia kontenera (`build` / `up` / `rebuild`) i podejmujesz
  decyzje, których agent sam nie przesądza.
- **Agent** pracuje *wewnątrz* kontenera jako „gość" i **niczego sam nie instaluje**. Gdy
  potrzebuje nowej biblioteki czy narzędzia, edytuje pliki Dockera oraz manifesty zależności
  i **prosi Cię o przebudowę** — zależności wchodzą wyłącznie przez build obrazu (`npm ci`),
  nigdy przez doraźny `npm install` w działającym kontenerze. Pilnują tego również środki
  techniczne (konto bez uprawnień roota, zablokowany `npm install`). Dlaczego tak? Żeby całe
  środowisko dało się odtworzyć od zera z samej definicji obrazu — szczegóły w
  [ADR 0003](workspace/decisions/0003_zaleznosci_przez_docker.md).
- Node.js jest w obrazie **dla Claude Code i jako toolchain projektu**, a nie po to, by coś
  doinstalowywać w locie.

Z Claude Code korzystasz przede wszystkim przez jego **wtyczkę do VS Code**, uruchomioną
wewnątrz podpiętego kontenera (terminalowe `claude` też działa). Podłączasz się przez
**Dev Containers → „Attach to running container"** (świadomie *nie* „Reopen in Container" —
w repo nie ma `devcontainer.json`). Logujesz się raz, a logowanie przeżywa przebudowy
dzięki trwałemu katalogowi `.claude-home/`.

## Uruchom u siebie

### Najprościej — zagraj lokalnie przez Dockera

Jeśli chcesz tylko odpalić grę u siebie, nie potrzebujesz ani VS Code, ani Claude Code —
wystarczy Docker. Buduj **z korzenia repo** (taki jest kontekst budowania):

```bash
# 1. Zbuduj obraz gry (multi-stage: instalacja zależności + build -> lekki obraz runtime)
docker build -f docker/prod/Dockerfile -t warcaby .

# 2. Uruchom (serwer Fastify oddaje frontend i REST reguł)
docker run --rm -p 3000:3000 warcaby

# 3. Wejdź w przeglądarce na:
#    http://localhost:3000          -> gra
#    http://localhost:3000/healthz  -> healthcheck, np. {"status":"ok", ...}
```

W kontenerze gra słucha na porcie **3000**; żeby wystawić ją na innym porcie hosta, zmień
mapowanie, np. `-p 8080:3000`. To dokładnie ten sam obraz, który trafia na Railway.

### Pełne środowisko SDD (gdy chcesz pracować z agentem)

Jeśli chcesz nie tylko uruchomić grę, ale i pracować w tym warsztacie z Claude Code:

1. (Opcjonalnie) skopiuj zmienne: `cp docker/dev/.env.example docker/dev/.env`.
2. Zbuduj i uruchom kontener: `cd docker/dev && docker compose up -d --build` (status „Up").
3. W VS Code: **Dev Containers → Attach to running container →** `sdd-workspace`.
4. Wewnątrz kontenera uruchom wtyczkę Claude Code i zaloguj się raz — logowanie utrwala się
   w `.claude-home/` i przeżywa przebudowy.
5. Otwórz folder `/workspace` i pracuj zgodnie z [workspace/AGENTS.md](workspace/AGENTS.md)
   (reguły + pętla SDD).

W tym trybie masz hot-reload — w `/workspace` (zależności są już z obrazu, więc **nie**
uruchamiaj `npm install`):

```bash
npm test            # pełny zestaw testów (Vitest), 136 zielonych
npm run dev:server  # backend Fastify na :3000 (REST reguł + /healthz)
npm run dev:web     # frontend Vite na :5173 (proxy /api, /healthz -> :3000)
npm start           # zbudowany backend serwujący też frontend
```

Porty `3000` i `5173` są przebite na host w [`docker/dev/docker-compose.yml`](docker/dev/docker-compose.yml).
To, co podpinasz między hostem a kontenerem, wygląda tak:

| Na hoscie | W kontenerze | Po co |
|-----------|--------------|-------|
| `workspace/`    | `/workspace`         | pliki projektu; katalog roboczy agenta |
| `docker/dev/`   | `/docker`            | pliki Dockera (jedyna droga zmiany środowiska) |
| `.claude-home/` | `/home/node/.claude` | trwała sesja/logowanie Claude Code (przeżywa przebudowę) |

### Wdróż na Railway

Wersję produkcyjną wdrożysz (lub zaktualizujesz) jednym poleceniem z korzenia repo —
szczegóły w sekcji [„Deploy produkcyjny"](AGENTS.md#deploy-produkcyjny-railway) w `AGENTS.md`:

```bash
./deploy-railway.sh   # wymaga: railway login + railway link (projekt „warcaby")
```

## Co gdzie leży

Gdybyś chciał się rozejrzeć, oto mapa repo:

```text
.
├── README.md                  # ten plik — punkt wejścia
├── sdd.prompt.md              # generator środowiska SDD (źródło scaffoldu, niezależny od stacku)
├── AGENTS.md                  # utrzymanie środowiska — dla Ciebie (człowieka), na hoście
├── railway.json               # konfiguracja Railway (wskazuje docker/prod/Dockerfile)
├── deploy-railway.sh          # deploy/aktualizacja gry na Railway
├── docker/                    # wszystkie pliki Dockera — podfoldery per zastosowanie
│   ├── dev/                   #   środowisko SDD (praca z agentem)
│   │   ├── Dockerfile         #     Node.js + Claude Code + git (bez roota); zależności w buildzie
│   │   ├── docker-compose.yml #     długożyjący kontener, montowania, wolumen node_modules
│   │   └── .env.example       #     opcjonalne zmienne (skopiuj do docker/dev/.env)
│   └── prod/                  #   obraz produkcyjny gry (deploy)
│       └── Dockerfile         #     multi-stage: build -> lekki runtime (Fastify: frontend + REST)
├── workspace/                 # gotowy PROJEKT (warcaby) — katalog roboczy agenta
│   ├── README.md              #   opis gry, stack, skróty komend
│   ├── AGENTS.md              #   reguły i pętla SDD — dla AGENTA w kontenerze
│   ├── 00_project_charter.md  #   zasady SDD, definicje gotowości/ukończenia, słownik
│   ├── 01_specification.md    #   specyfikacja gry (REQ-001…019, NFR-001…007)
│   ├── 02_architecture.md     #   architektura i stack (TypeScript monorepo)
│   ├── 03_kanban_board.md     #   tablica TO DO / IN PROGRESS / DONE
│   ├── CHANGELOG.md           #   kuratorowana historia zmian
│   ├── WORKLOG.md             #   dziennik aktywnego zadania (pusty po ukończeniu)
│   ├── packages/              #   monorepo: core (silnik+AI), server (Fastify), web (Vite/Canvas)
│   ├── tasks/                 #   zadania; położenie pliku = status na kanbanie
│   │   ├── TO_DO/  IN_PROGRESS/  DONE/   #   DONE/ 000001…000015 = pełna droga powstania gry
│   │   └── _TEMPLATE.md       #   szablon zadania
│   └── decisions/             #   rejestr decyzji (ADR 0001–0007 + szablon)
└── .claude-home/              # trwała sesja Claude Code (zawartość poza repo — to credentiale)
```

## Zacznij własny projekt

Skoro metoda jest niezależna od technologii, możesz potraktować warcaby jako wzorzec i
zacząć coś własnego. W skrócie: usuń zawartość samego projektu w `workspace/` (`packages/`,
wypełnione `tasks/DONE/`, ADR-y oraz treść specyfikacji i architektury), zostawiając
strukturę i pliki metody (`AGENTS.md`, charter, szablony, puste kanban i WORKLOG). Pierwsze
zadanie (`000001_inicjalizacja_projektu`) przeprowadzi agenta przez wybór technologii i
domeny. Cały scaffold „od zera" odtworzysz, wykonując prompt z [`sdd.prompt.md`](sdd.prompt.md).

## Dalsza lektura

- **Utrzymanie środowiska (dla Ciebie, na hoście):** [AGENTS.md](AGENTS.md) — przebudowa,
  podłączanie, „jak dodać zależność", deploy, gdzie żyją credentiale.
- **Reguły i pętla SDD (dla agenta, w kontenerze):** [workspace/AGENTS.md](workspace/AGENTS.md).
- **Zasady projektu (SDD, definicje gotowości/ukończenia, słownik):** [workspace/00_project_charter.md](workspace/00_project_charter.md).
- **Sam projekt gry:** [workspace/README.md](workspace/README.md),
  [specyfikacja](workspace/01_specification.md), [architektura](workspace/02_architecture.md).
