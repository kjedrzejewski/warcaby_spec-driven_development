# XXXXXX — <krótki opis taska>

> Szablon taska. Skopiuj do `tasks/TO_DO/` pod nazwą `XXXXXX_[krotki_opis].md`
> (`XXXXXX` = kolejny numer sekwencyjny z zerami wiodącymi). Lokalizacja pliku
> (`TO_DO/` → `IN_PROGRESS/` → `DONE/`) oznacza status taska i musi być spójna
> z kartą na kanbanie (`03_kanban_board.md`).

- **ID:** XXXXXX
- **Status:** TO DO  <!-- TO DO | IN PROGRESS | DONE — spójny z podfolderem -->
- **Typ:** implementacyjny  <!-- implementacyjny | dokumentacyjny | decyzyjny | infrastrukturalny -->
- **Epik / task nadrzędny:** —  <!-- link, jeśli powstał z dekompozycji -->
- **Powiązane wymagania:** REQ-...  <!-- ID z 01_specification.md; lub "nowe: REQ-..." -->

## Cel / opis
<Co i po co zmieniamy. 1–3 zdania.>

## Acceptance criteria
- [ ] <warunek 1 — weryfikowalny>
- [ ] <warunek 2>
- [ ] <...>

## Powiązanie testów z kryteriami
> Każde kryterium powinno mieć odpowiadający test (jednostkowy/funkcjonalny).

| Acceptance criterion | Test(y) | REQ |
|----------------------|---------|-----|
| <kryterium 1> | <nazwa/plik testu> | REQ-... |

## Definition of Ready (DoR) — sprawdź przed IN PROGRESS
- [ ] Acceptance criteria spisane i weryfikowalne.
- [ ] Wskazane sekcje specyfikacji / ID wymagań (`REQ-...`).
- [ ] Zakres jednoznaczny (brak blokujących pytań).
- [ ] Zależności i ewentualna potrzeba rebuildu zidentyfikowane.
- [ ] Limit WIP pozwala na start (brak innego taska w IN PROGRESS).

## Definition of Done (DoD) — sprawdź przed DONE
- [ ] Acceptance criteria spełnione.
- [ ] Testy (jednostkowe i funkcjonalne) zaimplementowane i powiązane z kryteriami/REQ.
- [ ] **Pełny** zestaw testów projektu — wszystkie zielone.
- [ ] Zaktualizowane: `01_specification.md`, `02_architecture.md`, `CHANGELOG.md`, charter (wg potrzeb).
- [ ] ADR zapisane dla nietrywialnych decyzji (jeśli dotyczy).
- [ ] Lekka weryfikacja spójności spec-system w obszarze zmiany.
- [ ] Kanban + lokalizacja pliku = DONE; `WORKLOG.md` wyczyszczony.

## Notatki / linki
- ADR: <link, jeśli dotyczy>
- Inne: <...>
