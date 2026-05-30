import { describe, it, expect } from 'vitest';
import { PIECES_PER_SIDE, countPieces, createInitialState, opponent } from '../index.js';

describe('stan początkowy — createInitialState (REQ-001, REQ-008)', () => {
  it('Heban (Dark) jest na ruchu na starcie (REQ-008)', () => {
    expect(createInitialState().turn).toBe('Dark');
  });

  it('status to gra w toku, pusta historia, zerowy licznik braku postępu', () => {
    const s = createInitialState();
    expect(s.status).toEqual({ kind: 'InProgress' });
    expect(s.history).toHaveLength(0);
    expect(s.noProgressCounter).toBe(0);
  });

  it('plansza ma poprawne ustawienie 12 vs 12 (REQ-001)', () => {
    const s = createInitialState();
    expect(countPieces(s.board, 'Dark')).toBe(PIECES_PER_SIDE);
    expect(countPieces(s.board, 'Light')).toBe(PIECES_PER_SIDE);
  });

  it('domyślny tryb to hot-seat (HumanVsHuman), bez poziomu trudności', () => {
    const s = createInitialState();
    expect(s.mode).toBe('HumanVsHuman');
    expect(s.difficulty).toBeUndefined();
  });

  it('respektuje opcje trybu i poziomu trudności (REQ-013)', () => {
    const s = createInitialState({ mode: 'HumanVsAI', difficulty: 'Hard' });
    expect(s.mode).toBe('HumanVsAI');
    expect(s.difficulty).toBe('Hard');
  });

  it('jest czysta i deterministyczna: równe stany, ale świeże referencje (NFR-002)', () => {
    const a = createInitialState();
    const b = createInitialState();
    expect(a).toEqual(b);
    expect(a.board).not.toBe(b.board); // nowy obiekt przy każdym wywołaniu
  });
});

describe('domena — pomocnicze', () => {
  it('opponent zwraca przeciwną stronę', () => {
    expect(opponent('Dark')).toBe('Light');
    expect(opponent('Light')).toBe('Dark');
  });
});
