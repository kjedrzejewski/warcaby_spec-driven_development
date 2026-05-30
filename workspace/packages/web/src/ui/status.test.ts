import { describe, it, expect } from 'vitest';
import { createInitialState, type GameState } from '@warcaby/core';
import { isFinished, statusText } from './status.js';

describe('tekst statusu', () => {
  it('w toku pokazuje turę strony na ruchu', () => {
    expect(statusText(createInitialState())).toBe('Tura: Heban');
    expect(statusText({ ...createInitialState(), turn: 'Light' })).toBe('Tura: Klon');
  });

  it('pokazuje zwycięzcę i remis', () => {
    const base = createInitialState();
    expect(statusText({ ...base, status: { kind: 'Win', winner: 'Dark' } })).toBe('Wygrana — Heban');
    expect(statusText({ ...base, status: { kind: 'Draw' } })).toBe('Remis');
  });

  it('isFinished rozróżnia partię trwającą od zakończonej', () => {
    const base = createInitialState();
    expect(isFinished(base)).toBe(false);
    const won: GameState = { ...base, status: { kind: 'Win', winner: 'Light' } };
    expect(isFinished(won)).toBe(true);
  });
});
