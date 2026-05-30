import { describe, it, expect } from 'vitest';
import {
  createInitialState,
  pieceAt,
  type Color,
  type GameState,
  type Piece,
  type Square,
} from '@warcaby/core';
import { GameController } from './controller.js';

const man = (color: Color): Piece => ({ color, type: 'Man' });

function blank(): Square[][] {
  return Array.from({ length: 8 }, () => Array.from({ length: 8 }, (): Square => null));
}

function st(board: Square[][], turn: Color, extra: Partial<GameState> = {}): GameState {
  return {
    board,
    turn,
    status: { kind: 'InProgress' },
    history: [],
    mode: 'HumanVsHuman',
    noProgressCounter: 0,
    ...extra,
  };
}

describe('GameController — cofanie ruchu (REQ-015)', () => {
  it('canUndo zmienia się, a undo przywraca poprzedni stan', () => {
    const c = new GameController(createInitialState());
    expect(c.canUndo()).toBe(false);
    c.playMove(c.legalMoves()[0]);
    expect(c.canUndo()).toBe(true);
    expect(c.getState().turn).toBe('Light');

    expect(c.undo()).toBe(true);
    expect(c.getState().turn).toBe('Dark');
    expect(c.getState().history).toHaveLength(0);
    expect(c.canUndo()).toBe(false);
  });

  it('cofnięcie bicia przywraca zbite bierki (pełny snapshot)', () => {
    const b = blank();
    b[4][3] = man('Dark');
    b[3][2] = man('Light');
    b[6][7] = man('Light'); // by partia nie kończyła się od razu
    const c = new GameController(st(b, 'Dark'));
    const capture = c.legalMoves().find((m) => m.captures.length > 0)!;
    c.playMove(capture);
    expect(pieceAt(c.getState().board, { row: 3, col: 2 })).toBeNull();

    c.undo();
    expect(pieceAt(c.getState().board, { row: 3, col: 2 })).toEqual(man('Light'));
    expect(pieceAt(c.getState().board, { row: 4, col: 3 })).toEqual(man('Dark'));
    expect(c.getState().turn).toBe('Dark');
  });

  it('reset czyści historię cofania', () => {
    const c = new GameController(createInitialState());
    c.playMove(c.legalMoves()[0]);
    c.reset(createInitialState());
    expect(c.canUndo()).toBe(false);
  });
});
