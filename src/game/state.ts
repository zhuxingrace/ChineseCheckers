import { PIECES_PER_PLAYER } from './constants';
import { PLAYER_START_POSITIONS } from './board';
import { getValidMoves } from './moves';
import type { GameState, MoveOption, Piece, Player, PositionId } from './types';
import { hasPlayerWon } from './win';

const getNextPlayer = (player: Player): Player =>
  player === 'player1' ? 'player2' : 'player1';

export const createInitialPieces = (): Piece[] =>
  (['player1', 'player2'] as const).flatMap((player) =>
    PLAYER_START_POSITIONS[player].slice(0, PIECES_PER_PLAYER).map((positionId, index) => ({
      id: `${player}-${index + 1}`,
      player,
      positionId,
    })),
  );

export const createInitialGameState = (): GameState => ({
  currentPlayer: 'player1',
  pieces: createInitialPieces(),
  winner: null,
});

export const getPieceAtPosition = (
  pieces: Piece[],
  positionId: PositionId,
): Piece | undefined => pieces.find((piece) => piece.positionId === positionId);

export const movePiece = (
  gameState: GameState,
  proposedMove: MoveOption,
): GameState => {
  if (gameState.winner) {
    return gameState;
  }

  const movingPiece = getPieceAtPosition(gameState.pieces, proposedMove.from);

  if (!movingPiece || movingPiece.player !== gameState.currentPlayer) {
    return gameState;
  }

  const validMove = getValidMoves(proposedMove.from, gameState.pieces).find(
    (move) => move.to === proposedMove.to,
  );

  if (!validMove) {
    return gameState;
  }

  const nextPieces = gameState.pieces.map((piece) =>
    piece.id === movingPiece.id ? { ...piece, positionId: validMove.to } : piece,
  );

  const winner = hasPlayerWon(gameState.currentPlayer, nextPieces)
    ? gameState.currentPlayer
    : null;

  return {
    currentPlayer: winner ?? getNextPlayer(gameState.currentPlayer),
    pieces: nextPieces,
    winner,
  };
};
