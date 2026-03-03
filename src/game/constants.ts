import type { AxialCoord, Player } from './types';

export const BOARD_RADIUS = 4;
export const TRIANGLE_DEPTH = 4;
export const PIECES_PER_PLAYER = 10;

export const HEX_DIRECTIONS: readonly AxialCoord[] = [
  { q: 1, r: 0 },
  { q: 1, r: -1 },
  { q: 0, r: -1 },
  { q: -1, r: 0 },
  { q: -1, r: 1 },
  { q: 0, r: 1 },
] as const;

export const PLAYER_LABELS: Record<Player, string> = {
  player1: 'Player 1',
  player2: 'Player 2',
};
