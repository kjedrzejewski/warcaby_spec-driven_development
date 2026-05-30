// @warcaby/core — przeszukiwanie negamax + alfa-beta dla AI (ADR 0006). Czyste,
// deterministyczne. Terminale rozstrzygane przez GameStatus (ustawiany w applyMove).

import { isGameOver, type GameState, type Move } from '../domain/types.js';
import { applyMove, legalMoves } from '../rules/moves.js';

/** Funkcja oceny pozycji (z perspektywy strony na ruchu). */
export type Evaluator = (state: GameState) => number;

/** Duża wartość reprezentująca wygraną/przegraną (z marginesem na korektę o `ply`). */
export const WIN_SCORE = 1_000_000;

/**
 * Heurystyka porządkowania ruchów dla lepszego przycinania α-β: najpierw bicia
 * (im więcej zbić, tym wcześniej), potem awanse.
 */
function orderMoves(moves: Move[]): Move[] {
  return [...moves].sort((a, b) => {
    if (b.captures.length !== a.captures.length) return b.captures.length - a.captures.length;
    return Number(b.promotion) - Number(a.promotion);
  });
}

/**
 * Negamax z odcięciami alfa-beta. Zwraca wartość pozycji z perspektywy strony na
 * ruchu. `ply` to głębokość od korzenia (preferuje szybsze wygrane / wolniejsze
 * przegrane). Pozycja przegrana strony na ruchu (brak bierek/ruchów) = `-(WIN-ply)`,
 * remis = `0` (status ustawiany przez applyMove; dla korzenia status InProgress).
 */
export function negamax(
  state: GameState,
  depth: number,
  alpha: number,
  beta: number,
  evaluate: Evaluator,
  ply = 0,
): number {
  if (isGameOver(state.status)) {
    // Wygrana w GameStatus oznacza, że strona NA RUCHU przegrała (computeStatus).
    return state.status.kind === 'Draw' ? 0 : -(WIN_SCORE - ply);
  }
  if (depth <= 0) return evaluate(state);

  const moves = orderMoves(legalMoves(state));
  // moves nie jest puste: pusty zbiór ruchów → applyMove ustawiłby status Win,
  // złapany przez isGameOver wyżej. Dla korzenia (InProgress) ruchy istnieją.

  let best = -Infinity;
  let a = alpha;
  for (const move of moves) {
    const value = -negamax(applyMove(state, move), depth - 1, -beta, -a, evaluate, ply + 1);
    if (value > best) best = value;
    if (best > a) a = best;
    if (a >= beta) break; // odcięcie
  }
  return best;
}
