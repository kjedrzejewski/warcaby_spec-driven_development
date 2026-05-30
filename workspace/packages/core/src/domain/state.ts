// @warcaby/core — budowa stanu początkowego partii. Task 000003 (REQ-001/008).

import { createInitialBoard } from './board.js';
import type { Difficulty, GameMode, GameState } from './types.js';

/** Opcje startu partii: tryb i (dla vs AI) poziom trudności. */
export interface InitialStateOptions {
  readonly mode?: GameMode;
  readonly difficulty?: Difficulty;
}

/**
 * Stan początkowy partii (REQ-001): plansza 12 vs 12 na ciemnych polach, tura
 * **Hebana** (`Dark` rozpoczyna — REQ-008), status „w toku”, pusta historia,
 * zerowy licznik braku postępu. Domyślny tryb to hot-seat (HumanVsHuman).
 *
 * Funkcja jest czysta i deterministyczna (NFR-002): brak argumentów → zawsze ten
 * sam stan startowy.
 */
export function createInitialState(options: InitialStateOptions = {}): GameState {
  const mode: GameMode = options.mode ?? 'HumanVsHuman';
  const base: GameState = {
    board: createInitialBoard(),
    turn: 'Dark',
    status: { kind: 'InProgress' },
    history: [],
    mode,
    noProgressCounter: 0,
  };
  return options.difficulty === undefined ? base : { ...base, difficulty: options.difficulty };
}
