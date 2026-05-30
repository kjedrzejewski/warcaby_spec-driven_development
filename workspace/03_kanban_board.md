# 03 — Tablica Kanban

Tablica przepływu pracy. **Element kanbana = całościowy proces wprowadzenia jednej
zmiany** (od planu, przez implementację i testy, po aktualizację plików projektowych).
Każda karta zawiera podstawowe informacje i **link do pliku taska**.

## Zasady tablicy

- **Lokalizacja pliku taska = jego status:** `tasks/TO_DO/`, `tasks/IN_PROGRESS/`,
  `tasks/DONE/`. Stan karty na tablicy **musi być spójny** z podfolderem.
- **Limit WIP:** maksymalnie **1** karta w **IN PROGRESS** naraz.
- Przenosząc kartę między kolumnami, **przenieś też plik** taska do odpowiedniego
  podfolderu i odwrotnie.
- Format nazwy pliku taska: `XXXXXX_[krotki_opis].md` (numer sekwencyjny, zera wiodące).

---

## 📋 TO DO

_(pusto — cały backlog implementacyjny zrealizowany; MVP ukończony)_

## 🔄 IN PROGRESS

_(pusto — limit WIP: 1; brak otwartych tasków)_

## ✅ DONE

- **000014 — finisz: jakość, responsywność, smoke**
  → [tasks/DONE/000014_finisz_jakosc.md](tasks/DONE/000014_finisz_jakosc.md)
  Animacja ślizgu, responsywność (mobile), dostępność (focus/klawiatura), smoke H2H+vsAI.
  Weryfikacja warstwy web: 8 defektów odporności naprawionych (8/8 re-check). 136/136. NFR-004/005/006.
- **000013 — web: Undo, nowa gra, status**
  → [tasks/DONE/000013_web_undo_nowa_gra.md](tasks/DONE/000013_web_undo_nowa_gra.md)
  Undo (H2H + pair vs AI), nowa gra/restart, ekran końca. 5 testów. 130/130. REQ-015/016/010/011.
- **000012 — web: warstwa dźwiękowa (Web Audio)**
  → [tasks/DONE/000012_web_dzwiek.md](tasks/DONE/000012_web_dzwiek.md)
  `SoundPlayer` (zdarzenia→dźwięk, mute/głośność trwałe w sesji), backend Web Audio;
  odporne na brak audio (NFR-005). 6 testów. 125/125. REQ-017.
- **000011 — web: tryb vs AI (Web Worker)**
  → [tasks/DONE/000011_web_tryb_ai.md](tasks/DONE/000011_web_tryb_ai.md)
  `AiSession` + Web Worker: AI gra automatycznie, nieblokująco (NFR-001); panel
  trybu/strony/poziomu; wskaźnik „AI myśli”. Test pełnej partii vs AI. 119/119. REQ-013/014.
- **000010 — web: rozgrywka hot-seat (H2H)**
  → [tasks/DONE/000010_web_rozgrywka_hotseat.md](tasks/DONE/000010_web_rozgrywka_hotseat.md)
  `GameController`: selekcja, podświetlenia, bicie obowiązkowe i łańcuch krok-po-kroku,
  zdarzenia; mysz/dotyk/klawiatura (NFR-005). Test pełnej partii H2H. 112/112. REQ-012.
- **000009 — web: render planszy (Canvas, drewno)**
  → [tasks/DONE/000009_web_render_planszy.md](tasks/DONE/000009_web_render_planszy.md)
  Architektura web (ADR 0007); render planszy/bierek (motyw drewniany), wskaźnik
  tury/statusu, skalowanie do kontenera. 10 testów logiki; 97/97. REQ-018/019.
- **000008 — server: autorytatywne REST API**
  → [tasks/DONE/000008_server_api.md](tasks/DONE/000008_server_api.md)
  Fastify: `POST /api/legal-moves`, `POST /api/apply-move` (400 dla nielegalnego),
  walidacja schematu, bezstanowo (ADR 0002, NFR-007). 5 testów inject; 87/87.
- **000007 — core: AI (3 poziomy)**
  → [tasks/DONE/000007_core_ai.md](tasks/DONE/000007_core_ai.md)
  `chooseMove` Easy/Medium/Hard (negamax+α-β, ocena pozycji, PRNG na ziarnie),
  deterministyczne, ~0,7 s „trudny”. Adversarialna weryfikacja: 0 błędów; 14 testów,
  pełny zestaw 82/82. REQ-013/014, NFR-001/002. ADR 0006.
- **000006 — core: zakończenie gry (wygrana/remis)**
  → [tasks/DONE/000006_core_zakonczenie_gry.md](tasks/DONE/000006_core_zakonczenie_gry.md)
  `computeStatus` w `applyMove`: wygrana (brak bierek/blokada), remis po 50 półruchach,
  pierwszeństwo blokady, strażnik zakończonej partii. Silnik reguł `core` kompletny.
  Adversarialna weryfikacja: 0 błędów; 15 nowych testów, pełny zestaw 68/68. REQ-010/011.
- **000005 — core: damka (ruch, bicie)**
  → [tasks/DONE/000005_core_damka.md](tasks/DONE/000005_core_damka.md)
  Damka „krótka” (4 kierunki, 1 pole), łańcuch ze zmianą kierunku, bez awansu; wspólne
  bicie obowiązkowe pionów i damek; domknięcie awansu. Adversarialna weryfikacja:
  0 błędów; 11 nowych testów (w tym pętla→start), pełny zestaw 53/53. REQ-006/007.
- **000004 — core: ruchy i bicia zwykłych pionów**
  → [tasks/DONE/000004_core_ruchy_bicia_pionow.md](tasks/DONE/000004_core_ruchy_bicia_pionow.md)
  `legalMoves`/`applyMove` pionów: ruch do przodu, bicie obowiązkowe i łańcuchowe
  (wymuszona kontynuacja), awans, naprzemienność tur, walidacja (`IllegalMoveError`).
  ADR 0005. Adversarialna weryfikacja: 0 błędów; 21 nowych testów, pełny zestaw 42/42.
  REQ-002/003/004/005/006(awans)/008/009.
- **000003 — core: model domeny, plansza i ustawienie startowe**
  → [tasks/DONE/000003_core_model_domeny.md](tasks/DONE/000003_core_model_domeny.md)
  Typy domenowe (§4 spec) + plansza (siatka 8×8, inwariant „tylko ciemne pola”) +
  `createInitialState()` (12 vs 12, tura Hebana). ADR 0004 (reprezentacja/konwencje).
  18 nowych testów, pełny zestaw 21/21 zielony; typecheck/build OK. REQ-001 (+REQ-008
  strona startowa), NFR-002/003.
- **000015 — Zależności instalowane przez Docker (build-time `npm ci`)**
  → [tasks/DONE/000015_zaleznosci_przez_docker.md](tasks/DONE/000015_zaleznosci_przez_docker.md)
  Zależności wchodzą przez **build obrazu** (`npm ci` z lockfile) + anonimowy wolumen
  `node_modules`; usunięto entrypoint-install. Zweryfikowane po rebuildzie: `npm test`
  3/3 zielone bez ręcznego `npm install`, doraźny install zablokowany (offline). ADR 0003.
- **000002 — Scaffolding monorepo (core/server/web)**
  → [tasks/DONE/000002_scaffolding_monorepo.md](tasks/DONE/000002_scaffolding_monorepo.md)
  Monorepo npm workspaces (TS), Fastify `/healthz` + serwowanie web, Vite, Vitest;
  testy 3/3 zielone, build OK. NFR-003/006.
- **000001 — Inicjalizacja projektu**
  → [tasks/DONE/000001_inicjalizacja_projektu.md](tasks/DONE/000001_inicjalizacja_projektu.md)
  Ustalono cel/domenę (**webowe warcaby 8×8**), spisano specyfikację (REQ-001…019,
  NFR-001…007), podjęto decyzje stacku i rozkładu reguł/AI (ADR 0001, 0002),
  zaktualizowano architekturę i zdekomponowano pracę na backlog 000002–000014.
