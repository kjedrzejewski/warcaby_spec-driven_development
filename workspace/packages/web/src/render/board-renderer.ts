// @warcaby/web — rysowanie planszy i bierek na Canvas 2D (motyw drewniany, REQ-018).
// Cienki adapter: wykonywany w przeglądarce; czyste helpery (geometria/motyw/status)
// są testowane osobno (ADR 0007). Podświetlenia interakcji dochodzą w 000010.

import { BOARD_SIZE, pieceAt, type GameState, type Position } from '@warcaby/core';
import { squareCenter, squareTopLeft, type BoardMetrics } from './geometry.js';
import { THEME, pieceColors, squareFill } from './theme.js';

/** Opcje rysowania — podświetlenia pól (selekcja/cele/bicia/ostatni ruch/kursor). */
export interface RenderOptions {
  readonly selected?: Position | null;
  readonly targets?: readonly Position[];
  readonly captureTargets?: readonly Position[];
  readonly lastMove?: readonly Position[];
  readonly cursor?: Position | null;
  /** Pole, którego bierki nie rysować (jest w trakcie animacji ślizgu). */
  readonly hidePiece?: Position | null;
}

const samePos = (a: Position, b: Position): boolean => a.row === b.row && a.col === b.col;
const includesPos = (list: readonly Position[] | undefined, p: Position): boolean =>
  list !== undefined && list.some((q) => samePos(q, p));

/** Rysuje całą planszę i bierki dla podanego stanu. */
export function renderBoard(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  m: BoardMetrics,
  opts: RenderOptions = {},
): void {
  // Tło i ramka.
  ctx.fillStyle = THEME.background;
  ctx.fillRect(0, 0, m.boardPx, m.boardPx);
  ctx.fillStyle = THEME.border;
  ctx.fillRect(0, 0, m.boardPx, m.boardPx);

  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const pos: Position = { row, col };
      const { x, y } = squareTopLeft(pos, m);
      ctx.fillStyle = squareFill(pos);
      ctx.fillRect(x, y, m.square, m.square);

      // Podświetlenia (interakcja — 000010).
      if (includesPos(opts.lastMove, pos)) fillSquare(ctx, x, y, m.square, THEME.lastMove);
      if (opts.selected && samePos(opts.selected, pos)) fillSquare(ctx, x, y, m.square, THEME.selected);
      if (includesPos(opts.captureTargets, pos)) drawDot(ctx, pos, m, THEME.capture);
      else if (includesPos(opts.targets, pos)) drawDot(ctx, pos, m, THEME.target);

      const piece = pieceAt(state.board, pos);
      const hidden = opts.hidePiece != null && samePos(opts.hidePiece, pos);
      if (piece !== null && !hidden) {
        const c = squareCenter(pos, m);
        drawPieceAt(ctx, c.x, c.y, m, piece.color === 'Dark', piece.type === 'King');
      }

      // Kursor klawiatury (obrys ogniska) — NFR-005.
      if (opts.cursor && samePos(opts.cursor, pos)) {
        ctx.lineWidth = Math.max(2, m.square * 0.06);
        ctx.strokeStyle = THEME.kingMark;
        ctx.strokeRect(x + ctx.lineWidth / 2, y + ctx.lineWidth / 2, m.square - ctx.lineWidth, m.square - ctx.lineWidth);
      }
    }
  }
}

function fillSquare(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, s, s);
}

function drawDot(ctx: CanvasRenderingContext2D, pos: Position, m: BoardMetrics, color: string): void {
  const c = squareCenter(pos, m);
  ctx.beginPath();
  ctx.arc(c.x, c.y, m.square * 0.16, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

/** Rysuje bierkę o środku w pikselach (używane też do animacji ślizgu). */
export function drawPieceAt(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  m: BoardMetrics,
  isDark: boolean,
  isKing: boolean,
): void {
  const r = m.square * 0.38;
  const { fill, edge } = pieceColors({ color: isDark ? 'Dark' : 'Light', type: 'Man' });

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = Math.max(1, m.square * 0.04);
  ctx.strokeStyle = edge;
  ctx.stroke();

  // Damka — pierścień/korona.
  if (isKing) {
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.55, 0, Math.PI * 2);
    ctx.lineWidth = Math.max(1, m.square * 0.05);
    ctx.strokeStyle = THEME.kingMark;
    ctx.stroke();
  }
}
