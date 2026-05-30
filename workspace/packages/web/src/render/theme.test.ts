import { describe, it, expect } from 'vitest';
import { THEME, pieceColors, sideName, squareFill } from './theme.js';

describe('motyw drewniany', () => {
  it('pola grywalne (ciemne) i niegrywalne (jasne) mają różne kolory', () => {
    expect(squareFill({ row: 0, col: 1 })).toBe(THEME.squareDark); // grywalne
    expect(squareFill({ row: 0, col: 0 })).toBe(THEME.squareLight); // niegrywalne
  });

  it('Heban (Dark) = ciemna bierka, Klon (Light) = jasna', () => {
    expect(pieceColors({ color: 'Dark', type: 'Man' }).fill).toBe(THEME.hebanFill);
    expect(pieceColors({ color: 'Light', type: 'King' }).fill).toBe(THEME.klonFill);
  });

  it('nazwy stron w motywie drewnianym', () => {
    expect(sideName('Dark')).toBe('Heban');
    expect(sideName('Light')).toBe('Klon');
  });
});
