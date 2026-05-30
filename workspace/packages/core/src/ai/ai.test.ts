// AI: legalność ruchu, respektowanie bicia obowiązkowego (Easy), determinizm per
// ziarno, jakość gry (Hard preferuje korzystniejszy wariant), brak ruchów, czas
// (NFR-001). REQ-013/014.

import { describe, it, expect } from 'vitest';
import {
  NoLegalMovesError,
  applyMove,
  chooseMove,
  createInitialState,
  legalMoves,
  movesEqual,
  type Color,
  type Difficulty,
  type GameState,
  type Piece,
  type Square,
} from '../index.js';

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

const DIFFICULTIES: Difficulty[] = ['Easy', 'Medium', 'Hard'];
const isLegal = (state: GameState, m: ReturnType<typeof chooseMove>): boolean =>
  legalMoves(state).some((lm) => movesEqual(lm, m));

describe('AI — legalność (REQ-013)', () => {
  it('każdy poziom zwraca legalny ruch w pozycji startowej', () => {
    const state = createInitialState();
    for (const d of DIFFICULTIES) {
      expect(isLegal(state, chooseMove(state, d, { seed: 1 }))).toBe(true);
    }
  });

  it('rzuca NoLegalMovesError, gdy brak legalnych ruchów', () => {
    const b = blank();
    b[7][0] = man('Light'); // zablokowany w narożniku
    expect(() => chooseMove(st(b, 'Light'), 'Hard')).toThrow(NoLegalMovesError);
  });
});

describe('AI — bicie obowiązkowe (REQ-014, łatwy)', () => {
  it('Easy wybiera bicie, gdy jest obowiązkowe', () => {
    const b = blank();
    b[4][3] = man('Dark');
    b[3][2] = man('Light'); // wymusza bicie
    const state = st(b, 'Dark');
    for (let seed = 0; seed < 10; seed++) {
      expect(chooseMove(state, 'Easy', { seed }).captures.length).toBeGreaterThan(0);
    }
  });
});

describe('AI — determinizm (NFR-002)', () => {
  it('ten sam stan + ziarno → ten sam ruch', () => {
    const state = createInitialState();
    for (const d of DIFFICULTIES) {
      const a = chooseMove(state, d, { seed: 42 });
      const c = chooseMove(state, d, { seed: 42 });
      expect(movesEqual(a, c)).toBe(true);
    }
  });
});

describe('AI — jakość przeszukiwania (REQ-014, trudny)', () => {
  it('Hard preferuje bicie 2 bierek zamiast 1 (więcej materiału)', () => {
    const b = blank();
    b[5][4] = man('Dark');
    b[4][3] = man('Light'); // łańcuch: (4,3) → (2,1) = 2 bicia
    b[2][1] = man('Light');
    b[4][5] = man('Light'); // alternatywa: 1 bicie
    const state = st(b, 'Dark');
    const move = chooseMove(state, 'Hard', { seed: 1 });
    expect(move.captures.length).toBe(2);
  });

  it('Hard wykonuje ruch prowadzący do zbicia ostatniej bierki (wygrana)', () => {
    const b = blank();
    b[4][3] = man('Dark');
    b[3][2] = man('Light'); // jedyna bierka przeciwnika
    const state = st(b, 'Dark');
    const next = applyMove(state, chooseMove(state, 'Hard', { seed: 1 }));
    expect(next.status).toEqual({ kind: 'Win', winner: 'Dark' });
  });
});

describe('AI — czas (NFR-001, orientacyjnie)', () => {
  it('Hard wybiera ruch w pozycji startowej w rozsądnym czasie', () => {
    const state = createInitialState();
    const t0 = Date.now();
    chooseMove(state, 'Hard', { seed: 1 });
    expect(Date.now() - t0).toBeLessThan(3000);
  });
});
