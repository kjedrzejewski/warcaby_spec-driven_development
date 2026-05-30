// @warcaby/server — autorytatywne, bezstanowe endpointy reguł oparte o @warcaby/core
// (ADR 0002). Stan partii przychodzi w żądaniu; brak persystencji (NFR-007).
// AI NIE liczy się na serwerze (działa w przeglądarce — §5.3).

import type { FastifyInstance } from 'fastify';
import {
  IllegalMoveError,
  applyMove,
  legalMoves,
  type GameState,
  type Move,
} from '@warcaby/core';

// — Schematy JSON do walidacji wejścia (Fastify zwraca 400 przy niezgodności) —

const positionSchema = {
  type: 'object',
  required: ['row', 'col'],
  properties: { row: { type: 'integer' }, col: { type: 'integer' } },
} as const;

const pieceSchema = {
  anyOf: [
    { type: 'null' },
    {
      type: 'object',
      required: ['color', 'type'],
      properties: {
        color: { enum: ['Dark', 'Light'] },
        type: { enum: ['Man', 'King'] },
      },
    },
  ],
} as const;

const boardSchema = {
  type: 'array',
  items: { type: 'array', items: pieceSchema },
} as const;

const moveSchema = {
  type: 'object',
  required: ['from', 'to', 'captures', 'promotion'],
  properties: {
    from: positionSchema,
    to: positionSchema,
    captures: { type: 'array', items: positionSchema },
    promotion: { type: 'boolean' },
  },
} as const;

const gameStateSchema = {
  type: 'object',
  required: ['board', 'turn', 'status', 'history', 'mode', 'noProgressCounter'],
  properties: {
    board: boardSchema,
    turn: { enum: ['Dark', 'Light'] },
    status: { type: 'object' },
    history: { type: 'array' },
    mode: { enum: ['HumanVsHuman', 'HumanVsAI'] },
    difficulty: { enum: ['Easy', 'Medium', 'Hard'] },
    noProgressCounter: { type: 'integer' },
  },
} as const;

const legalMovesBodySchema = {
  type: 'object',
  required: ['state'],
  properties: { state: gameStateSchema },
} as const;

const applyMoveBodySchema = {
  type: 'object',
  required: ['state', 'move'],
  properties: { state: gameStateSchema, move: moveSchema },
} as const;

interface LegalMovesBody {
  state: GameState;
}
interface ApplyMoveBody {
  state: GameState;
  move: Move;
}

/**
 * Rejestruje autorytatywne endpointy reguł:
 * - `POST /api/legal-moves` — wejście `{ state }`, wyjście `{ moves }`.
 * - `POST /api/apply-move` — wejście `{ state, move }`, wyjście `{ state }` lub **400**
 *   (`IllegalMove`) dla ruchu nielegalnego / w zakończonej partii (REQ-009/010/011).
 */
export function registerRulesRoutes(app: FastifyInstance): void {
  app.post<{ Body: LegalMovesBody }>(
    '/api/legal-moves',
    { schema: { body: legalMovesBodySchema } },
    async (req) => ({ moves: legalMoves(req.body.state) }),
  );

  app.post<{ Body: ApplyMoveBody }>(
    '/api/apply-move',
    { schema: { body: applyMoveBodySchema } },
    async (req, reply) => {
      try {
        return { state: applyMove(req.body.state, req.body.move) };
      } catch (err) {
        if (err instanceof IllegalMoveError) {
          return reply.code(400).send({ error: 'IllegalMove', message: err.message });
        }
        throw err;
      }
    },
  );
}
