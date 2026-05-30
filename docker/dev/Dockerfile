# syntax=docker/dockerfile:1

# =============================================================================
# Obraz środowiska SDD dla Claude Code — DEV (use case: praca agenta).
# Lokalizacja: docker/dev/. Wariant produkcyjny (deploy gry) jest w docker/prod/.
#
# Założenia:
#  - Minimalny, UNIWERSALNY obraz: Node.js (jako środowisko Claude Code ORAZ —
#    po wyborze stacku — runtime/toolchain projektu), Claude Code, git, podstawowe
#    narzędzia powłoki.
#  - PEŁNA ODTWARZALNOŚĆ: całe środowisko (toolchain + zależności projektu) wynika
#    z definicji obrazu. Zależności projektu instalujemy NA ETAPIE BUDOWY OBRAZU
#    (`npm ci` z zacommitowanego lockfile), a NIE doraźnie w żywym kontenerze.
#  - Kontener działa jako użytkownik NON-ROOT bez sudo => reguła "agent nic nie
#    instaluje" jest wymuszona technicznie (system/global), a dla instalacji
#    lokalnych dołożona jest warstwa offline-npm (patrz niżej).
#  - Żadnych credentiali w warstwach obrazu (brak ENV/ARG z kluczami/tokenami).
#
# UWAGA: build.context to KORZEŃ REPO (docker-compose: `context: ../..`), bo build-time
# `npm ci` potrzebuje manifestów z `workspace/`. Mimo to budowany jest dokładnie ten
# plik (`docker/dev/Dockerfile`), który agent edytuje przez bind-mount `/docker` — "bajt-w-bajt".
# Kontekst trzyma w ryzach root `.dockerignore`.
# =============================================================================

# Przypięty Node.js LTS (linia 22 LTS). Można doprecyzować do konkretnego patcha,
# np. node:22.13.1-bookworm-slim, dla pełnej powtarzalności buildu.
FROM node:22-bookworm-slim

# Wersja Claude Code wbudowywana w obraz. Domyślnie "latest"; można przypiąć do
# konkretnej wersji (np. przez docker/.env -> CLAUDE_CODE_VERSION=...).
ARG CLAUDE_CODE_VERSION=latest

# Minimalny zestaw narzędzi powłoki + git.
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        git \
        ca-certificates \
        less \
        procps \
    && rm -rf /var/lib/apt/lists/*

# Instalacja Claude Code globalnie. Wykonana jako root => katalog globalny npm
# (/usr/local) jest niezapisywalny dla użytkownika non-root, co dodatkowo blokuje
# samodzielne instalacje globalne oraz samo-update przez agenta.
RUN npm install -g @anthropic-ai/claude-code@${CLAUDE_CODE_VERSION} \
    && npm cache clean --force

# Weryfikacja na buildzie, że Claude Code działa (wymaganie krytyczne).
RUN claude --version

# Użytkownik non-root. Obraz node:* ma już użytkownika `node` (UID/GID 1000),
# którego tutaj wykorzystujemy. NIE instalujemy sudo — agent nie ma jak nic
# doinstalować systemowo.
ENV HOME=/home/node

# Cała konfiguracja i sesja Claude Code jest skonsolidowana w jednym katalogu,
# który jest bind-mountem hosta (./.claude-home -> /home/node/.claude). Dzięki
# temu logowanie/credentiale/ustawienia PRZEŻYWAJĄ rebuild i odtworzenie kontenera.
ENV CLAUDE_CONFIG_DIR=/home/node/.claude

# Wyłączenie auto-updatera — wersję Claude Code przypinamy w obrazie.
ENV DISABLE_AUTOUPDATER=1

# Katalog roboczy = bind-mount workspace/.
WORKDIR /workspace

# Punkty montowania i właściciel home (fallback praw zapisu do trwałej sesji).
RUN mkdir -p /home/node/.claude /docker \
    && chown -R node:node /home/node

# -----------------------------------------------------------------------------
# Zależności projektu — instalacja NA ETAPIE BUDOWY OBRAZU (odtwarzalnie z lockfile).
#
# Manifesty (`package.json` + lockfile + `packages/*/package.json`) leżą w `workspace/`;
# build-context = korzeń repo, więc COPY sięga do nich. Kopiujemy WYŁĄCZNIE manifesty
# (nie źródła — te przychodzą bind-mountem `/workspace` w runtime), żeby warstwa była
# mała i cache-friendly. `npm ci` instaluje do /workspace/node_modules w OBRAZIE;
# w runtime przykrywa to anonimowy wolumen zainicjowany z obrazu (docker-compose:
# `- /workspace/node_modules`), bo sam bind-mount `/workspace` przesłoniłby node_modules.
#
# Dodanie/zmiana zależności = edycja manifestów w `workspace/` + (nowy pakiet workspace)
# tych linii COPY, a następnie REBUILD z odświeżeniem wolumenu:
#   docker compose up -d --build --force-recreate --renew-anon-volumes
# Agent NIE instaluje zależności w żywym kontenerze.
# -----------------------------------------------------------------------------
COPY workspace/package.json workspace/package-lock.json ./
COPY workspace/packages/core/package.json   packages/core/
COPY workspace/packages/server/package.json packages/server/
COPY workspace/packages/web/package.json    packages/web/
RUN npm ci \
    && chown -R node:node /workspace /home/node

# Techniczne utrudnienie doraźnej instalacji w runtime (warstwa NA WIERZCHU reguł):
# npm dla użytkownika `node` domyślnie OFFLINE => `npm install`/`npm ci` w żywym
# kontenerze ZAWODZĄ, natomiast `npm test`/`npm run build` (bez pobierania) działają.
# Tworzone PO build-time `npm ci` (które jako root użyło konfiguracji domyślnej).
# To bariera utrudniająca, nie absolutna izolacja — backstopem są reguły + rebuild.
RUN printf 'offline=true\naudit=false\nfund=false\n' > /home/node/.npmrc \
    && chown node:node /home/node/.npmrc

USER node

# Długożyjący proces dla "Attach to running container" ustawia też docker-compose
# (command: sleep infinity).
CMD ["sleep", "infinity"]
