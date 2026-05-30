import { describe, it, expect } from 'vitest';
import { SoundPlayer, memoryStore, type SoundBackend, type SoundName } from './sound.js';

function recordingBackend(): SoundBackend & { calls: { name: SoundName; volume: number }[] } {
  const calls: { name: SoundName; volume: number }[] = [];
  return { calls, play: (name, volume) => void calls.push({ name, volume }) };
}

describe('SoundPlayer (REQ-017)', () => {
  it('odtwarza dźwięk dla każdego zdarzenia z bieżącą głośnością', () => {
    const backend = recordingBackend();
    const sound = new SoundPlayer(backend);
    sound.setVolume(0.5);
    sound.handle(['capture', 'win']);
    expect(backend.calls).toEqual([
      { name: 'capture', volume: 0.5 },
      { name: 'win', volume: 0.5 },
    ]);
  });

  it('wyciszenie wstrzymuje wszystkie dźwięki', () => {
    const backend = recordingBackend();
    const sound = new SoundPlayer(backend);
    sound.setMuted(true);
    sound.handle(['move', 'illegal']);
    expect(backend.calls).toHaveLength(0);
  });

  it('głośność jest przycinana do [0,1]', () => {
    const sound = new SoundPlayer(recordingBackend());
    sound.setVolume(5);
    expect(sound.getVolume()).toBe(1);
    sound.setVolume(-3);
    expect(sound.getVolume()).toBe(0);
  });

  it('zapamiętuje preferencje w magazynie (trwałość w sesji)', () => {
    const store = memoryStore();
    const a = new SoundPlayer(recordingBackend(), store);
    a.setMuted(true);
    a.setVolume(0.25);
    const b = new SoundPlayer(recordingBackend(), store); // nowa sesja z tym samym magazynem
    expect(b.isMuted()).toBe(true);
    expect(b.getVolume()).toBe(0.25);
  });

  it('awaria backendu nie przerywa gry (NFR-005)', () => {
    const failing: SoundBackend = {
      play: () => {
        throw new Error('audio unavailable');
      },
    };
    const sound = new SoundPlayer(failing);
    expect(() => sound.handle(['move'])).not.toThrow();
  });

  it('toggleMuted przełącza i zwraca nowy stan', () => {
    const sound = new SoundPlayer(recordingBackend());
    expect(sound.toggleMuted()).toBe(true);
    expect(sound.toggleMuted()).toBe(false);
  });
});
