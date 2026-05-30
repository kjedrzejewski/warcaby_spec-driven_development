// @warcaby/web — czysta geometria planszy: metryki i mapowanie pole↔piksel. Bez DOM
// (testowalne w Node). Konwencja współrzędnych jak w core (ADR 0004): row 0 = góra.

import { BOARD_SIZE, type Position } from '@warcaby/core';

/** Metryki rysowanej planszy (kwadratowej) w pikselach logicznych. */
export interface BoardMetrics {
  /** Bok całej planszy (z ramką) w px. */
  readonly boardPx: number;
  /** Grubość drewnianej ramki w px. */
  readonly border: number;
  /** Bok pojedynczego pola w px. */
  readonly square: number;
}

/** Metryki dla zadanego boku planszy; ramka ~4% boku (min 8 px). */
export function computeMetrics(boardPx: number): BoardMetrics {
  const border = Math.max(8, Math.round(boardPx * 0.04));
  const square = (boardPx - 2 * border) / BOARD_SIZE;
  return { boardPx, border, square };
}

/** Lewy-górny róg pola w px. */
export function squareTopLeft(pos: Position, m: BoardMetrics): { x: number; y: number } {
  return { x: m.border + pos.col * m.square, y: m.border + pos.row * m.square };
}

/** Środek pola w px. */
export function squareCenter(pos: Position, m: BoardMetrics): { x: number; y: number } {
  const tl = squareTopLeft(pos, m);
  return { x: tl.x + m.square / 2, y: tl.y + m.square / 2 };
}

/** Pole pod punktem (x,y) w px lub `null`, gdy poza obszarem pól (ramka/poza planszą). */
export function pixelToSquare(x: number, y: number, m: BoardMetrics): Position | null {
  const col = Math.floor((x - m.border) / m.square);
  const row = Math.floor((y - m.border) / m.square);
  if (row < 0 || row >= BOARD_SIZE || col < 0 || col >= BOARD_SIZE) return null;
  return { row, col };
}
