# 0006 — Podejście AI: minimax + alfa-beta, ocena pozycji, deterministyczne ziarno

- **ID:** 0006
- **Status:** Zaakceptowany
- **Data:** 2026-05-30
- **Powiązane:** REQ-013, REQ-014, NFR-001, NFR-002, task 000007, ADR 0002

## Kontekst
Task 000007 wprowadza AI w `core` z **3 poziomami** (REQ-014): łatwy (ruch ~losowy),
średni (przeszukiwanie o ograniczonej głębokości + prosta ocena), trudny (głębsze
przeszukiwanie + lepsza ocena). AI ma być **czysta i deterministyczna** (NFR-002,
testowalna) oraz liczona **w przeglądarce, bez blokowania UI** (Web Worker, 000011;
cel czasu „trudny” ~1–2 s, NFR-001). `core` jest izomorficzny — bez zależności
platformowych (ADR 0002), więc i bez `Math.random`/zegarów wbudowanych w logikę.

## Rozważane opcje
1. **Negamax + alfa-beta ze stałą głębokością per poziom + ocena heurystyczna; losowość
   z własnego PRNG na ziarnie.**
   - **Zalety:** prosty, klasyczny, wystarczająco silny dla 8×8 MVP; α-β znacząco tnie
     drzewo (NFR-001); deterministyczny przy ustalonym ziarnie (testy, NFR-002);
     czysty, izomorficzny (PRNG bez zależności platformowych).
   - **Wady:** stała głębokość nie gwarantuje twardego limitu czasu (różne pozycje =
     różny czas) — akceptowalne na MVP; ewentualne iteracyjne pogłębianie z budżetem
     czasu można dołożyć w workerze (000011) bez zmiany rdzenia.
2. **Iteracyjne pogłębianie z twardym limitem czasu (zegar).**
   - **Zalety:** twardy budżet czasu (NFR-001).
   - **Wady:** wymaga zegara w rdzeniu (łamie czystość/determinizm testów); lepiej
     dołożyć jako opakowanie w workerze.
3. **MCTS / sieci.** Przerost formy nad treścią dla 8×8 MVP; trudniejsze, mniej
   deterministyczne. Odrzucone.

## Decyzja
**Opcja 1.** Jedna funkcja przeszukiwania **negamax + alfa-beta** parametryzowana
**głębokością** i **funkcją oceny**; poziomy różnią się głębokością i oceną:
- **Easy:** ruch losowy spośród `legalMoves` (PRNG na ziarnie) — respektuje bicie
  obowiązkowe, bo `legalMoves` zwraca wtedy tylko bicia (REQ-014).
- **Medium:** negamax+α-β, **mała głębokość** (domyślnie 4 półruchy), ocena **materiału**.
- **Hard:** negamax+α-β, **większa głębokość** (domyślnie 8), ocena **materiał + pozycja**
  (awans pionów, kontrola centrum, obrona tylnego rzędu). Alfa-beta jawnie dla „trudny”.

Szczegóły:
- **Terminale:** rozstrzygane przez `GameStatus` z `applyMove` — przegrana strony na
  ruchu = `-(WIN - ply)` (szybsza wygrana preferowana), remis = `0`.
- **Porządkowanie ruchów:** bicia (więcej zbić) i awanse najpierw — lepsze przycinanie.
- **Losowość/determinizm:** **mulberry32** (PRNG na ziarnie) — wybór Easy oraz **remis
  spośród równo najlepszych** ruchów; przy ustalonym ziarnie wynik jest powtarzalny
  (NFR-002). W produkcji worker podaje zmienne ziarno (różne partie), w testach — stałe.
- **Czystość:** brak `Math.random`/zegara w logice; `chooseMove(state, difficulty, opts)`
  jest czystą funkcją wejścia (opcjonalne `seed`, `depth`).

## Konsekwencje
- **Pozytywne:** silnik AI czysty, deterministyczny i testowalny; 3 wyraźnie różne
  poziomy; α-β spełnia NFR-001 dla rozsądnych głębokości; gotowe do uruchomienia w
  Web Workerze (000011) bez zmian rdzenia.
- **Negatywne / koszty:** stała głębokość = zmienny czas między pozycjami; twardy
  budżet czasu (iteracyjne pogłębianie) ewentualnie w workerze (000011). Domyślne
  głębokości to wartości startowe do strojenia (NFR-001).
- **Wpływ na środowisko:** brak (czysty TS, bez nowych zależności).
- **Wpływ na specyfikację/architekturę:** doprecyzowuje REQ-014 (mechanika poziomów)
  i §5.3 (AI w workerze); rejestr ADR w `02_architecture.md` §5.
