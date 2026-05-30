// @warcaby/web — warstwa dźwiękowa (REQ-017). Mapuje zdarzenia rozgrywki na dźwięki,
// obsługuje wyciszenie i głośność (zapamiętane w sesji). Backend i magazyn preferencji
// są wstrzykiwane (testowalne); brak/awaria dźwięku NIE blokuje gry (NFR-005). Bez DOM.

import type { GameEvent } from '../game/controller.js';

/** Nazwa dźwięku = nazwa zdarzenia wyzwalającego. */
export type SoundName = GameEvent;

/** Backend odtwarzający dźwięk o danej nazwie z zadaną głośnością (0..1). */
export interface SoundBackend {
  play(name: SoundName, volume: number): void;
}

/** Magazyn preferencji (np. nad `sessionStorage`); wstrzykiwany dla testowalności. */
export interface PrefStore {
  get(key: string): string | null;
  set(key: string, value: string): void;
}

/** Magazyn w pamięci (domyślny, gdy brak trwałego) — bez zależności od DOM. */
export function memoryStore(): PrefStore {
  const map = new Map<string, string>();
  return {
    get: (k) => map.get(k) ?? null,
    set: (k, v) => void map.set(k, v),
  };
}

const MUTED_KEY = 'warcaby.muted';
const VOLUME_KEY = 'warcaby.volume';
const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

/** Odtwarzacz dźwięków zdarzeń z wyciszeniem i regulacją głośności (trwałość w sesji). */
export class SoundPlayer {
  private muted: boolean;
  private volume: number;

  constructor(
    private readonly backend: SoundBackend,
    private readonly store: PrefStore = memoryStore(),
  ) {
    this.muted = store.get(MUTED_KEY) === 'true';
    const v = Number(store.get(VOLUME_KEY));
    this.volume = Number.isFinite(v) && store.get(VOLUME_KEY) !== null ? clamp01(v) : 0.6;
  }

  /** Odtwarza dźwięki dla zdarzeń (pomija, gdy wyciszone). Odporne na błąd backendu. */
  handle(events: readonly GameEvent[]): void {
    if (this.muted) return;
    for (const e of events) {
      try {
        this.backend.play(e, this.volume);
      } catch {
        // Awaria dźwięku nie może przerwać rozgrywki (NFR-005).
      }
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    this.store.set(MUTED_KEY, String(muted));
  }

  toggleMuted(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  getVolume(): number {
    return this.volume;
  }

  setVolume(volume: number): void {
    this.volume = clamp01(volume);
    this.store.set(VOLUME_KEY, String(this.volume));
  }
}
