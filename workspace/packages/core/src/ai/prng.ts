// @warcaby/core — deterministyczny PRNG (mulberry32) dla AI. Czysty, izomorficzny
// (bez Math.random ani zależności platformowych — NFR-002, ADR 0006/0002).

/** Generator liczb pseudolosowych na ziarnie. */
export interface Rng {
  /** Kolejna liczba zmiennoprzecinkowa w [0, 1). */
  next(): number;
  /** Losowa liczba całkowita w [0, n) (n > 0). */
  nextInt(n: number): number;
}

/**
 * mulberry32 — szybki, deterministyczny PRNG na 32-bitowym ziarnie. Ten sam seed
 * → ta sama sekwencja (powtarzalność testów, NFR-002).
 */
export function makeRng(seed: number): Rng {
  let a = seed >>> 0;
  const next = (): number => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    nextInt(n: number): number {
      return Math.floor(next() * n);
    },
  };
}
