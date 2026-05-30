# AGENTS.md (host) — utrzymanie środowiska SDD

Dokumentacja dla **człowieka** utrzymującego środowisko. Reguły pracy agenta
oraz pętla SDD znajdują się w [workspace/AGENTS.md](workspace/AGENTS.md) — tutaj
ich nie powielamy, tylko się do nich odwołujemy.

Człowiek jest właścicielem cyklu życia kontenera (build / up / rebuild).
Agent (Claude Code) jest "gościem" w kontenerze i **nie zarządza** jego cyklem życia.

## Wymagania wstępne (host)

- Docker Engine + Docker Compose v2 (`docker compose version`).
- VS Code z rozszerzeniem **Dev Containers**.
- Wszystkie komendy poniżej uruchamiaj z katalogu `docker/dev/`
  (`build.context` i ścieżki bind-mountów są względne do tego folderu).

## Komendy: build / up / attach / rebuild

```bash
# 0. (opcjonalnie) przygotuj zmienne środowiskowe
cp docker/dev/.env.example docker/dev/.env      # następnie uzupełnij w razie potrzeby

# 1. BUILD + UP (pierwsze uruchomienie) — kontener wystartuje jako "Up"
cd docker/dev
docker compose up -d --build

# 2. STATUS — potwierdź, że kontener działa ciągle
docker compose ps                       # STATUS powinien być "Up"

# 3. ATTACH — podłącz VS Code do działającego kontenera
#    VS Code → paleta poleceń → "Dev Containers: Attach to Running Container..."
#    → wybierz kontener "sdd-workspace". Otwórz folder /workspace.

# 4. REBUILD — po edycji plików dockerowych lub manifestów zależności.
#    --renew-anon-volumes odświeża wolumen node_modules z NOWEGO obrazu (BEZ tego
#    zostałby stary → dryf). Odtwarza kontener od zera; sesja VS Code zostanie przerwana.
docker compose up -d --build --force-recreate --renew-anon-volumes

# 5. Logi / wejście do powłoki (diagnostyka)
docker compose logs -f
docker compose exec sdd bash

# 6. STOP / TEARDOWN
docker compose down                     # zatrzymuje i usuwa kontener (dane w bind-mountach zostają)
```

> Po każdym `rebuild` / `--force-recreate` należy **ponownie podpiąć VS Code**
> ("Attach to running container"), bo poprzednia sesja attach była związana ze
> starą instancją kontenera. **Zalogowanie do Claude Code pozostaje** dzięki
> trwałemu folderowi `.claude-home/`.

## Bind-mounty i ścieżki

Zdefiniowane w [docker/dev/docker-compose.yml](docker/dev/docker-compose.yml):

| Host           | Kontener             | Uwagi                                                       |
|----------------|----------------------|-------------------------------------------------------------|
| `workspace/`   | `/workspace`         | `working_dir` agenta; pliki projektowe SDD.                 |
| _(anon. wolumen)_ | `/workspace/node_modules` | Zależności z **obrazu** (`npm ci`); przykrywa bind-mount, odświeżany `--renew-anon-volumes`. |
| `docker/dev/`  | `/docker`            | Te same pliki Dockerfile, które przebudowujesz (budowany jest `docker/dev/Dockerfile`). |
| `.claude-home/`| `/home/node/.claude` | Trwała sesja Claude Code (`CLAUDE_CONFIG_DIR` wskazuje tu).  |

`build.context` w compose to **korzeń repo** (`../..`) — szerszy niż `/docker`, bo
build-time `npm ci` musi widzieć manifesty zależności w `workspace/`. Budowany jest
jednak dokładnie `docker/dev/Dockerfile`, który agent edytuje przez `/docker` (bajt-w-bajt).
Zależności (`node_modules`) instaluje **build obrazu**, a w runtime wystawia je
anonimowy wolumen (patrz tabela) — dlatego rebuild używa `--renew-anon-volumes`.

## Procedura "jak dodać zależność" (end-to-end)

Stack technologiczny jest celowo nieokreślony i **nie jest** wstępnie instalowany.
Toolchain dodaje się dopiero po określeniu szczegółów projektu. Pętla:

1. Agent (lub Ty) edytuje [docker/dev/Dockerfile](docker/dev/Dockerfile) — dla **narzędzia/
   runtime'u** dodaje instalację (np. Pythona, JDK, kompilatora), a dla **zależności
   projektu** edytuje manifesty w `workspace/` (`package.json` + lockfile), tak by
   instalacja działa się na **etapie budowy obrazu** (np. `npm ci`).
2. Agent **zatrzymuje się** i prosi o rebuild, podając dokładną komendę.
3. Człowiek wykonuje:
   ```bash
   cd docker/dev
   docker compose up -d --build --force-recreate --renew-anon-volumes
   ```
4. Człowiek ponownie podpina VS Code do kontenera ("Attach to running container").
5. Narzędzie/zależność jest dostępne (**z obrazu**). Istotne decyzje (stack, mechanizm
   zależności) udokumentowane w ADR (`workspace/decisions/`).

> Agent **nie ma** prawa instalować niczego w działającym kontenerze — ani
> systemowo/globalnie (non-root, brak sudo), ani lokalnie (`npm install` do
> `/workspace` blokuje offline-npm dla usera `node`). Zależności wchodzą **przez build
> obrazu** (`npm ci`), nie doraźnie. Edycja Dockerfile/manifestów nie ma efektu, dopóki
> człowiek nie przebuduje (z `--renew-anon-volumes`) i nie odtworzy kontenera.

## Credentiale Claude Code — gdzie żyją

- Logowanie/credentiale/ustawienia/historia żyją w hostowym folderze
  `.claude-home/` (bind-mount → `/home/node/.claude`; `CLAUDE_CONFIG_DIR`
  w obrazie wskazuje właśnie ten katalog).
- Dzięki temu **logowanie przeżywa rebuild** i odtworzenie kontenera.
- `.claude-home/` jest w `.gitignore` (poza `.gitkeep`) — **credentiali nie commitujemy**.
- Credentiale **nie są** wpieczone w obraz (brak kluczy w `ENV`/`ARG`). Klucz API
  można opcjonalnie podać przez `docker/dev/.env` (`ANTHROPIC_API_KEY`, też gitignore'owany).

## Korzystanie z Claude Code przez wtyczkę VS Code

Podstawowy tryb pracy: **wtyczka Claude Code dla VS Code** uruchomiona *wewnątrz*
podpiętego kontenera (po "Attach to running container"). Co warto wiedzieć:

- Wtyczka działa po stronie kontenera (VS Code Server) i wywołuje **wbudowany w
  obraz** `claude` (`/usr/local/bin/claude`) — nic nie trzeba instalować w kontenerze.
- Logowanie z poziomu wtyczki trafia do tego samego katalogu konfiguracji co CLI
  (`~/.claude` = `CLAUDE_CONFIG_DIR` = bind-mount `.claude-home/`), więc **przeżywa
  rebuild** — dokładnie jak logowanie z terminala.
- VS Code Server i sama wtyczka instalują się w `~/.vscode-server` (katalog
  **nietrwały** — nie jest bind-mountem). Po rebuildzie VS Code odtwarza serwer i
  doinstalowuje wtyczkę przy ponownym podpięciu; to normalne i akceptowalne —
  **zalogowanie do Claude Code pozostaje** dzięki `.claude-home/`.
- Pierwsze podpięcie do kontenera wymaga dostępu do sieci (VS Code pobiera serwer).

## Deploy produkcyjny (Railway)

Obraz produkcyjny gry (odrębny od dev) jest w [docker/prod/Dockerfile](docker/prod/Dockerfile)
(multi-stage: *build* → `npm ci` + `npm run build`, *runtime* → tylko prod-zależności +
`dist`; Fastify serwuje `web/dist` + REST na `PORT`, host `0.0.0.0`, non-root).
`build.context` = korzeń repo; konfiguracja Railway w [railway.json](railway.json)
(`dockerfilePath: docker/prod/Dockerfile`, healthcheck `/healthz`).

Deploy / aktualizacja jednym skryptem (z korzenia repo):

```bash
./deploy-railway.sh        # wymaga: railway login + railway link (projekt "warcaby")
```

Skrypt sprawdza CLI/login/link i uruchamia `railway up --ci` (build z `docker/prod/Dockerfile`),
po czym pokazuje URL. Lokalny build/test obrazu prod:
`docker build -f docker/prod/Dockerfile -t warcaby-prod .`.

## Uwaga o prawach (UID/GID)

Kontener działa jako użytkownik `node` (UID/GID **1000**). Na macOS (Docker Desktop)
prawa do bind-mountów są mapowane automatycznie. Na Linuksie, jeśli Twój UID na
hoście ≠ 1000 i napotkasz problemy z zapisem do `.claude-home/`/`workspace/`,
przebuduj obraz pod swój UID/GID, np. dodając w `Dockerfile` ARG-i UID/GID lub
uruchamiając kontener z odpowiednim mapowaniem użytkownika.

## Weryfikacja środowiska

```bash
cd docker/dev
docker compose config            # walidacja składni compose (bez budowania)
docker compose up -d --build     # build + start (status "Up")
docker compose exec sdd claude --version   # Claude Code działa w kontenerze
docker compose exec sdd pwd                # -> /workspace
docker compose exec sdd whoami             # -> node (non-root)
docker compose exec sdd sh -c 'ls /workspace/node_modules | wc -l'   # deps z obrazu (>0)
docker compose exec -w /workspace sdd npm test                       # pełny zestaw zielony
docker compose exec -w /workspace sdd npm install left-pad           # MA zawieść (offline)
```

> Pełny rebuild (gdy zmieniły się zależności): w katalogu `docker/dev/`
> `docker compose up -d --build --force-recreate --renew-anon-volumes`.
