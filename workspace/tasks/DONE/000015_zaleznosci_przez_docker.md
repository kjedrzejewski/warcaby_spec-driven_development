# 000015 — Zależności (node_modules) instalowane przez Docker (build-time)

- **ID:** 000015
- **Status:** DONE
- **Typ:** infrastrukturalny
- **Epik / task nadrzędny:** 000001
- **Powiązane wymagania:** — (zgodność z regułą środowiska AGENTS.md §0; pełna odtwarzalność; wspiera NFR-003/006)

## Cel / opis
Przenieść instalację zależności z ręcznej komendy agenta (000002) do **warstwy
dockerowej, na etap budowy obrazu** (`npm ci` z lockfile), zgodnie z zasadą **pełnej
odtwarzalności**: całe środowisko wynika z definicji obrazu, a rebuild od zera odtwarza
je w całości. Decyzja: ADR 0003 (zrewidowany — build-time zamiast entrypointu).

## Acceptance criteria
- [x] `docker/Dockerfile`: `COPY` manifestów + `RUN npm ci` (build-time) do obrazu;
      usunięty entrypoint instalujący zależności; `~/.npmrc offline=true` dla usera `node`.
- [x] `docker/docker-compose.yml`: `build.context: ..` (korzeń repo), anonimowy wolumen
      `- /workspace/node_modules` (inicjowany z obrazu, przykrywa bind-mount).
- [x] Root `.dockerignore` ogranicza kontekst (bez node_modules/dist/.git/sekretów).
- [x] Notatki o środowisku skorygowane: charter §1, spec §7, architektura §2, ADR 0001/0003.
- [x] **Po rebuildzie (zweryfikowane):** kontener wstaje (Up), `node_modules` pochodzi
      z obrazu (115 pakietów, symlinki workspace → żywe źródło), `npm test` zielony (3/3)
      **bez ręcznego `npm install`**, a doraźny `npm install` w runtime zawodzi (offline).

## Powiązanie testów z kryteriami
> Task infrastrukturalny — brak nowych testów jednostkowych. Weryfikacja = po rebuildzie
> pełny zestaw (`npm test`) przechodzi bez ręcznego `npm install` (✓ 3/3).

## Definition of Ready (DoR)
- [x] Acceptance criteria spisane; zakres jednoznaczny; ADR 0003 zapisany (i zrewidowany).

## Definition of Done (DoD)
- [x] AC spełnione (w tym weryfikacja po rebuildzie).
- [x] Dokumentacja środowiskowa spójna; CHANGELOG zaktualizowany.
- [x] Kanban + lokalizacja pliku = DONE; WORKLOG wyczyszczony.

## Notatki / linki
- ADR: [../../decisions/0003_zaleznosci_przez_docker.md](../../decisions/0003_zaleznosci_przez_docker.md)
- **Komenda rebuildu (kanoniczna):** `cd docker && docker compose up -d --build --force-recreate --renew-anon-volumes`
- Historia: pierwotnie wybrano entrypoint `npm install` przy starcie; skorygowano na
  build-time `npm ci` + anonimowy wolumen (pełna odtwarzalność, brak instalacji w runtime).
