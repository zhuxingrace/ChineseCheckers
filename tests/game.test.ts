import { describe, expect, it } from 'vitest';
import { BOARD_NEIGHBORS, PLAYER_START_POSITIONS, PLAYER_TARGET_POSITIONS, toPositionId } from '../src/game/board';
import { getJumpMoves, getSingleJumpLanding } from '../src/game/moves';
import { createInitialPieces } from '../src/game/state';
import type { Piece } from '../src/game/types';
import { hasPlayerWon } from '../src/game/win';

const makePiece = (id: string, player: Piece['player'], positionId: Piece['positionId']): Piece => ({
  id,
  player,
  positionId,
});

describe('board generation', () => {
  it('builds all six adjacent neighbors for the center position', () => {
    const centerId = toPositionId(0, 0);

    expect(BOARD_NEIGHBORS[centerId]).toHaveLength(6);
    expect(new Set(BOARD_NEIGHBORS[centerId]).size).toBe(6);
  });
});

describe('jump rules', () => {
  it('validates a single jump over any adjacent piece into an empty landing', () => {
    const startId = toPositionId(0, 0);
    const blockerId = toPositionId(0, -1);
    const occupied = new Set([blockerId]);

    const landingId = getSingleJumpLanding(startId, 2, occupied);

    expect(landingId).toBe(toPositionId(0, -2));
  });

  it('finds multi-jump destinations and preserves the jump chain path', () => {
    const pieces: Piece[] = [
      makePiece('mover', 'player1', toPositionId(0, 0)),
      makePiece('blocker-1', 'player2', toPositionId(0, -1)),
      makePiece('blocker-2', 'player2', toPositionId(0, -3)),
    ];

    const jumpMoves = getJumpMoves(
      toPositionId(0, 0),
      new Set(pieces.filter((piece) => piece.id !== 'mover').map((piece) => piece.positionId)),
    );

    expect(jumpMoves).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          to: toPositionId(0, -2),
          path: [toPositionId(0, 0), toPositionId(0, -2)],
        }),
        expect.objectContaining({
          to: toPositionId(0, -4),
          path: [toPositionId(0, 0), toPositionId(0, -2), toPositionId(0, -4)],
        }),
      ]),
    );
  });
});

describe('win condition', () => {
  it('declares victory only when all 10 pieces occupy the opposite target triangle', () => {
    const winningPieces: Piece[] = [
      ...PLAYER_TARGET_POSITIONS.player1.map((positionId, index) =>
        makePiece(`player1-${index + 1}`, 'player1', positionId),
      ),
      ...PLAYER_START_POSITIONS.player1.map((positionId, index) =>
        makePiece(`player2-${index + 1}`, 'player2', positionId),
      ),
    ];

    expect(hasPlayerWon('player1', winningPieces)).toBe(true);

    const initialPieces = createInitialPieces();
    expect(hasPlayerWon('player1', initialPieces)).toBe(false);
  });
});
