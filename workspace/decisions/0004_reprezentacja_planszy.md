# 0004 — Reprezentacja planszy i konwencje współrzędnych

- **ID:** 0004
- **Status:** Zaakceptowany
- **Data:** 2026-05-30
- **Powiązane:** REQ-001, REQ-008, NFR-002, NFR-003, task 000003, ADR 0001, ADR 0002

## Kontekst
Task 000003 wprowadza model domeny silnika `core`. Wszystkie kolejne taski reguł
(000004 ruchy/bicia, 000005 damka, 000006 koniec gry, 000007 AI) oraz render w `web`
będą zależeć od przyjętej **reprezentacji planszy** i **konwencji współrzędnych**.
Trzeba je ustalić raz, jednoznacznie, bo zmiana później byłaby kosztowna.

Siły / ograniczenia:
- Gra toczy się **wyłącznie na ciemnych polach** (AC 000003); połowa pól nigdy nie
  jest grywalna.
- `core` musi być **izomorficzny i czysty** (NFR-002, ADR 0002) — bez zależności
  platformowych; stan musi być **JSON-serializowalny** (REST `apply-move`,
  postMessage do Web Workera).
- Generator ruchów (000004+) intensywnie liczy sąsiadów po przekątnej
  (`row±1, col±1`) — adresowanie powinno być dla tego wygodne.
- Czytelność i testowalność (NFR-003).

## Rozważane opcje
1. **Siatka 8×8 (row-major) z inwariantem „tylko ciemne pola”.**
   `Board = ReadonlyArray<ReadonlyArray<Square>>`, `Square = Piece | null`; pola
   jasne **zawsze** `null` (inwariant), bierki tylko na polach grywalnych. Iteracja
   silnika po polach grywalnych przez `playablePositions()`.
   - **Zalety:** naturalne adresowanie `(row,col)`; sąsiad po przekątnej to proste
     `row±1, col±1` + kontrola granic/parzystości; czytelne dla renderu i testów;
     trywialnie JSON-serializowalne.
   - **Wady:** przechowuje 32 zawsze-puste pola jasne (pomijalny narzut pamięci).
2. **Tablica 32 pól (tylko ciemne, indeks 0–31).**
   - **Zalety:** najbardziej zwarta; „fizycznie” tylko ciemne pola.
   - **Wady:** liczenie sąsiada po przekątnej wymaga konwersji indeks↔(row,col) tam
     i z powrotem przy każdym kroku generatora — więcej miejsc na błąd; mniej czytelne;
     render i tak potrzebuje (row,col).
3. **Mapa `Position → Piece` (tylko zajęte pola).**
   - **Zalety:** zwarta dla rzadkich plansz.
   - **Wady:** klucze obiektowe/serializacja niewygodne; brak naturalnej iteracji po
     polach; gorsze dla deterministycznego, indeksowanego generatora ruchów.

## Decyzja
Wybieramy **Opcję 1** — siatkę 8×8 z twardym inwariantem „bierki wyłącznie na polach
grywalnych (ciemnych)”. AC „reprezentacja operuje wyłącznie na ciemnych polach”
realizujemy przez: (a) inwariant (pola jasne zawsze `null`), (b) predykat
`isPlayable(pos)` jako jedyną bramę grywalności, (c) iterator `playablePositions()`,
po którym chodzi cała logika reguł. Adresowanie `(row,col)` zostaje, bo jest
najwygodniejsze dla generatora ruchów i renderu.

**Konwencje współrzędnych (wiążące dla całego repo):**
- `row` 0 = góra … 7 = dół; `col` 0 = lewo … 7 = prawo.
- **Pole grywalne (ciemne) ⇔ `(row + col) % 2 === 1`.** Parzystość `row+col` jest
  niezmiennicza dla ruchu po przekątnej, więc wszystkie pola grywalne są wzajemnie
  osiągalne (spójność geometryczna planszy warcabowej).
- **Strony / ustawienie startowe:** Klon (`Light`) na rzędach **0–2** (góra), Heban
  (`Dark`) na rzędach **5–7** (dół); rzędy 3–4 puste → **12 vs 12** (REQ-001).
- **Heban rozpoczyna** partię (REQ-008).
- **Kierunek „do przodu” (konwencja; formalnie używana od 000004):** Heban gra w górę
  (row malejące), Klon w dół (row rosnące). Awans: Heban na rzędzie 0, Klon na rzędzie 7.

## Konsekwencje
- **Pozytywne:** prosty, deterministyczny generator ruchów (sąsiad = `row±1,col±1`);
  czytelny render i testy; stan JSON-serializowalny dla REST i Web Workera;
  jednoznaczne, raz ustalone konwencje dla wszystkich kolejnych tasków.
- **Negatywne / koszty:** 32 zawsze-puste pola jasne w pamięci (pomijalne); inwariant
  „tylko ciemne pola” trzeba utrzymywać przy zapisie bierek (egzekwowane przez
  konstruktory planszy i pokryte testem).
- **Wpływ na środowisko:** brak — decyzja czysto projektowa, nie zmienia obrazu.
- **Wpływ na specyfikację/architekturę:** doprecyzowuje §4 specyfikacji (reprezentacja
  `Board`/`Square`, konwencje pól); dodane do rejestru ADR w `02_architecture.md` §5.
