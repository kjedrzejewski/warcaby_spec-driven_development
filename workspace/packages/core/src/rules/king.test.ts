// Reguły damki (REQ-007) i domknięcie awansu (REQ-006): ruch/bicie w obu kierunkach
// o 1 pole („krótka” damka angielska), łańcuch ze zmianą kierunku, brak awansu damki,
// wspólne bicie obowiązkowe pionów i damek, inkrement licznika braku postępu.

import { describe, it, expect } from 'vitest';
import {
  applyMove,
  legalMoves,
  pieceAt,
  type Color,
  type GameState,
  type Piece,
  type Square,
} from '../index.js';

const man = (color: Color): Piece => ({ color, type: 'Man' });
const king = (color: Color): Piece => ({ color, type: 'King' });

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

const hasCapture = (m: { captures: readonly unknown[] }): boolean => m.captures.length > 0;

describe('ruch damki (REQ-007)', () => {
  it('damka w środku ma 4 ruchy (oba kierunki po przekątnej)', () => {
    const b = blank();
    b[4][3] = king('Dark');
    const moves = legalMoves(st(b, 'Dark'));
    expect(moves).toHaveLength(4);
    expect(moves.every((m) => !hasCapture(m))).toBe(true);
    expect(moves.every((m) => !m.promotion)).toBe(true); // damka nie awansuje
  });

  it('damka rusza się też „do tyłu” — czego pion nie potrafi', () => {
    const b = blank();
    b[2][3] = king('Dark'); // Heban: „do przodu” = w górę; damka może też w dół
    const moves = legalMoves(st(b, 'Dark'));
    expect(moves).toHaveLength(4);
    expect(moves.some((m) => m.to.row === 3)).toBe(true); // ruch wstecz (w dół)
  });
});

describe('bicie damki (REQ-007)', () => {
  it('damka bije „do tyłu” (kierunek niedostępny dla piona)', () => {
    const b = blank();
    b[4][3] = king('Dark');
    b[5][4] = man('Light'); // za damką (w dół); lądowanie (6,5)
    const moves = legalMoves(st(b, 'Dark'));
    expect(moves).toHaveLength(1);
    expect(moves[0].to).toEqual({ row: 6, col: 5 });
    expect(moves[0].captures).toEqual([{ row: 5, col: 4 }]);
  });

  it('wybór spośród bić w różnych kierunkach jest dowolny', () => {
    const b = blank();
    b[4][3] = king('Dark');
    b[3][2] = man('Light'); // bicie w górę → (2,1)
    b[5][4] = man('Light'); // bicie w dół → (6,5)
    const moves = legalMoves(st(b, 'Dark'));
    expect(moves).toHaveLength(2);
    expect(moves.every(hasCapture)).toBe(true);
    const dests = moves.map((m) => `${m.to.row},${m.to.col}`).sort();
    expect(dests).toEqual(['2,1', '6,5']);
  });

  it('łańcuch damką ze ZMIANĄ kierunku to jeden ruch (wymuszona kontynuacja)', () => {
    const b = blank();
    b[4][5] = king('Dark');
    b[3][4] = man('Light'); // skok w górę-lewo → (2,3)
    b[3][2] = man('Light'); // potem w dół-lewo → (4,1)
    const moves = legalMoves(st(b, 'Dark'));
    expect(moves).toHaveLength(1);
    expect(moves[0].captures).toHaveLength(2);
    expect(moves[0].to).toEqual({ row: 4, col: 1 });
    expect(moves.some((m) => m.captures.length === 1)).toBe(false);

    const next = applyMove(st(b, 'Dark'), moves[0]);
    expect(pieceAt(next.board, { row: 3, col: 4 })).toBeNull();
    expect(pieceAt(next.board, { row: 3, col: 2 })).toBeNull();
    expect(pieceAt(next.board, { row: 4, col: 1 })).toEqual(king('Dark'));
  });
});

describe('awans → damka faktycznie rusza się jako damka (REQ-006 domknięcie)', () => {
  it('damka powstała na ostatnim rzędzie ma pełną mobilność damki', () => {
    const b = blank();
    b[2][3] = king('Dark'); // jak po awansie
    const moves = legalMoves(st(b, 'Dark'));
    expect(moves).toHaveLength(4); // pion miałby tylko 2 (w górę)
    expect(moves.some((m) => m.to.row === 3)).toBe(true); // ruch wsteczny dostępny
  });

  it('damka NIE awansuje ponownie na ostatnim rzędzie', () => {
    const b = blank();
    b[1][2] = king('Dark'); // dojdzie na rząd 0
    const moves = legalMoves(st(b, 'Dark'));
    expect(moves.every((m) => !m.promotion)).toBe(true);
    const toRow0 = moves.find((m) => m.to.row === 0)!;
    const next = applyMove(st(b, 'Dark'), toRow0);
    expect(pieceAt(next.board, toRow0.to)).toEqual(king('Dark')); // nadal damka
  });
});

describe('bicie obowiązkowe obejmuje wspólnie piony i damki (REQ-005)', () => {
  it('bicie pionem wyklucza zwykłe ruchy damki', () => {
    const b = blank();
    b[4][3] = man('Dark');
    b[3][2] = man('Light'); // bicie pionem → (2,1)
    b[6][5] = king('Dark'); // damka tylko z ruchami zwykłymi
    const moves = legalMoves(st(b, 'Dark'));
    expect(moves).toHaveLength(1);
    expect(hasCapture(moves[0])).toBe(true);
    expect(moves[0].from).toEqual({ row: 4, col: 3 });
  });

  it('bicie damką wyklucza zwykłe ruchy piona', () => {
    const b = blank();
    b[4][3] = king('Dark');
    b[5][4] = man('Light'); // bicie damką wstecz → (6,5)
    b[1][2] = man('Dark'); // pion tylko z ruchami zwykłymi
    const moves = legalMoves(st(b, 'Dark'));
    expect(moves).toHaveLength(1);
    expect(moves[0].from).toEqual({ row: 4, col: 3 });
    expect(moves[0].captures).toEqual([{ row: 5, col: 4 }]);
  });
});

describe('bicie damką wracające na pole startowe (przypadek brzegowy)', () => {
  it('damka bije 4 bierki w pętli i wraca na start; warianty deduplikowane do 1', () => {
    const b = blank();
    b[4][5] = king('Dark');
    // cztery bierki w prostokącie wokół ścieżki pętli
    b[3][4] = man('Light');
    b[3][2] = man('Light');
    b[5][2] = man('Light');
    b[5][4] = man('Light');
    const moves = legalMoves(st(b, 'Dark'));
    // dwa kierunki obejścia pętli mają ten sam zbiór bić i from===to → jeden ruch
    expect(moves).toHaveLength(1);
    const loop = moves[0];
    expect(loop.captures).toHaveLength(4);
    expect(loop.to).toEqual(loop.from);
    expect(loop.to).toEqual({ row: 4, col: 5 });

    const next = applyMove(st(b, 'Dark'), loop);
    expect(pieceAt(next.board, { row: 4, col: 5 })).toEqual(king('Dark'));
    for (const p of [
      { row: 3, col: 4 },
      { row: 3, col: 2 },
      { row: 5, col: 2 },
      { row: 5, col: 4 },
    ]) {
      expect(pieceAt(next.board, p)).toBeNull();
    }
    expect(next.turn).toBe('Light');
  });
});

describe('licznik braku postępu — bezbiciowy ruch damki (REQ-011)', () => {
  it('inkrementuje licznik przy zwykłym ruchu damki', () => {
    const b = blank();
    b[4][3] = king('Dark');
    const state = st(b, 'Dark', { noProgressCounter: 3 });
    const simple = legalMoves(state).find((m) => !hasCapture(m))!;
    expect(applyMove(state, simple).noProgressCounter).toBe(4);
  });
});
