import { describe, it, expect } from 'vitest';
import {
  BOARD_SIZE,
  PIECES_PER_SIDE,
  countPieces,
  createInitialBoard,
  emptyBoard,
  isInside,
  isPlayable,
  pieceAt,
  playablePositions,
  positionsEqual,
} from '../index.js';

describe('plansza — predykaty pól (ADR 0004)', () => {
  it('isInside akceptuje pola 0..7 i odrzuca poza planszą', () => {
    expect(isInside({ row: 0, col: 0 })).toBe(true);
    expect(isInside({ row: 7, col: 7 })).toBe(true);
    expect(isInside({ row: -1, col: 0 })).toBe(false);
    expect(isInside({ row: 0, col: 8 })).toBe(false);
    expect(isInside({ row: 8, col: 8 })).toBe(false);
  });

  it('isPlayable: pole grywalne ⇔ (row+col) nieparzyste i w granicach', () => {
    expect(isPlayable({ row: 0, col: 0 })).toBe(false); // jasne (parzyste)
    expect(isPlayable({ row: 0, col: 1 })).toBe(true); // ciemne
    expect(isPlayable({ row: 7, col: 7 })).toBe(false); // 14 — jasne
    expect(isPlayable({ row: 7, col: 0 })).toBe(true); // 7 — ciemne
    expect(isPlayable({ row: -1, col: 0 })).toBe(false); // poza planszą
  });

  it('jest dokładnie 32 pól grywalnych, wszystkie ciemne', () => {
    const playable = playablePositions();
    expect(playable).toHaveLength(BOARD_SIZE * BOARD_SIZE / 2);
    expect(playable.every((p) => isPlayable(p))).toBe(true);
  });

  it('positionsEqual porównuje współrzędne', () => {
    expect(positionsEqual({ row: 3, col: 4 }, { row: 3, col: 4 })).toBe(true);
    expect(positionsEqual({ row: 3, col: 4 }, { row: 4, col: 3 })).toBe(false);
  });
});

describe('plansza — pusta', () => {
  it('emptyBoard ma wymiar 8×8 i jest cała pusta', () => {
    const board = emptyBoard();
    expect(board).toHaveLength(BOARD_SIZE);
    expect(board.every((r) => r.length === BOARD_SIZE)).toBe(true);
    expect(countPieces(board)).toBe(0);
  });
});

describe('plansza — ustawienie startowe (REQ-001)', () => {
  const board = createInitialBoard();

  it('liczy 12 vs 12 (łącznie 24) bierek', () => {
    expect(countPieces(board, 'Dark')).toBe(PIECES_PER_SIDE);
    expect(countPieces(board, 'Light')).toBe(PIECES_PER_SIDE);
    expect(countPieces(board)).toBe(2 * PIECES_PER_SIDE);
  });

  it('na starcie nie ma damek — same piony (Man)', () => {
    for (const pos of playablePositions()) {
      const piece = pieceAt(board, pos);
      if (piece) expect(piece.type).toBe('Man');
    }
  });

  it('Klon (Light) zajmuje rzędy 0–2, Heban (Dark) rzędy 5–7, rzędy 3–4 puste', () => {
    const rowsByColor: Record<string, Set<number>> = { Dark: new Set(), Light: new Set() };
    for (const pos of playablePositions()) {
      const piece = pieceAt(board, pos);
      if (piece) rowsByColor[piece.color].add(pos.row);
    }
    expect([...rowsByColor.Light].sort()).toEqual([0, 1, 2]);
    expect([...rowsByColor.Dark].sort()).toEqual([5, 6, 7]);
    // rzędy środkowe puste
    for (const row of [3, 4]) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        expect(pieceAt(board, { row, col })).toBeNull();
      }
    }
  });

  it('każdy obstawiony rząd ma dokładnie 4 bierki', () => {
    const perRow = (row: number) =>
      Array.from({ length: BOARD_SIZE }, (_, col) => pieceAt(board, { row, col })).filter(Boolean)
        .length;
    for (const row of [0, 1, 2, 5, 6, 7]) expect(perRow(row)).toBe(4);
  });

  it('inwariant: bierki tylko na ciemnych polach; pola jasne zawsze puste', () => {
    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        const piece = pieceAt(board, { row, col });
        if (!isPlayable({ row, col })) expect(piece).toBeNull();
      }
    }
  });

  it('pieceAt zwraca właściwe bierki na rogowych polach grywalnych', () => {
    expect(pieceAt(board, { row: 0, col: 1 })).toEqual({ color: 'Light', type: 'Man' });
    expect(pieceAt(board, { row: 7, col: 0 })).toEqual({ color: 'Dark', type: 'Man' });
    expect(pieceAt(board, { row: 0, col: 0 })).toBeNull(); // pole jasne
  });
});
