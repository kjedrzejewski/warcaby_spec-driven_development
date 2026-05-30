// @warcaby/web — czysty kontroler rozgrywki (ADR 0007). Trzyma GameState i stan
// selekcji, liczy legalne cele z `core`, obsługuje klik krok-po-kroku (w tym łańcuch
// bić), wymusza bicie obowiązkowe i zwraca zdarzenia (dla dźwięku/animacji). Bez DOM.

import {
  legalMoves,
  pieceAt,
  type GameState,
  type Move,
  type Position,
} from '@warcaby/core';
import { localApplier, type MoveApplier } from './move-applier.js';

const samePos = (a: Position, b: Position): boolean => a.row === b.row && a.col === b.col;

/**
 * Pola lądowania ruchu (kolejne przystanki bierki). Dla ruchu zwykłego: `[to]`.
 * Dla bicia: pole za każdą zbijaną bierką (z `from` + uporządkowanych `captures`).
 */
export function landingPath(move: Move): Position[] {
  if (move.captures.length === 0) return [move.to];
  const path: Position[] = [];
  let p = move.from;
  for (const cap of move.captures) {
    const land: Position = { row: 2 * cap.row - p.row, col: 2 * cap.col - p.col };
    path.push(land);
    p = land;
  }
  return path;
}

/** Zdarzenia rozgrywki (zasilają warstwę dźwięku 000012 i animacje). */
export type GameEvent = 'move' | 'capture' | 'promote' | 'win' | 'draw' | 'illegal';

/** Wynik kliknięcia pola. */
export interface ClickOutcome {
  readonly type: 'select' | 'move' | 'advance' | 'clear' | 'illegal' | 'ignore';
  readonly move?: Move;
  readonly events: readonly GameEvent[];
}

/** Podświetlenia do renderu. */
export interface Highlights {
  readonly selected: Position | null;
  readonly targets: readonly Position[];
  readonly captureTargets: readonly Position[];
  readonly lastMove: readonly Position[];
}

/** Odbiorca zdarzeń rozgrywki (np. warstwa dźwiękowa). */
export type EventSink = (events: readonly GameEvent[]) => void;

export class GameController {
  private state: GameState;
  private readonly applier: MoveApplier;
  private readonly emit: EventSink;

  private selected: Position | null = null;
  private step = 0; // liczba wykonanych skoków w bieżącym łańcuchu
  private path: Position[] = []; // kliknięte pola lądowania
  private lastMove: Position[] = [];
  private undoStack: GameState[] = []; // snapshoty przed kolejnymi ruchami (REQ-015)

  constructor(state: GameState, applier: MoveApplier = localApplier, emit: EventSink = () => {}) {
    this.state = state;
    this.applier = applier;
    this.emit = emit;
  }

  getState(): GameState {
    return this.state;
  }

  getSelected(): Position | null {
    return this.selected;
  }

  /** Wszystkie legalne ruchy w bieżącym stanie. */
  legalMoves(): Move[] {
    return legalMoves(this.state);
  }

  /** Legalne ruchy startujące z danego pola. */
  movesFrom(pos: Position): Move[] {
    return this.legalMoves().filter((m) => samePos(m.from, pos));
  }

  /** Czy pole zawiera bierkę strony na ruchu, która ma jakikolwiek legalny ruch. */
  isSelectable(pos: Position): boolean {
    const piece = pieceAt(this.state.board, pos);
    if (piece === null || piece.color !== this.state.turn) return false;
    return this.movesFrom(pos).length > 0;
  }

  /** Ruchy zgodne z dotychczas klikniętą ścieżką łańcucha. */
  private candidates(): Move[] {
    if (this.selected === null) return [];
    return this.movesFrom(this.selected).filter((m) => {
      const lp = landingPath(m);
      if (lp.length < this.step) return false;
      for (let i = 0; i < this.step; i++) if (!samePos(lp[i], this.path[i])) return false;
      return true;
    });
  }

  /** Następne dozwolone pola docelowe (kolejny przystanek) wraz z informacją o biciu. */
  private nextTargets(): { pos: Position; capture: boolean }[] {
    const out: { pos: Position; capture: boolean }[] = [];
    const seen = new Set<string>();
    for (const m of this.candidates()) {
      const lp = landingPath(m);
      if (lp.length <= this.step) continue;
      const t = lp[this.step];
      const key = `${t.row}.${t.col}`;
      if (!seen.has(key)) {
        seen.add(key);
        out.push({ pos: t, capture: m.captures.length > 0 });
      }
    }
    return out;
  }

  getHighlights(): Highlights {
    const next = this.nextTargets();
    return {
      selected: this.selected,
      targets: next.filter((t) => !t.capture).map((t) => t.pos),
      captureTargets: next.filter((t) => t.capture).map((t) => t.pos),
      lastMove: this.lastMove,
    };
  }

  private clearSelection(): void {
    this.selected = null;
    this.step = 0;
    this.path = [];
  }

  private eventsFor(move: Move, next: GameState): GameEvent[] {
    const events: GameEvent[] = [move.captures.length > 0 ? 'capture' : 'move'];
    if (move.promotion) events.push('promote');
    if (next.status.kind === 'Win') events.push('win');
    else if (next.status.kind === 'Draw') events.push('draw');
    return events;
  }

  /**
   * Stosuje gotowy ruch (np. wybrany przez AI) — waliduje przez applier (`core`),
   * aktualizuje stan/zdarzenia i czyści selekcję. Zwraca wynik typu `move`.
   */
  playMove(move: Move): ClickOutcome {
    const next = this.applier.apply(this.state, move);
    const events = this.eventsFor(move, next);
    this.undoStack.push(this.state); // snapshot pod cofnięcie (REQ-015)
    this.state = next;
    this.lastMove = [move.from, move.to];
    this.clearSelection();
    this.emit(events);
    return { type: 'move', move, events };
  }

  /** Czy jest co cofnąć. */
  canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  /** Cofa ostatni ruch (jeden półruch). Zwraca `true`, gdy cofnięto (REQ-015). */
  undo(): boolean {
    const prev = this.undoStack.pop();
    if (prev === undefined) return false;
    this.state = prev;
    const last = prev.history.at(-1);
    this.lastMove = last ? [last.from, last.to] : [];
    this.clearSelection();
    return true;
  }

  /**
   * Obsługuje kliknięcie/wybór pola. Wybiera bierkę, wykonuje ruch lub posuwa łańcuch
   * bicia (krok-po-kroku). Zwraca typ akcji oraz zdarzenia (move/capture/promote/win/
   * draw/illegal). Ruch w zakończonej partii jest ignorowany.
   */
  clickAt(pos: Position): ClickOutcome {
    if (this.state.status.kind !== 'InProgress') return { type: 'ignore', events: [] };

    if (this.selected === null) {
      if (this.isSelectable(pos)) {
        this.selected = pos;
        return { type: 'select', events: [] };
      }
      return { type: 'ignore', events: [] };
    }

    const target = this.nextTargets().find((t) => samePos(t.pos, pos));
    if (target !== undefined) {
      this.step += 1;
      this.path.push(pos);
      const advanced = this.candidates();
      const complete = advanced.find((m) => landingPath(m).length === this.step);
      if (complete !== undefined) return this.playMove(complete);
      return { type: 'advance', events: [] };
    }

    // Klik poza dozwolonymi celami.
    if (this.step === 0) {
      if (this.isSelectable(pos)) {
        this.selected = pos; // przełącz wybór na inną własną bierkę
        return { type: 'select', events: [] };
      }
      this.clearSelection();
      return { type: 'clear', events: [] };
    }
    // W trakcie łańcucha klik w złe pole = sygnał nielegalności (bez zmiany stanu).
    this.emit(['illegal']);
    return { type: 'illegal', events: ['illegal'] };
  }

  /** Podmienia stan (np. nowa gra) i czyści selekcję oraz historię cofania. */
  reset(state: GameState): void {
    this.state = state;
    this.lastMove = [];
    this.undoStack = [];
    this.clearSelection();
  }
}
