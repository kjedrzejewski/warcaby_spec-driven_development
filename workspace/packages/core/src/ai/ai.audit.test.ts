// Testy domykające luki wskazane przez adversarialną weryfikację AI (0 potwierdzonych
// błędów): bezpośredni PRNG, perspektywa/znaki ocen, pełny zakres losowania Easy,
// deterministyczny tie-break, wpływ oceny pozycyjnej na wybór Hard.

import { describe, it, expect } from 'vitest';
import {
  chooseMove,
  evaluateMaterial,
  evaluatePositional,
  makeRng,
  moveKey,
  type Color,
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

describe('PRNG (mulberry32)', () => {
  it('jest deterministyczny dla danego ziarna i różny dla różnych ziaren', () => {
    const a = [0, 0, 0].map(() => 0);
    const r1 = makeRng(123);
    const r2 = makeRng(123);
    const r3 = makeRng(124);
    const s1 = a.map(() => r1.next());
    const s2 = a.map(() => r2.next());
    const s3 = a.map(() => r3.next());
    expect(s1).toEqual(s2);
    expect(s1).not.toEqual(s3);
  });

  it('nextInt zwraca wartości w [0, n)', () => {
    const r = makeRng(7);
    for (let i = 0; i < 200; i++) {
      const v = r.nextInt(5);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(5);
      expect(Number.isInteger(v)).toBe(true);
    }
  });
});

describe('ocena — perspektywa i znaki', () => {
  it('materiał: strona z przewagą ma dodatnią ocenę, przeciwnik ujemną', () => {
    const b = blank();
    b[4][3] = man('Dark');
    b[5][2] = man('Dark'); // Heban: 2 bierki
    b[2][1] = man('Light'); // Klon: 1 bierka
    expect(evaluateMaterial(st(b, 'Dark'))).toBeGreaterThan(0);
    expect(evaluateMaterial(st(b, 'Light'))).toBeLessThan(0);
  });

  it('pozycyjna: pion bardziej zaawansowany i centralny oceniany wyżej', () => {
    const advanced = blank();
    advanced[1][4] = man('Dark'); // blisko promocji + centrum
    const back = blank();
    back[6][1] = man('Dark'); // ledwie ruszony, przy krawędzi
    expect(evaluatePositional(st(advanced, 'Dark'))).toBeGreaterThan(
      evaluatePositional(st(back, 'Dark')),
    );
  });
});

describe('Easy — pełny zakres losowania', () => {
  it('na przestrzeni ziaren wybiera KAŻDY z legalnych ruchów (brak off-by-one)', () => {
    const b = blank();
    b[4][3] = man('Dark'); // dwa ruchy: (3,2) i (3,4)
    const state = st(b, 'Dark');
    const chosen = new Set<string>();
    for (let seed = 0; seed < 30; seed++) chosen.add(moveKey(chooseMove(state, 'Easy', { seed })));
    expect(chosen.size).toBe(2);
  });
});

describe('tie-break — deterministyczny PRNG spośród równo najlepszych', () => {
  it('przy dwóch równie wygrywających ruchach różne ziarna dają oba', () => {
    const b = blank();
    b[4][3] = man('Dark'); // jedyna bierka — oba ruchy eliminują przeciwnika (równe)
    const state = st(b, 'Dark');
    const chosen = new Set<string>();
    for (let seed = 0; seed < 30; seed++) chosen.add(moveKey(chooseMove(state, 'Medium', { seed })));
    expect(chosen.size).toBe(2);
  });
});

describe('Hard — ocena pozycyjna wpływa na wybór', () => {
  it('przy równym materiale wybiera ruch ku centrum (ocena pozycyjna)', () => {
    const b = blank();
    b[4][1] = man('Dark'); // ruchy: (3,0) krawędź vs (3,2) centrum
    b[1][6] = man('Light'); // przeciwnik istnieje → pozycja nie jest terminalna
    const state = st(b, 'Dark');
    for (let seed = 0; seed < 5; seed++) {
      const move = chooseMove(state, 'Hard', { depth: 1, seed });
      expect(move.to).toEqual({ row: 3, col: 2 });
    }
  });
});
