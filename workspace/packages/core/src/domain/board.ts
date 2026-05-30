// @warcaby/core — plansza: predykaty pól, dostęp do bierek i budowa planszy.
// Reprezentacja i konwencje: decisions/0004_reprezentacja_planszy.md. Task 000003.

import {
  BOARD_SIZE,
  ROWS_PER_SIDE,
  type Board,
  type Color,
  type Piece,
  type Position,
  type Square,
} from './types.js';

/** Czy pozycja mieści się w granicach planszy 8×8. */
export function isInside(pos: Position): boolean {
  return pos.row >= 0 && pos.row < BOARD_SIZE && pos.col >= 0 && pos.col < BOARD_SIZE;
}

/**
 * Czy pole jest grywalne (ciemne) — gra toczy się wyłącznie na takich polach.
 * Pole grywalne ⇔ w granicach planszy oraz `(row + col)` nieparzyste (ADR 0004).
 */
export function isPlayable(pos: Position): boolean {
  return isInside(pos) && (pos.row + pos.col) % 2 === 1;
}

/** Czy dwie pozycje są tym samym polem. */
export function positionsEqual(a: Position, b: Position): boolean {
  return a.row === b.row && a.col === b.col;
}

/**
 * Bierka na danym polu lub `null` (pole puste / poza planszą / jasne).
 * Jedyna brama odczytu planszy w silniku.
 */
export function pieceAt(board: Board, pos: Position): Square {
  if (!isInside(pos)) return null;
  return board[pos.row][pos.col];
}

/**
 * Wszystkie pola grywalne (ciemne) w stałej kolejności row-major (32 pozycje).
 * Cała logika reguł iteruje po polach przez ten generator — realizacja zasady
 * „operuje wyłącznie na ciemnych polach” (ADR 0004).
 */
export function playablePositions(): Position[] {
  const out: Position[] = [];
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (isPlayable({ row, col })) out.push({ row, col });
    }
  }
  return out;
}

/** Pusta plansza 8×8 (wszystkie pola `null`). */
export function emptyBoard(): Board {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, (): Square => null),
  );
}

/**
 * Płytka kopia planszy z niezależnymi rzędami (bierki współdzielone — są
 * niemutowalne). Podstawa niemutowalnych aktualizacji w silniku (NFR-002).
 */
export function cloneBoard(board: Board): Square[][] {
  return board.map((row) => row.slice());
}

/**
 * Plansza w ustawieniu startowym (REQ-001): Klon (`Light`) na rzędach 0…2 (góra),
 * Heban (`Dark`) na rzędach 5…7 (dół), rzędy środkowe puste — po 12 pionów na
 * polach grywalnych każdej strony. Inwariant „tylko ciemne pola” zachowany.
 */
export function createInitialBoard(): Board {
  const board: Square[][] = Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, (): Square => null),
  );
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (!isPlayable({ row, col })) continue;
      let color: Color | null = null;
      if (row < ROWS_PER_SIDE) color = 'Light';
      else if (row >= BOARD_SIZE - ROWS_PER_SIDE) color = 'Dark';
      if (color !== null) {
        const piece: Piece = { color, type: 'Man' };
        board[row][col] = piece;
      }
    }
  }
  return board;
}

/**
 * Liczba bierek na planszy; gdy podano `color` — tylko danej strony.
 * Liczy wyłącznie zajęte pola grywalne (jasne i tak są puste wg inwariantu).
 */
export function countPieces(board: Board, color?: Color): number {
  let n = 0;
  for (const { row, col } of playablePositions()) {
    const piece = board[row][col];
    if (piece !== null && (color === undefined || piece.color === color)) n++;
  }
  return n;
}
