# 000001 — Inicjalizacja projektu

- **ID:** 000001
- **Status:** DONE
- **Typ:** infrastrukturalny / decyzyjny (epik startowy)
- **Epik / task nadrzędny:** — (to jest task startowy; może zostać zdekomponowany)
- **Powiązane wymagania:** brak (wymagania powstaną w ramach tego taska)

## Cel / opis
Ustalić **cel, domenę i wymagania** budowanego systemu, a następnie wybrać
**stack technologiczny** i przygotować pod niego środowisko. To pierwszy krok
przed jakąkolwiek implementacją — środowisko jest dziś celowo ogólne i niezależne
od stacku.

> Zgodnie z **zasadą jednoznaczności**: nie zgaduj celu ani stacku. Najpierw
> **dopytaj użytkownika** o wymagania i preferencje, poczekaj na odpowiedzi, a
> dopiero potem uzupełniaj pliki projektowe i podejmuj decyzje.

## Acceptance criteria
- [x] W `00_project_charter.md` uzupełniono cel, zakres, domenę i interesariuszy.
- [x] W `01_specification.md` spisano początkowe wymagania z ID `REQ-...`
      (REQ-001…019 funkcjonalne, NFR-001…007 niefunkcjonalne).
- [x] Podjęto decyzję o **stacku technologicznym** i udokumentowano ją jako ADR
      `decisions/0001_wybor_stacku.md` (full‑stack TypeScript). Dodatkowo ADR 0002
      (rozkład reguł/AI) dla rozstrzygnięcia z przeglądu.
- [x] `02_architecture.md`: uzupełniono sekcję stacku i widok komponentów
      (`core`/`server`/`web`); ADR 0001 i 0002 w rejestrze decyzji.
- [x] Toolchain (Node 22 + npm) jest **już w obrazie**. Pierwotnie zakładano instalację
      zależności lokalnie (`npm install` w `/workspace`) — **skorygowane w 000015/ADR 0003**
      na build-time (`npm ci` przez Docker, pełna odtwarzalność). Weryfikacja toolchainu: 000002.
- [x] Zdekomponowano dalszą pracę na taski `tasks/TO_DO/000002…000014` z kartami na
      kanbanie (epik nadrzędny: 000001).

## Powiązanie testów z kryteriami
> Ten task jest infrastrukturalny/decyzyjny — nie wprowadza kodu produkcyjnego,
> więc testy jednostkowe/funkcjonalne **nie dotyczą**. Pierwsze testy pojawią się
> w pierwszym tasku implementacyjnym (po ustaleniu stacku). Weryfikacją tego taska
> jest spełnienie powyższych acceptance criteria oraz działający toolchain po rebuildzie.

## Definition of Ready (DoR)
- [x] Acceptance criteria spisane.
- [x] Zakres: startowa inicjalizacja (świadomie wymaga dopytania użytkownika).
- [x] Wymagania ustalone z użytkownikiem (4 pytania) i rozstrzygnięte (spec §8).

## Definition of Done (DoD)
- [x] Acceptance criteria spełnione.
- [x] Pliki projektowe zaktualizowane (charter, specyfikacja, architektura).
- [x] ADR wyboru stacku (0001) oraz rozkładu reguł/AI (0002) zapisane i zlinkowane.
- [x] Toolchain: **bez zmian w Dockerfile, rebuild zbędny** (Node 22 + npm w obrazie;
      faktyczna weryfikacja `npm install`/test w tasku 000002).
- [x] Lekka weryfikacja spójności spec-system (task decyzyjny; brak kodu do weryfikacji).
- [x] Kanban + lokalizacja pliku = DONE; `WORKLOG.md` wyczyszczony.

> Uwaga: task **infrastrukturalny/decyzyjny** — nie wprowadza kodu, więc testy
> jednostkowe/funkcjonalne nie dotyczą (pierwsze testy w tasku 000002+).

## Notatki / linki
- Reguła zmiany środowiska: [../../AGENTS.md](../../AGENTS.md) §0, §4.
- Szablon ADR: [../../decisions/_TEMPLATE_adr.md](../../decisions/_TEMPLATE_adr.md)
- Pierwsza decyzja do udokumentowania: **wybór stacku technologicznego**.
