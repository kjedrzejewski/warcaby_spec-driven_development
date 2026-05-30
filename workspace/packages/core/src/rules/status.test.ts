// Warunki zakończenia gry (REQ-010/011): wygrana przez brak bierek lub blokadę,
// remis po 50 półruchach bez postępu, reset licznika, pierwszeństwo blokady nad
// remisem, strażnik zakończonej partii. computeStatus + integracja przez applyMove.

import { describe, it, expect } from 'vitest';
import {
  DRAW_NO_PROGRESS_PLIES,
  IllegalMoveError,
  applyMove,
  computeStatus,
  createInitialState,
  isGameOver,
  legalMoves,
  type Color,
  type GameState,
  type GameStatus,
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

const WIN_DARK: GameStatus = { kind: 'Win', winner: 'Dark' };

describe('computeStatus — warunki końca (REQ-010/011)', () => {
  it('próg remisu wynosi 50 półruchów', () => {
    expect(DRAW_NO_PROGRESS_PLIES).toBe(50);
  });

  it('wygrana, gdy strona na ruchu nie ma bierek (REQ-010)', () => {
    const b = blank();
    b[4][3] = man('Dark'); // Light nie ma bierek
    expect(computeStatus(st(b, 'Light'))).toEqual(WIN_DARK);
  });

  it('wygrana, gdy strona na ruchu jest zablokowana (REQ-010)', () => {
    const b = blank();
    b[7][0] = man('Light'); // Klon w narożniku — brak ruchu do przodu (poza planszę)
    b[4][3] = man('Dark');
    const state = st(b, 'Light');
    expect(legalMoves(state)).toHaveLength(0);
    expect(computeStatus(state)).toEqual(WIN_DARK);
  });

  it('remis po 50 półruchach bez postępu (REQ-011)', () => {
    const b = blank();
    b[4][3] = king('Dark');
    b[7][6] = king('Light'); // obie strony mają ruchy → nie blokada
    const state = st(b, 'Dark', { noProgressCounter: 50 });
    expect(computeStatus(state)).toEqual({ kind: 'Draw' });
  });

  it('gra w toku w pozycji startowej', () => {
    expect(computeStatus(createInitialState())).toEqual({ kind: 'InProgress' });
  });

  it('blokada ma pierwszeństwo przed remisem (mimo licznika 50)', () => {
    const b = blank();
    b[7][0] = man('Light'); // zablokowany
    b[4][3] = man('Dark');
    const state = st(b, 'Light', { noProgressCounter: 50 });
    expect(computeStatus(state)).toEqual(WIN_DARK); // wygrana, nie remis
  });
});

describe('applyMove — ustala status końca gry (REQ-010/011)', () => {
  it('zbicie ostatniej bierki przeciwnika kończy się wygraną', () => {
    const b = blank();
    b[4][3] = man('Dark');
    b[3][2] = man('Light'); // jedyna bierka Klonu
    const next = applyMove(st(b, 'Dark'), legalMoves(st(b, 'Dark'))[0]);
    expect(next.status).toEqual(WIN_DARK);
  });

  it('ruch zostawiający przeciwnika bez ruchów kończy się wygraną (blokada)', () => {
    const b = blank();
    b[4][3] = man('Dark'); // wykona zwykły ruch
    b[7][0] = man('Light'); // pozostaje zablokowany
    const state = st(b, 'Dark');
    const simple = legalMoves(state).find((m) => m.captures.length === 0)!;
    expect(applyMove(state, simple).status).toEqual(WIN_DARK);
  });

  it('bezbiciowy ruch damki domykający 50 półruchów kończy się remisem', () => {
    const b = blank();
    b[4][3] = king('Dark');
    b[7][6] = king('Light');
    const state = st(b, 'Dark', { noProgressCounter: 49 });
    const next = applyMove(state, legalMoves(state).find((m) => m.captures.length === 0)!);
    expect(next.noProgressCounter).toBe(50);
    expect(next.status).toEqual({ kind: 'Draw' });
  });

  it('ruch piona resetuje licznik i zapobiega remisowi', () => {
    const b = blank();
    b[4][3] = man('Dark');
    b[7][6] = king('Light');
    const state = st(b, 'Dark', { noProgressCounter: 49 });
    const next = applyMove(state, legalMoves(state)[0]);
    expect(next.noProgressCounter).toBe(0);
    expect(next.status).toEqual({ kind: 'InProgress' });
  });

  it('odmawia ruchu w zakończonej partii (strażnik)', () => {
    const state = createInitialState();
    const finished: GameState = { ...state, status: { kind: 'Draw' } };
    const anyMove = legalMoves(state)[0];
    expect(() => applyMove(finished, anyMove)).toThrow(IllegalMoveError);
  });
});

describe('końcówki — symetria i izolacja warunków (audyt)', () => {
  it('wygrana Klonu (Light) — symetria zwycięzcy przez zbicie ostatniej bierki', () => {
    const b = blank();
    b[3][2] = man('Light'); // Klon bije w dół
    b[4][3] = man('Dark'); // jedyna bierka Hebana
    const state = st(b, 'Light');
    const next = applyMove(state, legalMoves(state)[0]);
    expect(next.status).toEqual({ kind: 'Win', winner: 'Light' });
  });

  it('wygrana przez blokadę przy zachowanych bierkach (izolacja od braku bierek)', () => {
    const b = blank();
    b[7][0] = man('Light'); // dwie bierki Klonu, obie zablokowane (dolny rząd)
    b[7][2] = man('Light');
    b[4][3] = man('Dark');
    const state = st(b, 'Light');
    expect(legalMoves(state)).toHaveLength(0);
    expect(computeStatus(state)).toEqual(WIN_DARK); // Light ma 2 bierki, ale jest zablokowany
  });

  it('ciągłość licznika: bezbiciowy ruch damki poniżej progu inkrementuje, gra trwa', () => {
    const b = blank();
    b[4][3] = king('Dark');
    b[7][6] = king('Light');
    const state = st(b, 'Dark', { noProgressCounter: 10 });
    const next = applyMove(state, legalMoves(state).find((m) => m.captures.length === 0)!);
    expect(next.noProgressCounter).toBe(11);
    expect(next.status).toEqual({ kind: 'InProgress' });
  });
});

describe('isGameOver', () => {
  it('rozróżnia stany zakończone od trwających', () => {
    expect(isGameOver({ kind: 'InProgress' })).toBe(false);
    expect(isGameOver({ kind: 'Win', winner: 'Dark' })).toBe(true);
    expect(isGameOver({ kind: 'Draw' })).toBe(true);
  });
});
