import { describe, it, expect } from 'vitest';
import {
  createInitialState,
  type Color,
  type GameState,
  type Move,
  type Piece,
  type Square,
} from '@warcaby/core';
import { GameController, landingPath } from './controller.js';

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

describe('GameController — selekcja i ruch zwykły', () => {
  it('wybiera własną bierkę z ruchami; ignoruje cudzą i pustą', () => {
    const c = new GameController(createInitialState());
    expect(c.clickAt({ row: 5, col: 0 }).type).toBe('select'); // Heban na ruchu
    const c2 = new GameController(createInitialState());
    expect(c2.clickAt({ row: 2, col: 1 }).type).toBe('ignore'); // bierka Klonu
    expect(c2.clickAt({ row: 4, col: 1 }).type).toBe('ignore'); // pole puste
  });

  it('wykonuje ruch zwykły: select + click celu → zmiana stanu i tury', () => {
    const c = new GameController(createInitialState());
    c.clickAt({ row: 5, col: 2 });
    const out = c.clickAt({ row: 4, col: 1 });
    expect(out.type).toBe('move');
    expect(out.events).toContain('move');
    expect(c.getState().turn).toBe('Light');
  });

  it('podświetla legalne cele wybranej bierki', () => {
    const c = new GameController(createInitialState());
    c.clickAt({ row: 5, col: 2 });
    const t = c.getHighlights().targets.map((p) => `${p.row},${p.col}`).sort();
    expect(t).toEqual(['4,1', '4,3']);
  });
});

describe('GameController — bicie obowiązkowe (REQ-005/009)', () => {
  it('selekcjonowalna jest tylko bierka mogąca bić; cele to pola bicia', () => {
    const b = blank();
    b[4][3] = man('Dark'); // może bić
    b[3][2] = man('Light');
    b[7][0] = man('Dark'); // nie może bić — niewybieralna przy obowiązku
    const c = new GameController(st(b, 'Dark'));
    expect(c.clickAt({ row: 7, col: 0 }).type).toBe('ignore');
    expect(c.clickAt({ row: 4, col: 3 }).type).toBe('select');
    expect(c.getHighlights().captureTargets).toEqual([{ row: 2, col: 1 }]);
    expect(c.getHighlights().targets).toHaveLength(0);
  });

  it('klik w niedozwolone pole po wyborze (krok 0) czyści selekcję', () => {
    const c = new GameController(createInitialState());
    c.clickAt({ row: 5, col: 2 });
    expect(c.clickAt({ row: 0, col: 0 }).type).toBe('clear');
  });
});

describe('GameController — łańcuch bić krok-po-kroku (REQ-004)', () => {
  it('posuwa łańcuch po kolejnych lądowaniach i stosuje całość', () => {
    const b = blank();
    b[5][4] = man('Dark');
    b[4][3] = man('Light');
    b[2][1] = man('Light');
    const c = new GameController(st(b, 'Dark'));
    expect(c.clickAt({ row: 5, col: 4 }).type).toBe('select');
    expect(c.getHighlights().captureTargets).toEqual([{ row: 3, col: 2 }]);
    expect(c.clickAt({ row: 3, col: 2 }).type).toBe('advance'); // pierwszy skok
    expect(c.getHighlights().captureTargets).toEqual([{ row: 1, col: 0 }]);
    const out = c.clickAt({ row: 1, col: 0 }); // drugi skok kończy ruch
    expect(out.type).toBe('move');
    expect(out.move?.captures).toHaveLength(2);
    expect(c.getState().turn).toBe('Light');
  });

  it('klik w złe pole w trakcie łańcucha sygnalizuje nielegalność (stan bez zmian)', () => {
    const b = blank();
    b[5][4] = man('Dark');
    b[4][3] = man('Light');
    b[2][1] = man('Light');
    const c = new GameController(st(b, 'Dark'));
    c.clickAt({ row: 5, col: 4 });
    c.clickAt({ row: 3, col: 2 });
    const out = c.clickAt({ row: 0, col: 0 });
    expect(out.type).toBe('illegal');
    expect(out.events).toContain('illegal');
    expect(c.getState().history).toHaveLength(0);
  });
});

describe('GameController — zdarzenia i koniec gry', () => {
  it('emisja capture + win przy zbiciu ostatniej bierki', () => {
    const b = blank();
    b[4][3] = man('Dark');
    b[3][2] = man('Light');
    const c = new GameController(st(b, 'Dark'));
    c.clickAt({ row: 4, col: 3 });
    const out = c.clickAt({ row: 2, col: 1 });
    expect(out.events).toEqual(expect.arrayContaining(['capture', 'win']));
  });

  it('emisja promote przy awansie pionem', () => {
    const b = blank();
    b[1][2] = man('Dark');
    b[6][5] = man('Light'); // przeciwnik istnieje (brak wygranej)
    const c = new GameController(st(b, 'Dark'));
    c.clickAt({ row: 1, col: 2 });
    const out = c.clickAt({ row: 0, col: 1 });
    expect(out.events).toEqual(expect.arrayContaining(['move', 'promote']));
  });

  it('ignoruje kliknięcia w zakończonej partii', () => {
    const finished = { ...createInitialState(), status: { kind: 'Win', winner: 'Dark' } as const };
    const c = new GameController(finished);
    expect(c.clickAt({ row: 5, col: 0 }).type).toBe('ignore');
  });
});

describe('GameController — pełna partia hot-seat do rozstrzygnięcia (REQ-012)', () => {
  function play(c: GameController, move: Move): void {
    c.clickAt(move.from);
    for (const land of landingPath(move)) c.clickAt(land);
  }

  it('gra napędzana wyłącznie przez clickAt dochodzi do końca (wygrana/remis)', () => {
    const c = new GameController(createInitialState());
    let guard = 0;
    while (c.getState().status.kind === 'InProgress' && guard < 600) {
      const moves = c.legalMoves();
      expect(moves.length).toBeGreaterThan(0);
      play(c, moves[0]);
      guard += 1;
    }
    expect(c.getState().status.kind).not.toBe('InProgress');
  });
});
