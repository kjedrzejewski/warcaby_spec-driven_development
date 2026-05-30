import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import Fastify, { type FastifyInstance } from 'fastify';
import fastifyStatic from '@fastify/static';
import { ping } from '@warcaby/core';
import { registerRulesRoutes } from './routes.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

/** Katalog z produkcyjnym buildem frontendu (web). */
export const WEB_DIST = resolve(__dirname, '../../web/dist');

/**
 * Buduje instancję Fastify z endpointem zdrowia, autorytatywnymi endpointami reguł
 * (REST oparte o `core`, ADR 0002) oraz — jeśli build istnieje — serwowaniem
 * statycznego frontendu `web`.
 */
export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({ logger: false });

  // Kontrola żywotności (REQ scaffolding / NFR-006).
  app.get('/healthz', async () => ({
    status: 'ok',
    core: ping(), // potwierdza działający import z @warcaby/core
  }));

  // Autorytatywne REST reguł: POST /api/legal-moves, POST /api/apply-move (000008).
  registerRulesRoutes(app);

  // Serwuj frontend tylko, gdy build istnieje (w testach/dev może go nie być).
  if (existsSync(WEB_DIST)) {
    await app.register(fastifyStatic, { root: WEB_DIST });
  }

  return app;
}
