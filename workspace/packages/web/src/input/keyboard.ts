// @warcaby/web — czysta logika nawigacji klawiaturą po planszy (NFR-005). Bez DOM.
// Kursor porusza się po wszystkich polach; akcja (Enter/Spacja) deleguje do kontrolera.

import { BOARD_SIZE, type Position } from '@warcaby/core';

const clamp = (v: number): number => Math.max(0, Math.min(BOARD_SIZE - 1, v));

/** Klawisze nawigacji obsługiwane przez ruch kursora. */
export type ArrowKey = 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight';

const DELTAS: Record<ArrowKey, { dr: number; dc: number }> = {
  ArrowUp: { dr: -1, dc: 0 },
  ArrowDown: { dr: 1, dc: 0 },
  ArrowLeft: { dr: 0, dc: -1 },
  ArrowRight: { dr: 0, dc: 1 },
};

/** Czy `key` to obsługiwany klawisz strzałki. */
export function isArrowKey(key: string): key is ArrowKey {
  return key in DELTAS;
}

/** Czy `key` to klawisz akcji („kliknięcie” kursora). */
export function isActionKey(key: string): boolean {
  return key === 'Enter' || key === ' ' || key === 'Spacebar';
}

/** Nowa pozycja kursora po naciśnięciu strzałki (z przycięciem do planszy). */
export function moveCursor(cursor: Position, key: ArrowKey): Position {
  const { dr, dc } = DELTAS[key];
  return { row: clamp(cursor.row + dr), col: clamp(cursor.col + dc) };
}
