import { describe, it, expect } from 'vitest';
import { createInitialState, legalMoves, movesEqual } from '@warcaby/core';
import { localSolver } from './solver.js';

describe('localSolver', () => {
  it('zwraca (asynchronicznie) legalny ruch', async () => {
    const state = createInitialState();
    const move = await localSolver(1)(state, 'Medium');
    expect(legalMoves(state).some((m) => movesEqual(m, move))).toBe(true);
  });

  it('jest deterministyczny dla danego ziarna', async () => {
    const state = createInitialState();
    const a = await localSolver(7)(state, 'Hard');
    const b = await localSolver(7)(state, 'Hard');
    expect(movesEqual(a, b)).toBe(true);
  });
});
