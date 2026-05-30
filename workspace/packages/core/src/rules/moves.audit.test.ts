// Testy „domykające” luki w pokryciu wskazane przez adversarialną weryfikację reguł
// (workflow verify-checkers-man-rules, 0 potwierdzonych błędów). Utrwalają przez
// applyMove zachowanie już zaimplementowane: egzekwowanie bicia obowiązkowego i
// wymuszonej kontynuacji, walidację strony/pola, symetrię tur, reset licznika,
// niemutowalność i brak bicia wstecz pionem (REQ-004/005/008/009, NFR-002).

import { describe, it, expect } from 'vitest';
import {
  IllegalMoveError,
  applyMove,
  createInitialState,
  legalMoves,
  pieceAt,
  type Color,
  type GameState,
  type Move,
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

describe('applyMove egzekwuje bicie obowiązkowe i wymuszoną kontynuację', () => {
  it('odrzuca ruch zwykły, gdy istnieje bicie obowiązkowe (REQ-005)', () => {
    const b = blank();
    b[4][3] = man('Dark');
    b[3][2] = man('Light'); // wymusza bicie
    const simple: Move = {
      from: { row: 4, col: 3 },
      to: { row: 3, col: 4 }, // legalny geometrycznie ruch zwykły, ale bicie obowiązkowe
      captures: [],
      promotion: false,
    };
    expect(() => applyMove(st(b, 'Dark'), simple)).toThrow(IllegalMoveError);
  });

  it('odrzuca krótszy wariant łańcucha przy wymuszonej kontynuacji (REQ-004)', () => {
    const b = blank();
    b[5][4] = man('Dark');
    b[4][3] = man('Light');
    b[2][1] = man('Light'); // pełny łańcuch (5,4)->(1,0)
    const shortVariant: Move = {
      from: { row: 5, col: 4 },
      to: { row: 3, col: 2 }, // zatrzymanie po 1 skoku — nielegalne
      captures: [{ row: 4, col: 3 }],
      promotion: false,
    };
    expect(() => applyMove(st(b, 'Dark'), shortVariant)).toThrow(IllegalMoveError);
  });
});

describe('applyMove — walidacja strony i pola (REQ-009)', () => {
  it('odrzuca ruch bierką przeciwnika (nie ta strona na ruchu)', () => {
    const state = createInitialState(); // tura Dark
    const lightMove: Move = {
      from: { row: 2, col: 1 }, // bierka Klonu (Light)
      to: { row: 3, col: 0 },
      captures: [],
      promotion: false,
    };
    expect(() => applyMove(state, lightMove)).toThrow(IllegalMoveError);
  });
});

describe('applyMove — tura, licznik, niemutowalność', () => {
  it('naprzemienność tur działa też Light → Dark (REQ-008, symetria)', () => {
    const b = blank();
    b[3][2] = man('Light');
    const state = st(b, 'Light');
    const next = applyMove(state, legalMoves(state)[0]);
    expect(next.turn).toBe('Dark');
  });

  it('bicie zeruje licznik braku postępu nawet gdy był niezerowy (REQ-011)', () => {
    const b = blank();
    b[4][3] = man('Dark');
    b[3][2] = man('Light');
    const state = st(b, 'Dark', { noProgressCounter: 5 });
    const capture = legalMoves(state).find((m) => m.captures.length > 0)!;
    expect(applyMove(state, capture).noProgressCounter).toBe(0);
  });

  it('nie mutuje planszy wejściowej (NFR-002)', () => {
    const b = blank();
    b[4][3] = man('Dark');
    b[3][2] = man('Light');
    const state = st(b, 'Dark');
    const capture = legalMoves(state).find((m) => m.captures.length > 0)!;
    applyMove(state, capture);
    // oryginał nietknięty: bita bierka i pion startowy nadal na swoich polach
    expect(pieceAt(state.board, { row: 3, col: 2 })).toEqual(man('Light'));
    expect(pieceAt(state.board, { row: 4, col: 3 })).toEqual(man('Dark'));
    expect(state.history).toHaveLength(0);
  });
});

describe('pion nie bije do tyłu (reguła angielska)', () => {
  it('Heban z przeciwnikiem za plecami nie generuje bicia wstecz', () => {
    const b = blank();
    b[3][2] = man('Dark');
    b[4][3] = man('Light'); // za Hebanem (w dół); bicie wstecz prowadziłoby na (5,4)
    const moves = legalMoves(st(b, 'Dark'));
    expect(moves.every((m) => m.captures.length === 0)).toBe(true);
    expect(moves).toHaveLength(2); // tylko ruchy zwykłe do przodu (2,1) i (2,3)
    expect(moves.every((m) => m.to.row === 2)).toBe(true);
  });
});
