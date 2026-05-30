// Testy integracyjne autorytatywnych endpointów reguł (Fastify inject). REQ-009/010/011.

import { describe, it, expect } from 'vitest';
import { createInitialState, legalMoves } from '@warcaby/core';
import { buildApp } from './app.js';

describe('REST reguł — /api/legal-moves', () => {
  it('zwraca legalne ruchy dla przesłanego stanu (7 ruchów otwarcia)', async () => {
    const app = await buildApp();
    const res = await app.inject({
      method: 'POST',
      url: '/api/legal-moves',
      payload: { state: createInitialState() },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().moves).toHaveLength(7);
    await app.close();
  });

  it('odrzuca niepoprawny schemat wejścia (400)', async () => {
    const app = await buildApp();
    const res = await app.inject({ method: 'POST', url: '/api/legal-moves', payload: { foo: 1 } });
    expect(res.statusCode).toBe(400);
    await app.close();
  });
});

describe('REST reguł — /api/apply-move', () => {
  it('stosuje legalny ruch i zwraca nowy stan (zmiana tury)', async () => {
    const app = await buildApp();
    const state = createInitialState();
    const move = legalMoves(state)[0];
    const res = await app.inject({
      method: 'POST',
      url: '/api/apply-move',
      payload: { state, move },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().state.turn).toBe('Light');
    await app.close();
  });

  it('odrzuca ruch nielegalny kodem 400 (REQ-009)', async () => {
    const app = await buildApp();
    const state = createInitialState();
    const illegal = { from: { row: 5, col: 0 }, to: { row: 6, col: 1 }, captures: [], promotion: false };
    const res = await app.inject({
      method: 'POST',
      url: '/api/apply-move',
      payload: { state, move: illegal },
    });
    expect(res.statusCode).toBe(400);
    expect(res.json().error).toBe('IllegalMove');
    await app.close();
  });

  it('odrzuca niepoprawny schemat ruchu (400)', async () => {
    const app = await buildApp();
    const res = await app.inject({
      method: 'POST',
      url: '/api/apply-move',
      payload: { state: createInitialState(), move: { from: { row: 0 } } },
    });
    expect(res.statusCode).toBe(400);
    await app.close();
  });
});
