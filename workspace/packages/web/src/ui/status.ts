// @warcaby/web — czytelny tekst wskaźnika tury/statusu z GameState (REQ-018). Bez DOM.

import type { GameState } from '@warcaby/core';
import { sideName } from '../render/theme.js';

/** Tekst statusu gry: tura strony na ruchu albo komunikat zakończenia. */
export function statusText(state: GameState): string {
  switch (state.status.kind) {
    case 'Win':
      return `Wygrana — ${sideName(state.status.winner)}`;
    case 'Draw':
      return 'Remis';
    default:
      return `Tura: ${sideName(state.turn)}`;
  }
}

/** Czy partia jest rozstrzygnięta (do wyłączenia interakcji / pokazania ekranu końca). */
export function isFinished(state: GameState): boolean {
  return state.status.kind !== 'InProgress';
}
