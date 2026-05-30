// @warcaby/web — koordynacja trybu człowiek vs AI (REQ-013/014). Spina GameController
// z asynchronicznym solverem: gdy na ruchu jest strona AI, pobiera ruch i go stosuje.
// Bez DOM (testowalne z `localSolver`/mockiem).

import { opponent, type Color, type Difficulty, type Move } from '@warcaby/core';
import type { AiSolver } from '../ai/solver.js';
import type { GameController } from './controller.js';

/** Konfiguracja sesji vs AI: którą stroną gra AI i na jakim poziomie. */
export interface AiSessionOptions {
  readonly aiSide: Color;
  readonly difficulty: Difficulty;
}

/**
 * Sesja vs AI. Po każdym ruchu gracza wywołaj `maybePlayAi()` — jeśli na ruchu jest
 * strona AI i partia trwa, sesja pobierze ruch z solvera (Web Worker w produkcji,
 * NFR-001) i go zastosuje. `onChange` pozwala odświeżyć render i wskaźnik „AI myśli”.
 */
export class AiSession {
  private thinking = false;
  private disposed = false;

  constructor(
    private readonly controller: GameController,
    private readonly solver: AiSolver,
    private readonly options: AiSessionOptions,
    private readonly onChange?: () => void,
  ) {}

  /** Czy AI aktualnie liczy ruch (wskaźnik „AI myśli”). */
  isThinking(): boolean {
    return this.thinking;
  }

  /** Strona, którą gra AI. */
  getAiSide(): Color {
    return this.options.aiSide;
  }

  /** Czy na ruchu jest strona AI w trwającej partii. */
  isAiTurn(): boolean {
    const state = this.controller.getState();
    return state.status.kind === 'InProgress' && state.turn === this.options.aiSide;
  }

  /**
   * Cofa do pozycji sprzed ostatniego ruchu gracza (REQ-015): cofa parę ruchów
   * (AI + gracz), tak by tura wróciła do gracza. Zwraca `false`, gdy gracz nie wykonał
   * jeszcze żadnego ruchu (np. samo otwarcie AI) — wtedy nie ma czego cofać.
   */
  undoToHuman(): boolean {
    const humanSide = opponent(this.options.aiSide);
    // Ruchy alternują się co półruch, Heban (Dark) zaczyna: pierwszy ruch gracza
    // pada w półruchu 0 (gdy gracz to Heban) lub 1 (gdy gracz to Klon).
    const humanFirstPly = humanSide === 'Dark' ? 0 : 1;
    if (this.controller.getState().history.length <= humanFirstPly) return false;

    this.controller.undo();
    while (this.controller.canUndo() && this.controller.getState().turn === this.options.aiSide) {
      this.controller.undo();
    }
    return true;
  }

  /** Unieważnia sesję — spóźniona odpowiedź solvera nie zmieni już stanu (cykl życia). */
  dispose(): void {
    this.disposed = true;
  }

  /**
   * Jeśli to tura AI — policz i zastosuj ruch (powtarza, dopóki tura AI trwa). Odporne
   * na awarię solvera: błąd/odrzucenie Promise'a zawsze zdejmuje flagę „myśli” i
   * odblokowuje UI (NFR-001), zamiast zamrażać grę. Spóźniona odpowiedź po `dispose`
   * jest ignorowana.
   */
  async maybePlayAi(): Promise<void> {
    if (this.thinking || this.disposed) return;
    while (this.isAiTurn() && !this.disposed) {
      this.thinking = true;
      this.onChange?.();
      let move: Move;
      try {
        move = await this.solver(this.controller.getState(), this.options.difficulty);
      } catch {
        this.thinking = false;
        this.onChange?.(); // awaria AI — odblokuj UI i przerwij liczenie
        return;
      }
      this.thinking = false;
      if (this.disposed) {
        this.onChange?.();
        return;
      }
      this.controller.playMove(move);
      this.onChange?.();
    }
  }
}
