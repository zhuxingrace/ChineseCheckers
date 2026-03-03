import { HEX_DIRECTIONS } from './constants';
import { BOARD_NEIGHBORS, translatePositionId } from './board';
import type { MoveOption, Piece, PositionId } from './types';

const toOccupiedSet = (pieces: Piece[]): Set<PositionId> =>
  new Set(pieces.map((piece) => piece.positionId));

export const getAdjacentPositionIds = (positionId: PositionId): PositionId[] =>
  BOARD_NEIGHBORS[positionId] ?? [];

export const getAdjacentMoves = (
  positionId: PositionId,
  occupied: Set<PositionId>,
): MoveOption[] =>
  getAdjacentPositionIds(positionId)
    .filter((neighborId) => !occupied.has(neighborId))
    .map((neighborId) => ({
      from: positionId,
      to: neighborId,
      kind: 'step' as const,
      path: [positionId, neighborId],
    }));

export const getSingleJumpLanding = (
  positionId: PositionId,
  directionIndex: number,
  occupied: Set<PositionId>,
): PositionId | null => {
  const direction = HEX_DIRECTIONS[directionIndex];
  if (!direction) {
    return null;
  }

  const jumpedId = translatePositionId(positionId, direction, 1);
  const landingId = translatePositionId(positionId, direction, 2);

  if (!jumpedId || !landingId) {
    return null;
  }

  if (!occupied.has(jumpedId) || occupied.has(landingId)) {
    return null;
  }

  return landingId;
};

export const getJumpMoves = (
  positionId: PositionId,
  occupiedByOtherPieces: Set<PositionId>,
): MoveOption[] => {
  const discovered = new Map<PositionId, MoveOption>();
  const visitedLandings = new Set<PositionId>([positionId]);

  const search = (currentId: PositionId, path: PositionId[]): void => {
    HEX_DIRECTIONS.forEach((_, directionIndex) => {
      const landingId = getSingleJumpLanding(
        currentId,
        directionIndex,
        occupiedByOtherPieces,
      );

      if (!landingId || visitedLandings.has(landingId)) {
        return;
      }

      const nextPath = [...path, landingId];
      visitedLandings.add(landingId);

      discovered.set(landingId, {
        from: positionId,
        to: landingId,
        kind: 'jump',
        path: nextPath,
      });

      search(landingId, nextPath);
      visitedLandings.delete(landingId);
    });
  };

  search(positionId, [positionId]);
  return [...discovered.values()];
};

export const getValidMoves = (
  positionId: PositionId,
  pieces: Piece[],
): MoveOption[] => {
  const occupied = toOccupiedSet(pieces);
  occupied.delete(positionId);

  return [
    ...getAdjacentMoves(positionId, occupied),
    ...getJumpMoves(positionId, occupied),
  ];
};
