import { describe, it, expect } from 'vitest';
import { computeMetrics } from '../render/geometry.js';
import { pointerToSquare } from './pointer.js';

describe('mapowanie wskaźnika na pole', () => {
  const metrics = computeMetrics(800); // logiczny bok planszy 800, ramka 32, pole 92

  it('uwzględnia przesunięcie i skalowanie CSS elementu', () => {
    // Element wyświetlany jako 400 px (skala 0.5 względem logicznych 800).
    const rect = { left: 100, top: 50, width: 400 };
    // Środek pola (3,5): logicznie squareCenter ≈ (32+5*92+46, 32+3*92+46) = (538, 354).
    // CSS: clientX = left + 538*0.5 = 369; clientY = top + 354*0.5 = 227.
    expect(pointerToSquare(369, 227, rect, metrics)).toEqual({ row: 3, col: 5 });
  });

  it('zwraca null dla kliknięcia w ramce', () => {
    const rect = { left: 0, top: 0, width: 800 };
    expect(pointerToSquare(5, 5, rect, metrics)).toBeNull();
  });
});
