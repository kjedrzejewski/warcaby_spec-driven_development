# syntax=docker/dockerfile:1
# =============================================================================
# Produkcyjny obraz aplikacji "warcaby" — PROD (use case: deploy gry, np. Railway).
# Lokalizacja: docker/prod/. Wariant deweloperski (środowisko SDD) jest w docker/dev/.
#
# Buduje i uruchamia samą grę (nie środowisko agenta).
#
# build.context = KORZEŃ REPO (aplikacja jest w workspace/). Railway: `railway up`
# z korzenia repo, dockerfilePath = docker/prod/Dockerfile (patrz /railway.json).
# Kontekst ogranicza wspólny root `.dockerignore` (ten sam, co dla dev).
#
# Multi-stage:
#  - build:   npm ci + npm run build (core->dist tsc, web->dist Vite, server->dist tsc)
#  - runtime: tylko prod-zależności + dist; Fastify serwuje web/dist + REST na PORT
#             (Railway wstrzykuje PORT), host 0.0.0.0, non-root.
# =============================================================================

# ---------- build ----------
FROM node:22-bookworm-slim AS build
WORKDIR /app

# Najpierw manifesty (cache warstwy zależności), potem deterministyczny `npm ci`.
COPY workspace/package.json workspace/package-lock.json workspace/tsconfig.base.json ./
COPY workspace/packages/core/package.json   packages/core/
COPY workspace/packages/server/package.json packages/server/
COPY workspace/packages/web/package.json    packages/web/
RUN npm ci

# Źródła wszystkich pakietów i pełny build monorepo (core -> web -> server).
COPY workspace/packages ./packages
RUN npm run build

# ---------- runtime ----------
FROM node:22-bookworm-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app

# Tylko produkcyjne zależności (fastify, @fastify/static + symlinki workspace);
# bez vite/tsc/tsx/vitest. Lockfile gwarantuje powtarzalność.
COPY workspace/package.json workspace/package-lock.json ./
COPY workspace/packages/core/package.json   packages/core/
COPY workspace/packages/server/package.json packages/server/
COPY workspace/packages/web/package.json    packages/web/
RUN npm ci --omit=dev && npm cache clean --force

# Zbudowane artefakty (bez źródeł i toolchainu dev).
COPY --from=build /app/packages/core/dist   packages/core/dist
COPY --from=build /app/packages/server/dist packages/server/dist
COPY --from=build /app/packages/web/dist    packages/web/dist

# Serwer czyta process.env.PORT (Railway go wstrzykuje), bind 0.0.0.0; domyślnie 3000.
ENV PORT=3000
EXPOSE 3000

# Bez sudo, bez zapisu w runtime (serwer bezstanowy) — uruchom jako non-root.
USER node

# WEB_DIST = packages/server/dist/../../web/dist = packages/web/dist (patrz server/src/app.ts).
CMD ["node", "packages/server/dist/index.js"]
