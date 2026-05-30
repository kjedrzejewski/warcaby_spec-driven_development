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

// — Pomocnicze do budowy pozycji testowych —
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

const hasCapture = (m: Move): boolean => m.captures.length > 0;

describe('ruch zwykłego piona (REQ-002)', () => {
  it('pion w środku ma 2 ruchy po przekątnej do przodu', () => {
    const b = blank();
    b[4][3] = man('Dark'); // Heban gra w górę (row malejące)
    const moves = legalMoves(st(b, 'Dark'));
    expect(moves).toHaveLength(2);
    expect(moves.every((m) => !hasCapture(m))).toBe(true);
    expect(moves.every((m) => m.to.row === 3)).toBe(true); // tylko do przodu (w górę)
  });

  it('pion przy krawędzi ma tylko 1 ruch', () => {
    const b = blank();
    b[3][0] = man('Dark');
    const moves = legalMoves(st(b, 'Dark'));
    expect(moves).toHaveLength(1);
    expect(moves[0].to).toEqual({ row: 2, col: 1 });
  });

  it('Klon (Light) porusza się w dół (row rosnące) — przeciwnie do Hebana', () => {
    const b = blank();
    b[3][2] = man('Light');
    const moves = legalMoves(st(b, 'Light'));
    expect(moves.every((m) => m.to.row === 4)).toBe(true);
  });

  it('pozycja startowa: Heban ma 7 ruchów otwarcia, wszystkie bezbiciowe', () => {
    const moves = legalMoves(createInitialState());
    expect(moves).toHaveLength(7);
    expect(moves.every((m) => !hasCapture(m))).toBe(true);
    expect(moves.every((m) => !m.promotion)).toBe(true);
  });
});

describe('bicie piona (REQ-003) i obowiązkowość (REQ-005)', () => {
  it('bije do przodu i usuwa bitą bierkę; ruchy zwykłe są pomijane', () => {
    const b = blank();
    b[4][3] = man('Dark');
    b[3][2] = man('Light'); // do zbicia, lądowanie (2,1)
    const moves = legalMoves(st(b, 'Dark'));
    expect(moves).toHaveLength(1); // tylko bicie (obowiązkowe)
    const cap = moves[0];
    expect(hasCapture(cap)).toBe(true);
    expect(cap.to).toEqual({ row: 2, col: 1 });
    expect(cap.captures).toEqual([{ row: 3, col: 2 }]);

    const next = applyMove(st(b, 'Dark'), cap);
    expect(pieceAt(next.board, { row: 3, col: 2 })).toBeNull(); // bita usunięta
    expect(pieceAt(next.board, { row: 2, col: 1 })).toEqual(man('Dark'));
    expect(pieceAt(next.board, { row: 4, col: 3 })).toBeNull();
  });

  it('wybór spośród wielu bić jest dowolny (dwa osobne bicia)', () => {
    const b = blank();
    b[4][3] = man('Dark');
    b[3][2] = man('Light');
    b[3][4] = man('Light');
    const moves = legalMoves(st(b, 'Dark'));
    expect(moves).toHaveLength(2);
    expect(moves.every(hasCapture)).toBe(true);
    const dests = moves.map((m) => `${m.to.row},${m.to.col}`).sort();
    expect(dests).toEqual(['2,1', '2,5']);
  });

  it('bicie zablokowane zajętym lądowaniem → brak bicia, pozostaje ruch zwykły', () => {
    const b = blank();
    b[4][3] = man('Dark');
    b[3][4] = man('Light'); // lądowanie (2,5) zajęte
    b[2][5] = man('Light');
    const moves = legalMoves(st(b, 'Dark'));
    expect(moves.every((m) => !hasCapture(m))).toBe(true);
    expect(moves).toHaveLength(1);
    expect(moves[0].to).toEqual({ row: 3, col: 2 }); // jedyne wolne pole do przodu
  });

  it('nie można bić własnej bierki', () => {
    const b = blank();
    b[4][3] = man('Dark');
    b[3][2] = man('Dark'); // własna — nie do zbicia
    const moves = legalMoves(st(b, 'Dark'));
    expect(moves.every((m) => !hasCapture(m))).toBe(true);
  });
});

describe('bicie łańcuchowe — wymuszona kontynuacja (REQ-004)', () => {
  it('dwa skoki tym samym pionem to jeden ruch; krótszy wariant nielegalny', () => {
    const b = blank();
    b[5][4] = man('Dark');
    b[4][3] = man('Light'); // skok 1 → (3,2)
    b[2][1] = man('Light'); // skok 2 → (1,0)
    const moves = legalMoves(st(b, 'Dark'));
    expect(moves).toHaveLength(1);
    const chain = moves[0];
    expect(chain.to).toEqual({ row: 1, col: 0 });
    expect(chain.captures).toHaveLength(2);
    expect(moves.some((m) => m.captures.length === 1)).toBe(false); // brak wariantu 1-skok

    const next = applyMove(st(b, 'Dark'), chain);
    expect(pieceAt(next.board, { row: 4, col: 3 })).toBeNull();
    expect(pieceAt(next.board, { row: 2, col: 1 })).toBeNull();
    expect(pieceAt(next.board, { row: 1, col: 0 })).toEqual(man('Dark'));
  });
});

describe('awans na damkę (REQ-006)', () => {
  it('ruch zwykły na ostatni rząd awansuje na damkę', () => {
    const b = blank();
    b[1][2] = man('Dark'); // Heban awansuje na rzędzie 0
    const moves = legalMoves(st(b, 'Dark'));
    expect(moves).toHaveLength(2);
    expect(moves.every((m) => m.promotion)).toBe(true);

    const next = applyMove(st(b, 'Dark'), moves[0]);
    expect(pieceAt(next.board, moves[0].to)).toEqual({ color: 'Dark', type: 'King' });
  });

  it('bicie kończące się na ostatnim rzędzie awansuje i kończy turę', () => {
    const b = blank();
    b[2][3] = man('Dark');
    b[1][2] = man('Light'); // bicie → lądowanie (0,1) = rząd awansu
    const moves = legalMoves(st(b, 'Dark'));
    expect(moves).toHaveLength(1);
    expect(moves[0].promotion).toBe(true);
    expect(moves[0].to).toEqual({ row: 0, col: 1 });
    expect(moves[0].captures).toHaveLength(1);

    const next = applyMove(st(b, 'Dark'), moves[0]);
    expect(pieceAt(next.board, { row: 0, col: 1 })).toEqual({ color: 'Dark', type: 'King' });
    expect(next.turn).toBe('Light'); // tura przechodzi (awans kończy łańcuch)
  });
});

describe('applyMove — tura, historia, licznik, walidacja (REQ-008/009)', () => {
  it('zmienia stronę na ruchu, dopisuje historię, zeruje licznik braku postępu', () => {
    const state = createInitialState();
    const move = legalMoves(state)[0];
    const next = applyMove(state, move);
    expect(next.turn).toBe('Light');
    expect(next.history).toHaveLength(1);
    expect(next.noProgressCounter).toBe(0); // ruch piona resetuje (REQ-011)
    expect(state.history).toHaveLength(0); // niemutowalność wejścia
  });

  it('odrzuca ruch nielegalny rzucając IllegalMoveError (REQ-009)', () => {
    const state = createInitialState();
    const bogus: Move = {
      from: { row: 5, col: 0 },
      to: { row: 6, col: 1 }, // ruch do tyłu — nielegalny
      captures: [],
      promotion: false,
    };
    expect(() => applyMove(state, bogus)).toThrow(IllegalMoveError);
  });
});

describe('przypadki brzegowe', () => {
  it('pion bez legalnych ruchów (lądowania poza planszą, pola do przodu zajęte)', () => {
    const b = blank();
    b[1][2] = man('Dark');
    b[0][1] = man('Light'); // pole do przodu zajęte; bicie → (-1,0) poza planszą
    b[0][3] = man('Light'); // pole do przodu zajęte; bicie → (-1,4) poza planszą
    const moves = legalMoves(st(b, 'Dark'));
    expect(moves).toHaveLength(0);
  });
});
