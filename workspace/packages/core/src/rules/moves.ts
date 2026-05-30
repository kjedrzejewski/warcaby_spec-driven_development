// @warcaby/core — reguły ruchu i bicia: PIONY (000004) i DAMKI (000005).
// Reguła angielska 8×8: pion rusza/bije 1 pole po przekątnej DO PRZODU; damka
// („krótka”, nie „latająca”) rusza/bije 1 pole po przekątnej w OBU kierunkach.
// Bicie obowiązkowe (REQ-005) i łańcuchowe z wymuszoną kontynuacją (REQ-004) —
// wspólne dla pionów i damek. Awans piona na ostatnim rzędzie kończy turę i łańcuch
// (REQ-006); damka nie awansuje. Reprezentacja ruchu i kontrakt applyMove:
// decisions/0005_reprezentacja_ruchu.md. Wykrywanie końca gry (REQ-010/011) — 000006.

import { cloneBoard, countPieces, isPlayable, pieceAt, playablePositions } from '../domain/board.js';
import {
  BOARD_SIZE,
  isGameOver,
  opponent,
  type Board,
  type Color,
  type GameState,
  type GameStatus,
  type Move,
  type Piece,
  type Position,
} from '../domain/types.js';

/** Błąd walidacji ruchu (REQ-009): próba zastosowania ruchu nielegalnego. */
export class IllegalMoveError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'IllegalMoveError';
  }
}

const DARK_DIRS = [
  [-1, -1],
  [-1, 1],
] as const;
const LIGHT_DIRS = [
  [1, -1],
  [1, 1],
] as const;
const ALL_DIAGONALS = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
] as const;

/** Kierunki ruchu/bicia „do przodu” dla piona danej strony (reguła angielska). */
export function manForwardDirections(color: Color): ReadonlyArray<readonly [number, number]> {
  return color === 'Dark' ? DARK_DIRS : LIGHT_DIRS;
}

/** Kierunki ruchu/bicia bierki: damka — 4 przekątne; pion — tylko do przodu. */
export function pieceDirections(piece: Piece): ReadonlyArray<readonly [number, number]> {
  return piece.type === 'King' ? ALL_DIAGONALS : manForwardDirections(piece.color);
}

/** Rząd awansu na damkę: Heban (Dark) na górze (0), Klon (Light) na dole (7). */
export function promotionRow(color: Color): number {
  return color === 'Dark' ? 0 : BOARD_SIZE - 1;
}

const keyNum = (p: Position): number => p.row * BOARD_SIZE + p.col;

/** Kanoniczny klucz ruchu (zbiór bić niezależny od kolejności) — równość/dedupe. */
export function moveKey(move: Move): string {
  const k = (p: Position) => `${p.row}.${p.col}`;
  const caps = move.captures.map(k).sort().join(',');
  return `${k(move.from)}>${k(move.to)}|${caps}|${move.promotion ? 'P' : '-'}`;
}

/** Czy dwa ruchy są tożsame (po `from`, `to`, zbiorze bić i awansie). */
export function movesEqual(a: Move, b: Move): boolean {
  return moveKey(a) === moveKey(b);
}

function dedupeMoves(moves: Move[]): Move[] {
  const seen = new Set<string>();
  const out: Move[] = [];
  for (const m of moves) {
    const k = moveKey(m);
    if (!seen.has(k)) {
      seen.add(k);
      out.push(m);
    }
  }
  return out;
}

/**
 * Wszystkie maksymalne bicia bierki `piece` startującej z `start` (DFS po skokach).
 * Kierunki zależą od typu bierki (pion — do przodu; damka — 4 kierunki). Zbite
 * bierki pozostają na planszy do końca ruchu: blokują lądowanie i nie mogą być bite
 * ponownie; pole startowe traktowane jako puste. Awans piona kończy łańcuch (damka
 * nie awansuje).
 */
function captureMovesFrom(board: Board, piece: Piece, start: Position): Move[] {
  const isMan = piece.type === 'Man';
  const promoRow = promotionRow(piece.color);
  const dirs = pieceDirections(piece);
  const results: Move[] = [];

  // Pole zajęte w trakcie łańcucha: ma bierkę i nie jest polem startowym
  // (z którego bierka już zeszła). Pola zbite wciąż mają bierki → blokują.
  const occupiedDuringChain = (p: Position): boolean =>
    !(p.row === start.row && p.col === start.col) && pieceAt(board, p) !== null;

  const explore = (cur: Position, captured: Position[], capturedKeys: Set<number>): boolean => {
    let anyJump = false;
    for (const [dr, dc] of dirs) {
      const mid: Position = { row: cur.row + dr, col: cur.col + dc };
      const land: Position = { row: cur.row + 2 * dr, col: cur.col + 2 * dc };
      if (!isPlayable(land)) continue;
      const midPiece = pieceAt(board, mid);
      if (midPiece === null || midPiece.color === piece.color) continue; // brak / własna
      if (capturedKeys.has(keyNum(mid))) continue; // już zbita w tym łańcuchu
      if (occupiedDuringChain(land)) continue; // lądowanie zajęte
      anyJump = true;
      const nextCaptured = captured.concat([mid]);
      if (isMan && land.row === promoRow) {
        // Awans pionem kończy turę — bez dalszego bicia (REQ-006).
        results.push({ from: start, to: land, captures: nextCaptured, promotion: true });
        continue;
      }
      const nextKeys = new Set(capturedKeys);
      nextKeys.add(keyNum(mid));
      const deeper = explore(land, nextCaptured, nextKeys);
      if (!deeper) {
        // Brak dalszej kontynuacji → ten wariant jest maksymalny (terminalny).
        results.push({ from: start, to: land, captures: nextCaptured, promotion: false });
      }
    }
    return anyJump;
  };

  explore(start, [], new Set());
  return results;
}

/** Zwykłe (bezbiciowe) ruchy bierki z `start`: 1 pole po przekątnej na puste. */
function simpleMovesFrom(board: Board, piece: Piece, start: Position): Move[] {
  const isMan = piece.type === 'Man';
  const promoRow = promotionRow(piece.color);
  const out: Move[] = [];
  for (const [dr, dc] of pieceDirections(piece)) {
    const to: Position = { row: start.row + dr, col: start.col + dc };
    if (isPlayable(to) && pieceAt(board, to) === null) {
      out.push({ from: start, to, captures: [], promotion: isMan && to.row === promoRow });
    }
  }
  return out;
}

/**
 * Wszystkie legalne ruchy strony na ruchu (REQ-002/003/004/005/007/009). Jeśli istnieje
 * jakiekolwiek bicie (pionem LUB damką) — zwracane są **wyłącznie** bicia (bicie
 * obowiązkowe, REQ-005). Obsługuje piony i damki.
 */
export function legalMoves(state: GameState): Move[] {
  const side = state.turn;
  const captures: Move[] = [];
  const simples: Move[] = [];

  for (const pos of playablePositions()) {
    const piece = pieceAt(state.board, pos);
    if (piece === null || piece.color !== side) continue;
    captures.push(...captureMovesFrom(state.board, piece, pos));
    simples.push(...simpleMovesFrom(state.board, piece, pos));
  }

  return dedupeMoves(captures.length > 0 ? captures : simples);
}

/** Próg remisu: 50 półruchów bez postępu (REQ-011). */
export const DRAW_NO_PROGRESS_PLIES = 50;

/**
 * Status partii dla bieżącego stanu (po ewentualnym zastosowaniu ruchu). Strona na
 * ruchu (`state.turn`) **przegrywa**, gdy nie ma już bierek **lub** nie ma żadnego
 * legalnego ruchu (zablokowana) — wygrywa przeciwnik (REQ-010). **Remis**, gdy licznik
 * braku postępu osiągnął próg 50 półruchów (REQ-011). Wygrana-przez-blokadę ma
 * **pierwszeństwo** przed remisem. Funkcja czysta i deterministyczna (NFR-002).
 */
export function computeStatus(state: GameState): GameStatus {
  const side = state.turn;
  if (countPieces(state.board, side) === 0) return { kind: 'Win', winner: opponent(side) };
  if (legalMoves(state).length === 0) return { kind: 'Win', winner: opponent(side) };
  if (state.noProgressCounter >= DRAW_NO_PROGRESS_PLIES) return { kind: 'Draw' };
  return { kind: 'InProgress' };
}

/**
 * Stosuje legalny ruch i zwraca nowy stan (czyste, niemutowalne — NFR-002):
 * usuwa bierkę z `from` i bierki z `captures`, stawia (ew. awansowaną na damkę)
 * bierkę w `to`, zmienia stronę na ruchu (REQ-008), dopisuje ruch do historii,
 * aktualizuje licznik braku postępu (REQ-011: reset przy biciu lub ruchu piona;
 * inkrement przy bezbiciowym ruchu damki) i **ustala status końca gry** przez
 * `computeStatus` (REQ-010/011). Ruch w zakończonej partii lub ruch nielegalny →
 * `IllegalMoveError` (REQ-009).
 */
export function applyMove(state: GameState, move: Move): GameState {
  if (isGameOver(state.status)) {
    throw new IllegalMoveError(`Partia zakończona (${state.status.kind}) — nie można wykonać ruchu`);
  }

  const chosen = legalMoves(state).find((m) => movesEqual(m, move));
  if (chosen === undefined) {
    throw new IllegalMoveError(`Ruch nielegalny dla strony ${state.turn}: ${moveKey(move)}`);
  }

  const board = cloneBoard(state.board);
  const piece = board[chosen.from.row][chosen.from.col];
  if (piece === null) {
    // Nie powinno się zdarzyć (chosen pochodzi z legalMoves) — zabezpieczenie.
    throw new IllegalMoveError(`Brak bierki na polu startowym ${moveKey(move)}`);
  }

  board[chosen.from.row][chosen.from.col] = null;
  for (const cap of chosen.captures) board[cap.row][cap.col] = null;
  const moved: Piece = chosen.promotion ? { color: piece.color, type: 'King' } : piece;
  board[chosen.to.row][chosen.to.col] = moved;

  const progress = chosen.captures.length > 0 || piece.type === 'Man';
  const noProgressCounter = progress ? 0 : state.noProgressCounter + 1;

  const applied: GameState = {
    ...state,
    board,
    turn: opponent(state.turn),
    history: [...state.history, chosen],
    noProgressCounter,
  };
  return { ...applied, status: computeStatus(applied) };
}
