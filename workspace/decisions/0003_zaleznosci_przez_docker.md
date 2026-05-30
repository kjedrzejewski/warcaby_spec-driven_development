# 0003 — Zależności (node_modules) instalowane przez Docker (build-time)

- **ID:** 0003
- **Status:** Zaakceptowany
- **Data:** 2026-05-30
- **Powiązane:** task 000015, ADR 0001, AGENTS.md §0/§4

> **REWIZJA (2026-05-30).** Pierwotnie wybrano Opcję 1 (entrypoint uruchamiający
> `npm install` przy starcie kontenera). Zostało to **skorygowane** zgodnie z
> nadrzędną zasadą **pełnej odtwarzalności**: zależności instalujemy na **etapie
> budowy obrazu** (`npm ci`), a nie w żywym kontenerze. Poprzednie uzasadnienie,
> że „build-time się nie da, bo bind-mount przesłoni `node_modules`", było **błędne** —
> rozwiązuje to standardowa technika **anonimowego wolumenu inicjowanego z obrazu**.

## Kontekst
Reguła środowiska (AGENTS.md §0): środowisko zmienia się **wyłącznie przez obraz +
rebuild**; agent nie instaluje niczego w żywym kontenerze — dotyczy to TAKŻE
zależności projektu (`node_modules`), nie tylko narzędzi. Nadrzędny wymóg: **pełna
odtwarzalność** — całe środowisko (toolchain + zależności) wynika z definicji obrazu,
a rebuild od zera odtwarza je w całości. W 000002 `node_modules` zainstalowano ręcznie
(`npm install`) — niezgodnie z regułą — i trzeba to naprawić.

Ograniczenie techniczne: `/workspace` jest **bind-mountem** (`../workspace:/workspace`),
więc `node_modules` zbudowane w obrazie pod `/workspace/node_modules` zostałyby w
runtime **przesłonięte** przez montaż bind-mount. To NIE wyklucza jednak instalacji
build-time — wystarczy przykryć sam podkatalog `node_modules` osobnym wolumenem.

## Rozważane opcje
1. **Entrypoint instalujący zależności przy starcie (`npm install`).**
   - **Wady (dyskwalifikujące):** to instalacja w **żywym kontenerze**, z **sieci**,
     przy każdym starcie; `node_modules` ląduje w bind-moncie i **nie jest odtwarzane
     rebuildem** od zera → dryf. Łamie zasadę pełnej odtwarzalności. **Odrzucone.**
2. **Named/anonymous volume na `node_modules` BEZ build-time (instalacja w entrypoint).**
   - Jak wyżej — instalacja nadal w runtime/z sieci. **Odrzucone.**
3. **`npm ci` w obrazie (build-time) + anonimowy wolumen `node_modules`.** ← **WYBRANE**
   - Manifesty (`package.json` root + per-pakiet, `package-lock.json`) kopiowane do
     obrazu; `RUN npm ci` instaluje `node_modules` do obrazu z **lockfile** (odtwarzalnie).
   - W runtime bind-mount przesłania `/workspace`, więc `node_modules` przykrywamy
     **anonimowym wolumenem** (`- /workspace/node_modules`), który Docker **inicjuje
     zawartością z obrazu**. Zależności pochodzą więc z obrazu, nie z doraźnej instalacji.
   - Symlinki workspace (`node_modules/@warcaby/*`) wskazują na `/workspace/packages/*`,
     czyli **żywe źródło z bind-mountu** — edycja pakietów działa normalnie.

## Decyzja
Wybieramy **Opcję 3**. Zmiany w `docker/`:
- **`Dockerfile`:** `COPY` manifestów + `RUN npm ci` (build-time, z lockfile) do
  `/workspace/node_modules` w obrazie; usunięto entrypoint instalujący zależności.
  Dodatkowo `~/.npmrc` z `offline=true` dla użytkownika `node` — doraźny `npm install`
  w runtime **zawodzi** (warstwa techniczna), a `npm test`/`npm run build` działają.
- **`docker-compose.yml`:** `build.context: ..` (korzeń repo — by build widział
  manifesty w `workspace/`; budowany jest nadal `docker/Dockerfile`), dodany anonimowy
  wolumen `- /workspace/node_modules`.
- **Root `.dockerignore`:** ogranicza kontekst (bez `node_modules`/`dist`/`.git`/sekretów).

**Komenda rebuildu (odświeża wolumen z node_modules z nowego obrazu):**
```
cd docker && docker compose up -d --build --force-recreate --renew-anon-volumes
```

## Konsekwencje
- **Pozytywne:** **pełna odtwarzalność** — `node_modules` z obrazu (`npm ci` z lockfile),
  brak instalacji z sieci w runtime, brak ręcznych `npm install`; szybki start kontenera
  (bez instalacji przy `up`). Zgodne z regułą środowiska.
- **Negatywne / koszty:** rebuild **musi** zawierać `--renew-anon-volumes`, inaczej stary
  wolumen `node_modules` przetrwa (potencjalny dryf po zmianie zależności) — komenda jest
  udokumentowana wszędzie (AGENTS.md host/kontener, README). Dodanie nowego **pakietu
  workspace** wymaga dopisania linii `COPY` w Dockerfile (świadomie: zmiana struktury =
  zmiana obrazu). build.context = korzeń repo (szerszy niż `docker/`).
- **Wpływ na środowisko:** wymaga rebuildu z `--renew-anon-volumes` (zweryfikowane:
  kontener wstaje, `npm test` zielony bez ręcznej instalacji, doraźny `npm install`
  zablokowany). Koryguje notatkę z ADR 0001 („brak rebuildu”).
- **Wpływ na specyfikację/architekturę:** aktualizacja notatek o środowisku w
  `00_project_charter.md` §1, `01_specification.md` §7, `02_architecture.md` §2 oraz ADR 0001.
