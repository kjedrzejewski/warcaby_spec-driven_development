import { describe, it, expect } from 'vitest';
import { createInitialState } from '@warcaby/core';
import { GameController } from './controller.js';
import { AiSession } from './ai-session.js';
import { localSolver, type AiSolver } from '../ai/solver.js';

describe('AiSession — tryb vs AI (REQ-013/014)', () => {
  it('isAiTurn rozpoznaje turę AI i ją ogranicza do trwającej partii', () => {
    const c = new GameController(createInitialState({ mode: 'HumanVsAI', difficulty: 'Easy' }));
    const session = new AiSession(c, localSolver(1), { aiSide: 'Dark', difficulty: 'Easy' });
    expect(session.isAiTurn()).toBe(true); // Heban (Dark) zaczyna = AI
    const human = new AiSession(c, localSolver(1), { aiSide: 'Light', difficulty: 'Easy' });
    expect(human.isAiTurn()).toBe(false);
  });

  it('AI wykonuje ruch automatycznie w swojej turze', async () => {
    const c = new GameController(createInitialState({ mode: 'HumanVsAI', difficulty: 'Easy' }));
    const session = new AiSession(c, localSolver(1), { aiSide: 'Dark', difficulty: 'Easy' });
    await session.maybePlayAi();
    expect(c.getState().history).toHaveLength(1);
    expect(c.getState().turn).toBe('Light'); // po ruchu AI tura wraca do gracza
  });

  it('AI nie rusza się, gdy nie jest jego tura', async () => {
    const c = new GameController(createInitialState({ mode: 'HumanVsAI', difficulty: 'Easy' }));
    const session = new AiSession(c, localSolver(1), { aiSide: 'Light', difficulty: 'Easy' });
    await session.maybePlayAi();
    expect(c.getState().history).toHaveLength(0);
  });

  it('flaga „myśli” jest ustawiana w trakcie liczenia i zdejmowana po', async () => {
    const c = new GameController(createInitialState({ mode: 'HumanVsAI', difficulty: 'Easy' }));
    const seen: boolean[] = [];
    const session = new AiSession(c, localSolver(1), { aiSide: 'Dark', difficulty: 'Easy' }, () =>
      seen.push(session.isThinking()),
    );
    await session.maybePlayAi();
    expect(seen[0]).toBe(true);
    expect(seen.at(-1)).toBe(false);
  });

  it('getAiSide zwraca stronę AI', () => {
    const c = new GameController(createInitialState({ mode: 'HumanVsAI', difficulty: 'Easy' }));
    const session = new AiSession(c, localSolver(1), { aiSide: 'Dark', difficulty: 'Easy' });
    expect(session.getAiSide()).toBe('Dark');
  });

  it('undoToHuman cofa parę (AI + gracz) do tury gracza (REQ-015)', async () => {
    const c = new GameController(createInitialState({ mode: 'HumanVsAI', difficulty: 'Easy' }));
    const session = new AiSession(c, localSolver(1), { aiSide: 'Dark', difficulty: 'Easy' });
    await session.maybePlayAi(); // ply1: AI (Dark) — otwarcie
    c.playMove(c.legalMoves()[0]); // ply2: gracz (Light)
    await session.maybePlayAi(); // ply3: AI (Dark)
    expect(c.getState().history).toHaveLength(3);
    expect(c.getState().turn).toBe('Light');

    expect(session.undoToHuman()).toBe(true);
    expect(c.getState().turn).toBe('Light'); // znów tura gracza
    expect(c.getState().history).toHaveLength(1); // cofnięto parę (ply3 + ply2)
  });

  it('błąd solvera odblokowuje UI (thinking=false) zamiast zamrażać grę (NFR-001)', async () => {
    const c = new GameController(createInitialState({ mode: 'HumanVsAI', difficulty: 'Easy' }));
    const failing: AiSolver = () => Promise.reject(new Error('worker padł'));
    const session = new AiSession(c, failing, { aiSide: 'Dark', difficulty: 'Easy' });
    await session.maybePlayAi();
    expect(session.isThinking()).toBe(false);
    expect(c.getState().history).toHaveLength(0); // żaden ruch nie został zastosowany
  });

  it('po dispose sesja nie wykonuje już ruchów', async () => {
    const c = new GameController(createInitialState({ mode: 'HumanVsAI', difficulty: 'Easy' }));
    const session = new AiSession(c, localSolver(1), { aiSide: 'Dark', difficulty: 'Easy' });
    session.dispose();
    await session.maybePlayAi();
    expect(c.getState().history).toHaveLength(0);
  });

  it('undoToHuman nie cofa samego otwarcia AI, gdy gracz nie wykonał ruchu', async () => {
    const c = new GameController(createInitialState({ mode: 'HumanVsAI', difficulty: 'Easy' }));
    const session = new AiSession(c, localSolver(1), { aiSide: 'Dark', difficulty: 'Easy' });
    await session.maybePlayAi(); // tylko otwarcie AI
    expect(c.getState().history).toHaveLength(1);
    expect(session.undoToHuman()).toBe(false);
    expect(c.getState().history).toHaveLength(1);
  });

  it('pełna partia vs AI dochodzi do rozstrzygnięcia', async () => {
    const c = new GameController(createInitialState({ mode: 'HumanVsAI', difficulty: 'Easy' }));
    const session = new AiSession(c, localSolver(1), { aiSide: 'Dark', difficulty: 'Easy' });
    let guard = 0;
    while (c.getState().status.kind === 'InProgress' && guard < 800) {
      if (c.getState().turn === 'Dark') await session.maybePlayAi();
      else c.playMove(c.legalMoves()[0]); // „gracz” (Klon) gra pierwszy legalny ruch
      guard += 1;
    }
    expect(c.getState().status.kind).not.toBe('InProgress');
  });
});
