#!/usr/bin/env bash
# =============================================================================
# deploy-railway.sh — deploy / aktualizacja produkcyjnej aplikacji "warcaby" na Railway.
#
# Buduje obraz z docker/prod/Dockerfile (build.context = korzeń repo) wg /railway.json
# i wdraża na podlinkowany projekt Railway. Uruchom z dowolnego miejsca:
#   ./deploy-railway.sh
#
# Wymagania (jednorazowo): zainstalowane Railway CLI + `railway login` + `railway link`.
# Dodatkowe argumenty są przekazywane do `railway up` (np. -e <env>).
# =============================================================================
set -euo pipefail

# Zawsze działaj z korzenia repo (tu leży railway.json; build context = korzeń).
cd "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

err() { printf '\033[31m✗ %s\033[0m\n' "$1" >&2; }
ok()  { printf '\033[32m✔ %s\033[0m\n' "$1"; }

# 1. Railway CLI obecne?
if ! command -v railway >/dev/null 2>&1; then
  err "Railway CLI nie znalezione. Instalacja: https://docs.railway.com/guides/cli"
  exit 1
fi

# 2. Zalogowany?
if ! railway whoami >/dev/null 2>&1; then
  err "Nie zalogowano do Railway. Uruchom najpierw: railway login"
  exit 1
fi
ok "Zalogowano: $(railway whoami 2>/dev/null)"

# 3. Projekt podlinkowany?
if ! railway status >/dev/null 2>&1; then
  err "Brak podlinkowanego projektu. Uruchom: railway link  (wybierz projekt 'warcaby')"
  exit 1
fi

echo "▶ Deploy na Railway (Dockerfile: docker/prod/Dockerfile, kontekst: $(pwd))…"
railway up --ci "$@"

echo
ok "Deploy zakończony. Stan serwisu / URL:"
railway status 2>/dev/null | grep -A3 -i 'Services' || true
