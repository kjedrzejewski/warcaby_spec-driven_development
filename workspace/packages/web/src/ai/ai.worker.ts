// @warcaby/web — Web Worker liczący ruch AI poza wątkiem UI (NFR-001, §5.3). Cienki
// adapter: odbiera stan+poziom, zwraca ruch z core.chooseMove. Nietestowany jednostkowo
// (brak Workera w środowisku testowym) — logika AI pokryta w core (`ai/ai.test.ts`).

import { chooseMove, type Difficulty, type GameState, type Move } from '@warcaby/core';

/** Żądanie do workera AI. */
export interface AiRequest {
  readonly state: GameState;
  readonly difficulty: Difficulty;
  readonly seed?: number;
}

/** Odpowiedź workera AI: ruch albo komunikat błędu (by Promise zawsze się rozstrzygał). */
export type AiResponse = { readonly move: Move } | { readonly error: string };

const ctx = self as unknown as DedicatedWorkerGlobalScope;

ctx.onmessage = (e: MessageEvent<AiRequest>): void => {
  const { state, difficulty, seed } = e.data;
  try {
    const move = chooseMove(state, difficulty, seed === undefined ? {} : { seed });
    ctx.postMessage({ move } satisfies AiResponse);
  } catch (err) {
    ctx.postMessage({ error: String(err) } satisfies AiResponse);
  }
};
