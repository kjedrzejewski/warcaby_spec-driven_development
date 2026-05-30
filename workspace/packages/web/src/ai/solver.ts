// @warcaby/web — solver AI: asynchroniczny wybór ruchu (ADR 0006/0007). W produkcji
// liczony w Web Workerze (nieblokujące UI, NFR-001); `localSolver` (synchroniczny core)
// służy do testów i jako fallback.

import { chooseMove, type Difficulty, type GameState, type Move } from '@warcaby/core';

/** Asynchroniczny wybór ruchu AI dla stanu i poziomu trudności. */
export type AiSolver = (state: GameState, difficulty: Difficulty) => Promise<Move>;

/** Solver liczący lokalnie w bieżącym wątku (core.chooseMove) — testy/fallback. */
export function localSolver(seed?: number): AiSolver {
  return (state, difficulty) =>
    Promise.resolve(chooseMove(state, difficulty, seed === undefined ? {} : { seed }));
}
