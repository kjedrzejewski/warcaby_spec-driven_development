// @warcaby/core — wybór ruchu przez AI (ADR 0006). `chooseMove` jest czystą funkcją:
// ten sam stan + ziarno + parametry → ten sam ruch (NFR-002). AI liczona docelowo
// w Web Workerze (000011), bez blokowania UI (NFR-001).

import type { Difficulty, GameState, Move } from '../domain/types.js';
import { applyMove, legalMoves } from '../rules/moves.js';
import { evaluateMaterial, evaluatePositional } from './evaluate.js';
import { makeRng } from './prng.js';
import { negamax, type Evaluator } from './search.js';

/** Brak legalnych ruchów dla strony na ruchu (partia rozstrzygnięta). */
export class NoLegalMovesError extends Error {
  constructor() {
    super('Brak legalnych ruchów — partia rozstrzygnięta');
    this.name = 'NoLegalMovesError';
  }
}

/** Opcje AI: ziarno losowości i nadpisanie głębokości (do testów/strojenia). */
export interface ChooseMoveOptions {
  readonly seed?: number;
  readonly depth?: number;
}

/** Domyślne głębokości przeszukiwania per poziom (półruchy) — wartości startowe. */
export const DEFAULT_DEPTH: Record<Exclude<Difficulty, 'Easy'>, number> = {
  Medium: 4,
  Hard: 8,
};

const DEFAULT_SEED = 0x9e3779b9; // stała domyślna (produkcja podaje zmienne ziarno)

/**
 * Wybiera ruch dla strony na ruchu wg poziomu trudności (REQ-013/014):
 * - **Easy** — losowy spośród legalnych (respektuje bicie obowiązkowe, bo `legalMoves`
 *   zwraca wtedy tylko bicia);
 * - **Medium** — negamax+α-β, mała głębokość, ocena materiału;
 * - **Hard** — negamax+α-β, większa głębokość, ocena materiał + pozycja.
 *
 * Zawsze zwraca **legalny** ruch. Remis spośród równo najlepszych rozstrzygany
 * deterministycznym PRNG na ziarnie. Rzuca `NoLegalMovesError`, gdy brak ruchów.
 */
export function chooseMove(
  state: GameState,
  difficulty: Difficulty,
  options: ChooseMoveOptions = {},
): Move {
  const moves = legalMoves(state);
  if (moves.length === 0) throw new NoLegalMovesError();

  const rng = makeRng(options.seed ?? DEFAULT_SEED);

  if (difficulty === 'Easy') {
    return moves[rng.nextInt(moves.length)];
  }

  const depth = options.depth ?? DEFAULT_DEPTH[difficulty];
  const evaluate: Evaluator = difficulty === 'Hard' ? evaluatePositional : evaluateMaterial;

  let bestValue = -Infinity;
  let bestMoves: Move[] = [];
  for (const move of moves) {
    // Wartość ruchu = ujemna wartość pozycji przeciwnika po ruchu (negamax).
    const value = -negamax(applyMove(state, move), depth - 1, -Infinity, Infinity, evaluate, 1);
    if (value > bestValue) {
      bestValue = value;
      bestMoves = [move];
    } else if (value === bestValue) {
      bestMoves.push(move);
    }
  }
  return bestMoves[rng.nextInt(bestMoves.length)];
}
