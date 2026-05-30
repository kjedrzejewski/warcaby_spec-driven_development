// @warcaby/web — zastosowanie ruchu (ADR 0007/0002). Domyślnie lokalnie przez `core`
// (natychmiast, deterministycznie, offline); serwerowy applier (POST /api/apply-move)
// jest opcjonalny i wymienny — ten sam kod reguł, więc stany się nie rozjeżdżają.

import { applyMove, type GameState, type Move } from '@warcaby/core';

/** Strategia zastosowania ruchu do stanu. */
export interface MoveApplier {
  apply(state: GameState, move: Move): GameState;
}

/** Lokalny applier oparty o `core` (autorytatywnie równoważny serwerowemu, NFR-002). */
export const localApplier: MoveApplier = {
  apply: (state, move) => applyMove(state, move),
};
