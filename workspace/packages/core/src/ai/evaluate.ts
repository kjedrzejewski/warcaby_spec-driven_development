// @warcaby/core — funkcje oceny pozycji dla AI (ADR 0006). Zwracają wartość z
// perspektywy strony NA RUCHU (state.turn): dodatnia = korzystna dla niej.

import { pieceAt, playablePositions } from '../domain/board.js';
import { BOARD_SIZE, type GameState, type Piece, type Position } from '../domain/types.js';

/** Wartości materiału (setne piona). Damka warta ~1.75 piona. */
export const MAN_VALUE = 100;
export const KING_VALUE = 175;

/** Ocena czysto materiałowa (poziom „średni”, REQ-014). */
export function evaluateMaterial(state: GameState): number {
  const side = state.turn;
  let score = 0;
  for (const pos of playablePositions()) {
    const piece = pieceAt(state.board, pos);
    if (piece === null) continue;
    const v = piece.type === 'King' ? KING_VALUE : MAN_VALUE;
    score += piece.color === side ? v : -v;
  }
  return score;
}

/** Postęp piona ku rzędowi awansu (0 = pole startowe … rośnie ku promocji). */
function manAdvancement(piece: Piece, pos: Position): number {
  // Heban awansuje na rzędzie 0 (gra w górę), Klon na rzędzie 7 (w dół).
  return piece.color === 'Dark' ? BOARD_SIZE - 1 - pos.row : pos.row;
}

/**
 * Ocena materiał + pozycja (poziom „trudny”, REQ-014): premia za postęp pionów ku
 * promocji, kontrolę centralnych kolumn i obronę własnego tylnego rzędu (utrudnia
 * awans przeciwnika). Z perspektywy strony na ruchu.
 */
export function evaluatePositional(state: GameState): number {
  const side = state.turn;
  let score = 0;
  for (const pos of playablePositions()) {
    const piece = pieceAt(state.board, pos);
    if (piece === null) continue;

    let v = piece.type === 'King' ? KING_VALUE : MAN_VALUE;
    if (piece.type === 'Man') {
      v += 2 * manAdvancement(piece, pos); // postęp ku promocji
    }
    // Kontrola centrum (kolumny 2–5) — drobna premia.
    if (pos.col >= 2 && pos.col <= 5) v += 2;
    // Obrona tylnego rzędu (utrudnia awans przeciwnika).
    const homeRow = piece.color === 'Dark' ? BOARD_SIZE - 1 : 0;
    if (piece.type === 'Man' && pos.row === homeRow) v += 4;

    score += piece.color === side ? v : -v;
  }
  return score;
}
