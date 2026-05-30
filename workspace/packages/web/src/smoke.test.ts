// Smoke/e2e (000014): pełne partie napędzane przez warstwę gry dochodzą do
// rozstrzygnięcia (wygrana/remis) bez wyjątków, ze spójnym stanem. Sprawdza ścieżki
// H2H oraz vs AI (Easy, Medium). Hard pokryty per-ruch w core (`ai/ai.test.ts`) —
// pełnej partii Hard nie uruchamiamy w smoke ze względu na czas (świadomie).

import { describe, it, expect } from 'vitest';
import {
  PIECES_PER_SIDE,
  countPieces,
  createInitialState,
  type Difficulty,
  type GameState,
} from '@warcaby/core';
import { GameController } from './game/controller.js';
import { AiSession } from './game/ai-session.js';
import { localSolver } from './ai/solver.js';

function assertConsistent(state: GameState): void {
  expect(countPieces(state.board, 'Dark')).toBeLessThanOrEqual(PIECES_PER_SIDE);
  expect(countPieces(state.board, 'Light')).toBeLessThanOrEqual(PIECES_PER_SIDE);
}

describe('smoke — pełne partie do rozstrzygnięcia', () => {
  it('H2H: gra pierwszymi legalnymi ruchami dochodzi do końca', () => {
    const c = new GameController(createInitialState());
    let plies = 0;
    while (c.getState().status.kind === 'InProgress' && plies < 600) {
      c.playMove(c.legalMoves()[0]);
      assertConsistent(c.getState());
      plies += 1;
    }
    expect(c.getState().status.kind).not.toBe('InProgress');
    expect(c.getState().history).toHaveLength(plies);
  });

  it.each<Difficulty>(['Easy', 'Medium'])('vs AI (%s): partia dochodzi do końca', async (difficulty) => {
    const c = new GameController(createInitialState({ mode: 'HumanVsAI', difficulty }));
    const session = new AiSession(c, localSolver(3), { aiSide: 'Dark', difficulty });
    let plies = 0;
    while (c.getState().status.kind === 'InProgress' && plies < 800) {
      if (c.getState().turn === 'Dark') await session.maybePlayAi();
      else c.playMove(c.legalMoves()[0]);
      assertConsistent(c.getState());
      plies += 1;
    }
    expect(c.getState().status.kind).not.toBe('InProgress');
  });
});
