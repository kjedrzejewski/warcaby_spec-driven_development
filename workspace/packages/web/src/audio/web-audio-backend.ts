// @warcaby/web — backend dźwięku oparty o Web Audio API (REQ-017). Syntezuje krótkie
// tony per zdarzenie. Cienki adapter (nietestowany jednostkowo — brak AudioContext w
// środowisku testowym); logika wyzwalania/wyciszenia jest w `sound.ts`.

import type { SoundBackend, SoundName } from './sound.js';

interface ToneSpec {
  readonly freq: number;
  readonly duration: number;
  readonly type: OscillatorType;
}

const TONES: Record<SoundName, ToneSpec> = {
  move: { freq: 440, duration: 0.08, type: 'sine' },
  capture: { freq: 300, duration: 0.12, type: 'triangle' },
  promote: { freq: 660, duration: 0.18, type: 'sine' },
  win: { freq: 720, duration: 0.3, type: 'sawtooth' },
  draw: { freq: 360, duration: 0.3, type: 'sine' },
  illegal: { freq: 160, duration: 0.1, type: 'square' },
};

/** Backend Web Audio z leniwym `AudioContext` (wymaga gestu użytkownika do startu). */
export function createWebAudioBackend(): SoundBackend & { resume(): void } {
  let ctx: AudioContext | null = null;
  const ensure = (): AudioContext => (ctx ??= new AudioContext());

  return {
    resume(): void {
      void ensure().resume().catch(() => undefined);
    },
    play(name, volume): void {
      const ac = ensure();
      if (ac.state === 'suspended') void ac.resume().catch(() => undefined); // wznów po geście
      const spec = TONES[name];
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = spec.type;
      osc.frequency.value = spec.freq;
      const peak = Math.max(0, Math.min(1, volume)) * 0.2;
      const t0 = ac.currentTime;
      gain.gain.setValueAtTime(Math.max(0.0001, peak), t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + spec.duration);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(t0);
      osc.stop(t0 + spec.duration);
    },
  };
}
