import { describe, it, expect } from 'vitest';
import { ping, BOARD_SIZE, PIECES_PER_SIDE, CORE_NAME } from './index.js';

describe('core scaffolding', () => {
  it('odpowiada pong (sanity)', () => {
    expect(ping()).toBe('pong');
  });

  it('eksponuje stałe planszy zgodne z REQ-001', () => {
    expect(BOARD_SIZE).toBe(8);
    expect(PIECES_PER_SIDE).toBe(12);
    expect(CORE_NAME).toBe('@warcaby/core');
  });
});
