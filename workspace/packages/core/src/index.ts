// @warcaby/core — izomorficzny silnik reguł i AI (ADR 0001/0002).
//
// Punkt wejścia pakietu: re-eksportuje model domeny (task 000003) oraz metadane.
// Reguły ruchu/bicia, damka, koniec gry i AI dochodzą w taskach 000004+.

export const CORE_NAME = '@warcaby/core';

/** Prosty sanity-check używany w teście scaffoldingowym. */
export function ping(): 'pong' {
  return 'pong';
}

// — Model domeny (REQ-001…, §4 specyfikacji; ADR 0004) —

export type {
  Color,
  PieceType,
  Piece,
  Position,
  Square,
  Board,
  Move,
  GameStatus,
  GameMode,
  Difficulty,
  GameState,
} from './domain/types.js';

export {
  BOARD_SIZE,
  ROWS_PER_SIDE,
  PIECES_PER_SIDE,
  opponent,
  isGameOver,
} from './domain/types.js';

export {
  isInside,
  isPlayable,
  positionsEqual,
  pieceAt,
  playablePositions,
  emptyBoard,
  cloneBoard,
  createInitialBoard,
  countPieces,
} from './domain/board.js';

export { createInitialState } from './domain/state.js';
export type { InitialStateOptions } from './domain/state.js';

// — AI (REQ-013/014; ADR 0006) —

export { chooseMove, NoLegalMovesError, DEFAULT_DEPTH } from './ai/index.js';
export type { ChooseMoveOptions } from './ai/index.js';
export { makeRng } from './ai/prng.js';
export type { Rng } from './ai/prng.js';
export { evaluateMaterial, evaluatePositional, MAN_VALUE, KING_VALUE } from './ai/evaluate.js';
export { negamax, WIN_SCORE } from './ai/search.js';
export type { Evaluator } from './ai/search.js';

// — Reguły ruchu/bicia pionów (REQ-002/003/004/005/006/008/009; ADR 0005) —

export {
  legalMoves,
  applyMove,
  computeStatus,
  DRAW_NO_PROGRESS_PLIES,
  IllegalMoveError,
  moveKey,
  movesEqual,
  manForwardDirections,
  pieceDirections,
  promotionRow,
} from './rules/moves.js';
