// @warcaby/web — bootstrap UI: spina kontroler rozgrywki, render (z animacją ruchu),
// wejście (mysz/dotyk/klawiatura), tryb vs AI (Web Worker) i dźwięk (Web Audio). Cienki
// adapter DOM; logika jest czysta i testowana osobno (ADR 0007).

import './styles.css';
import {
  createInitialState,
  opponent,
  pieceAt,
  type Color,
  type Difficulty,
  type GameMode,
  type Position,
} from '@warcaby/core';
import { GameController, type GameEvent } from './game/controller.js';
import { localApplier } from './game/move-applier.js';
import { AiSession } from './game/ai-session.js';
import { createWorkerSolver, type DisposableSolver } from './ai/worker-solver.js';
import { SoundPlayer, type PrefStore } from './audio/sound.js';
import { createWebAudioBackend } from './audio/web-audio-backend.js';
import { computeMetrics, squareCenter, type BoardMetrics } from './render/geometry.js';
import { drawPieceAt, renderBoard } from './render/board-renderer.js';
import { isFinished, statusText } from './ui/status.js';
import { pointerToSquare } from './input/pointer.js';
import { isActionKey, isArrowKey, moveCursor } from './input/keyboard.js';

const canvas = document.querySelector<HTMLCanvasElement>('#board');
const statusEl = document.querySelector<HTMLElement>('#status');
const modeSel = document.querySelector<HTMLSelectElement>('#mode');
const sideSel = document.querySelector<HTMLSelectElement>('#side');
const diffSel = document.querySelector<HTMLSelectElement>('#difficulty');
const newGameBtn = document.querySelector<HTMLButtonElement>('#new-game');
const undoBtn = document.querySelector<HTMLButtonElement>('#undo');
const muteBtn = document.querySelector<HTMLButtonElement>('#mute');
const volumeInput = document.querySelector<HTMLInputElement>('#volume');
const overlay = document.querySelector<HTMLElement>('#overlay');
const overlayText = document.querySelector<HTMLElement>('#overlay-text');
const overlayNew = document.querySelector<HTMLButtonElement>('#overlay-new');

// — Dźwięk (Web Audio); preferencje trwałe w sesji. —
const audioBackend = createWebAudioBackend();
const sessionPrefs: PrefStore = {
  get: (k) => sessionStorage.getItem(k),
  set: (k, v) => sessionStorage.setItem(k, v),
};
const sound = new SoundPlayer(audioBackend, sessionPrefs);
const emit = (events: readonly GameEvent[]): void => sound.handle(events);

let controller = new GameController(createInitialState(), localApplier, emit);
let session: AiSession | null = null;
let workerSolver: DisposableSolver | null = null;
let cursor: Position = { row: 5, col: 0 };
let metrics: BoardMetrics = computeMetrics(480);
let animSeq = 0; // token bieżącej animacji (chroni przed nakładaniem)

interface Floating {
  readonly x: number;
  readonly y: number;
  readonly isDark: boolean;
  readonly isKing: boolean;
}

function paint(hidePiece: Position | null = null, floating: Floating | null = null): void {
  if (canvas === null) return;
  const ctx = canvas.getContext('2d');
  if (ctx === null) return;

  const cssSize = canvas.clientWidth || 480;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(cssSize * dpr);
  canvas.height = Math.round(cssSize * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  metrics = computeMetrics(cssSize);
  const state = controller.getState();
  renderBoard(ctx, state, metrics, { ...controller.getHighlights(), cursor, hidePiece });
  if (floating !== null) drawPieceAt(ctx, floating.x, floating.y, metrics, floating.isDark, floating.isKing);

  if (statusEl !== null) {
    statusEl.textContent = session?.isThinking() ? 'AI myśli…' : statusText(state);
  }
  if (undoBtn !== null) undoBtn.disabled = !controller.canUndo() || (session?.isThinking() ?? false);
  if (overlay !== null) {
    const finished = isFinished(state);
    overlay.hidden = !finished;
    if (finished && overlayText !== null) overlayText.textContent = statusText(state);
  }
}

function draw(): void {
  paint();
}

/** Animuje ślizg ostatnio ruszonej bierki (from→to); po zakończeniu pełny render. */
function animateLast(): void {
  const lm = controller.getHighlights().lastMove;
  if (lm.length < 2 || canvas === null) {
    draw();
    return;
  }
  const from = lm[0];
  const to = lm[1];
  const piece = pieceAt(controller.getState().board, to);
  if (piece === null) {
    draw();
    return;
  }
  const seq = ++animSeq;
  const isDark = piece.color === 'Dark';
  const isKing = piece.type === 'King';
  const start = performance.now();
  const DURATION = 140;

  const step = (now: number): void => {
    if (seq !== animSeq) return; // animacja zastąpiona przez nowszą
    const t = Math.min(1, (now - start) / DURATION);
    // Współrzędne liczone z aktualnych metryk co ramkę (odporność na resize w trakcie).
    const a = squareCenter(from, metrics);
    const b = squareCenter(to, metrics);
    paint(to, { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, isDark, isKing });
    if (t < 1) requestAnimationFrame(step);
    else draw();
  };
  requestAnimationFrame(step);
}

/** Odświeżenie zlecone przez sesję AI: w trakcie liczenia — render, po ruchu — animacja. */
function onAiChange(): void {
  if (session?.isThinking() === true) draw();
  else animateLast();
}

function activate(pos: Position): void {
  if (session?.isThinking() === true) return; // blokada wejścia w trakcie liczenia AI
  const outcome = controller.clickAt(pos);
  if (outcome.type === 'move') {
    animateLast();
    if (session !== null) void session.maybePlayAi();
  } else {
    draw();
  }
}

function undo(): void {
  if (session?.isThinking() === true) return;
  const undone = session !== null ? session.undoToHuman() : controller.undo();
  if (!undone) return;
  draw();
  if (session !== null && session.isAiTurn()) void session.maybePlayAi();
}

function newGame(): void {
  // Zatrzymaj poprzednią sesję i worker (cykl życia: brak wycieków/zombie-callbacków).
  session?.dispose();
  workerSolver?.terminate();
  workerSolver = null;
  audioBackend.resume(); // „Nowa gra” to gest użytkownika — wznów audio

  const mode = (modeSel?.value ?? 'HumanVsHuman') as GameMode;
  const playerSide = (sideSel?.value ?? 'Dark') as Color;
  const difficulty = (diffSel?.value ?? 'Medium') as Difficulty;

  const state =
    mode === 'HumanVsAI' ? createInitialState({ mode, difficulty }) : createInitialState({ mode });
  controller = new GameController(state, localApplier, emit);

  if (mode === 'HumanVsAI') {
    workerSolver = createWorkerSolver(Date.now() & 0x7fffffff);
    session = new AiSession(controller, workerSolver, { aiSide: opponent(playerSide), difficulty }, onAiChange);
  } else {
    session = null;
  }

  cursor = { row: 5, col: 0 };
  draw();
  if (session !== null) void session.maybePlayAi();
}

function syncMuteUi(): void {
  if (muteBtn !== null) {
    muteBtn.textContent = sound.isMuted() ? '🔇' : '🔊';
    muteBtn.setAttribute('aria-pressed', String(sound.isMuted()));
  }
  if (volumeInput !== null) volumeInput.value = String(sound.getVolume());
}

if (canvas !== null) {
  new ResizeObserver(() => draw()).observe(canvas);

  canvas.addEventListener('pointerdown', (e) => {
    audioBackend.resume(); // AudioContext wymaga gestu użytkownika
    const sq = pointerToSquare(e.clientX, e.clientY, canvas.getBoundingClientRect(), metrics);
    if (sq !== null) activate(sq);
  });

  window.addEventListener('keydown', (e) => {
    // Nie przechwytuj klawiszy, gdy fokus jest na kontrolce panelu (NFR-005).
    const target = e.target as HTMLElement | null;
    if (target !== null && /^(SELECT|INPUT|BUTTON|TEXTAREA)$/.test(target.tagName)) return;
    if (isArrowKey(e.key)) {
      cursor = moveCursor(cursor, e.key);
      e.preventDefault();
      draw();
    } else if (isActionKey(e.key)) {
      e.preventDefault();
      audioBackend.resume();
      activate(cursor);
    }
  });
}

newGameBtn?.addEventListener('click', () => newGame());
overlayNew?.addEventListener('click', () => newGame());
undoBtn?.addEventListener('click', () => undo());
muteBtn?.addEventListener('click', () => {
  sound.toggleMuted();
  syncMuteUi();
});
volumeInput?.addEventListener('input', () => {
  sound.setVolume(Number(volumeInput.value));
});

syncMuteUi();
newGame();
