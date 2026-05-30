import { describe, it, expect } from 'vitest';
import { buildApp } from './app.js';

describe('server scaffolding', () => {
  it('GET /healthz zwraca 200 i status ok', async () => {
    const app = await buildApp();
    const res = await app.inject({ method: 'GET', url: '/healthz' });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ status: 'ok', core: 'pong' });
    await app.close();
  });
});
