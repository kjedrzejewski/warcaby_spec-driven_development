import { describe, it, expect } from 'vitest';
import { computeMetrics, pixelToSquare, squareCenter, squareTopLeft } from './geometry.js';

describe('geometria planszy', () => {
  const m = computeMetrics(800);

  it('computeMetrics: ramka i bok pola', () => {
    expect(m.boardPx).toBe(800);
    expect(m.border).toBe(32);
    expect(m.square).toBe(92);
  });

  it('squareTopLeft / squareCenter', () => {
    expect(squareTopLeft({ row: 0, col: 0 }, m)).toEqual({ x: 32, y: 32 });
    expect(squareTopLeft({ row: 1, col: 2 }, m)).toEqual({ x: 216, y: 124 });
    expect(squareCenter({ row: 0, col: 0 }, m)).toEqual({ x: 78, y: 78 });
  });

  it('pixelToSquare jest odwrotnością squareCenter dla pól planszy', () => {
    for (const pos of [
      { row: 0, col: 0 },
      { row: 3, col: 5 },
      { row: 7, col: 7 },
    ]) {
      const c = squareCenter(pos, m);
      expect(pixelToSquare(c.x, c.y, m)).toEqual(pos);
    }
  });

  it('pixelToSquare zwraca null poza obszarem pól (ramka/poza planszą)', () => {
    expect(pixelToSquare(10, 10, m)).toBeNull(); // ramka lewa-górna
    expect(pixelToSquare(790, 790, m)).toBeNull(); // ramka prawa-dolna
    expect(pixelToSquare(-5, 100, m)).toBeNull();
  });
});
