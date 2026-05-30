import { describe, it, expect } from 'vitest';
import { isActionKey, isArrowKey, moveCursor } from './keyboard.js';

describe('nawigacja klawiaturą (NFR-005)', () => {
  it('rozpoznaje klawisze strzałek i akcji', () => {
    expect(isArrowKey('ArrowUp')).toBe(true);
    expect(isArrowKey('a')).toBe(false);
    expect(isActionKey('Enter')).toBe(true);
    expect(isActionKey(' ')).toBe(true);
    expect(isActionKey('x')).toBe(false);
  });

  it('przesuwa kursor i przycina do planszy', () => {
    expect(moveCursor({ row: 4, col: 4 }, 'ArrowUp')).toEqual({ row: 3, col: 4 });
    expect(moveCursor({ row: 4, col: 4 }, 'ArrowRight')).toEqual({ row: 4, col: 5 });
    expect(moveCursor({ row: 0, col: 0 }, 'ArrowUp')).toEqual({ row: 0, col: 0 }); // przycięcie
    expect(moveCursor({ row: 7, col: 7 }, 'ArrowDown')).toEqual({ row: 7, col: 7 }); // przycięcie
  });
});
