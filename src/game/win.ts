import { PIECES_PER_PLAYER } from './constants';
import { PLAYER_TARGET_POSITIONS } from './board';
import type { Piece, Player } from './types';

export const hasPlayerWon = (player: Player, pieces: Piece[]): boolean => {
  const playerPieces = pieces.filter((piece) => piece.player === player);
  if (playerPieces.length !== PIECES_PER_PLAYER) {
    return false;
  }

  const targetPositions = new Set(PLAYER_TARGET_POSITIONS[player]);
  return playerPieces.every((piece) => targetPositions.has(piece.positionId));
};
