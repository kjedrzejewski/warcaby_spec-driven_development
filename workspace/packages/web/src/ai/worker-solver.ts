// @warcaby/web — solver AI oparty o Web Worker (NFR-001). Cienki adapter (nietestowany
// jednostkowo): tworzy worker modułowy i odwzorowuje żądanie/odpowiedź na Promise.
// Obsługuje błędy (Promise ZAWSZE się rozstrzyga) i udostępnia `terminate()` (cykl życia).

import type { AiSolver } from './solver.js';
import type { AiRequest, AiResponse } from './ai.worker.js';

/** Solver workerowy z możliwością zatrzymania workera. */
export type DisposableSolver = AiSolver & { terminate(): void };

/** Tworzy solver liczący ruch w dedykowanym Web Workerze (jeden worker na sesję). */
export function createWorkerSolver(seed?: number): DisposableSolver {
  const worker = new Worker(new URL('./ai.worker.ts', import.meta.url), { type: 'module' });

  const solver: AiSolver = (state, difficulty) =>
    new Promise((resolve, reject) => {
      const onMessage = (e: MessageEvent<AiResponse>): void => {
        cleanup();
        if ('error' in e.data) reject(new Error(e.data.error));
        else resolve(e.data.move);
      };
      const onError = (): void => {
        cleanup();
        reject(new Error('Błąd Web Workera AI'));
      };
      const cleanup = (): void => {
        worker.removeEventListener('message', onMessage);
        worker.removeEventListener('error', onError);
        worker.removeEventListener('messageerror', onError);
      };
      worker.addEventListener('message', onMessage);
      worker.addEventListener('error', onError);
      worker.addEventListener('messageerror', onError);
      const req: AiRequest = seed === undefined ? { state, difficulty } : { state, difficulty, seed };
      worker.postMessage(req);
    });

  return Object.assign(solver, { terminate: () => worker.terminate() });
}
