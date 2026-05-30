// @warcaby/web — mapowanie zdarzeń wskaźnika (mysz/dotyk) na pole planszy. Czysty
// helper `pointerToSquare` (testowalny); spięcie nasłuchu w main.ts jest cienkie.

import { pixelToSquare, type BoardMetrics } from '../render/geometry.js';
import type { Position } from '@warcaby/core';

/** Prostokąt elementu canvas (podzbiór DOMRect potrzebny do mapowania). */
export interface ElementRect {
  readonly left: number;
  readonly top: number;
  readonly width: number;
}

/**
 * Przelicza współrzędne wskaźnika (clientX/Y) na pole planszy z uwzględnieniem
 * skalowania CSS (rect.width) względem logicznego boku planszy (metrics.boardPx).
 * Zwraca `null`, gdy punkt jest poza obszarem pól.
 */
export function pointerToSquare(
  clientX: number,
  clientY: number,
  rect: ElementRect,
  metrics: BoardMetrics,
): Position | null {
  const scale = metrics.boardPx / rect.width;
  const x = (clientX - rect.left) * scale;
  const y = (clientY - rect.top) * scale;
  return pixelToSquare(x, y, metrics);
}
