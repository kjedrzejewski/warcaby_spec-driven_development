// @warcaby/core — model domeny (typy i stałe). Task 000003 (REQ-001/008, §4 spec).
//
// Zasady (ADR 0002/0004): typy są CZYSTE i JSON-serializowalne (unie literałów
// stringowych + zwykłe obiekty), bez zależności platformowych — ten sam model jedzie
// REST-em (apply-move) i przez postMessage do Web Workera. Konwencje współrzędnych
// i reprezentacja planszy: patrz decisions/0004_reprezentacja_planszy.md.

/** Stałe planszy klasycznych warcabów 8×8 (REQ-001). */
export const BOARD_SIZE = 8;

/** Liczba rzędów obstawionych bierkami po każdej stronie na starcie (REQ-001). */
export const ROWS_PER_SIDE = 3;

/** Liczba bierek startowych na gracza: 3 rzędy × 4 pola grywalne = 12 (REQ-001). */
export const PIECES_PER_SIDE = 12;

/**
 * Kolor bierki (strona). Prezentacja w motywie drewnianym: `Dark` = Heban,
 * `Light` = Klon. Heban (`Dark`) rozpoczyna partię (REQ-008).
 */
export type Color = 'Dark' | 'Light';

/** Rodzaj bierki: zwykły pion (`Man`) lub damka (`King`). */
export type PieceType = 'Man' | 'King';

/** Bierka stojąca na polu grywalnym. */
export interface Piece {
  readonly color: Color;
  readonly type: PieceType;
}

/**
 * Współrzędne pola planszy 8×8. `row` 0 (góra) … 7 (dół), `col` 0 (lewo) … 7 (prawo).
 * Pole jest grywalne (ciemne) ⇔ `(row + col) % 2 === 1` (ADR 0004).
 */
export interface Position {
  readonly row: number;
  readonly col: number;
}

/** Pole planszy: puste (`null`) lub zajęte przez bierkę. Pola jasne są zawsze `null`. */
export type Square = Piece | null;

/**
 * Plansza 8×8 (row-major, niemutowalna). Inwariant (ADR 0004): bierki istnieją
 * wyłącznie na polach grywalnych (ciemnych); pola jasne są zawsze `null`.
 */
export type Board = ReadonlyArray<ReadonlyArray<Square>>;

/**
 * Ruch: pojedynczy krok lub pełna sekwencja bicia. `captures` to pozycje zbitych
 * bierek (puste dla ruchu zwykłego). `promotion` = czy ruch kończy się awansem na
 * damkę. Pełna reprezentacja łańcucha bić doprecyzowana w tasku silnika (000004).
 */
export interface Move {
  readonly from: Position;
  readonly to: Position;
  readonly captures: readonly Position[];
  readonly promotion: boolean;
}

/**
 * Status gry jako tagged union (JSON-serializowalny): gra w toku, wygrana danej
 * strony albo remis (REQ-010/011).
 */
export type GameStatus =
  | { readonly kind: 'InProgress' }
  | { readonly kind: 'Win'; readonly winner: Color }
  | { readonly kind: 'Draw' };

/** Tryb rozgrywki (REQ-012/013). */
export type GameMode = 'HumanVsHuman' | 'HumanVsAI';

/** Poziom trudności AI (REQ-013/014). */
export type Difficulty = 'Easy' | 'Medium' | 'Hard';

/**
 * Pełny stan partii (źródło prawdy trzymane przez klienta; serwer waliduje/stosuje
 * ruchy autorytatywnie — ADR 0002). `noProgressCounter` liczy półruchy bez postępu
 * dla remisu 50-półruchowego (REQ-011). `difficulty` istotne tylko w trybie vs AI.
 */
export interface GameState {
  readonly board: Board;
  readonly turn: Color;
  readonly status: GameStatus;
  readonly history: readonly Move[];
  readonly mode: GameMode;
  readonly difficulty?: Difficulty;
  readonly noProgressCounter: number;
}

/** Strona przeciwna do podanej (naprzemienność tur, REQ-008). */
export function opponent(color: Color): Color {
  return color === 'Dark' ? 'Light' : 'Dark';
}

/** Czy partia jest zakończona (wygrana lub remis) — przeciwieństwo `InProgress`. */
export function isGameOver(status: GameStatus): boolean {
  return status.kind !== 'InProgress';
}
