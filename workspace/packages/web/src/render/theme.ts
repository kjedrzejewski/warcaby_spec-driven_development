// @warcaby/web — motyw drewniany (REQ-018): paleta i czyste helpery kolorów. Bez DOM.

import { isPlayable, type Color, type Piece, type Position } from '@warcaby/core';

/** Paleta motywu drewnianego (ciepłe odcienie; Heban vs Klon). */
export const THEME = {
  /** Tło poza planszą. */
  background: '#2c1c10',
  /** Ramka planszy (ciemne drewno). */
  border: '#5a3a1e',
  /** Pole niegrywalne (jasne drewno). */
  squareLight: '#e7c597',
  /** Pole grywalne, ciemne (na nim stoją bierki). */
  squareDark: '#9c6b3f',
  /** Bierka Heban (ciemna) i jej obrys. */
  hebanFill: '#241a12',
  hebanEdge: '#0e0a06',
  /** Bierka Klon (jasna) i jej obrys. */
  klonFill: '#f0dcb4',
  klonEdge: '#b48a52',
  /** Oznaczenie damki (korona/pierścień). */
  kingMark: '#d4af37',
  /** Podświetlenia interakcji (dochodzą w 000010). */
  selected: 'rgba(255, 215, 0, 0.55)',
  target: 'rgba(80, 200, 120, 0.55)',
  capture: 'rgba(210, 70, 70, 0.6)',
  lastMove: 'rgba(255, 235, 150, 0.35)',
} as const;

/** Kolor wypełnienia pola: grywalne (ciemne) vs niegrywalne (jasne). */
export function squareFill(pos: Position): string {
  return isPlayable(pos) ? THEME.squareDark : THEME.squareLight;
}

/** Kolory bierki wg strony: Heban (Dark) ciemny, Klon (Light) jasny. */
export function pieceColors(piece: Piece): { fill: string; edge: string } {
  return piece.color === 'Dark'
    ? { fill: THEME.hebanFill, edge: THEME.hebanEdge }
    : { fill: THEME.klonFill, edge: THEME.klonEdge };
}

/** Czytelna nazwa strony w motywie drewnianym. */
export function sideName(color: Color): 'Heban' | 'Klon' {
  return color === 'Dark' ? 'Heban' : 'Klon';
}
