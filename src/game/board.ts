import { BOARD_RADIUS, HEX_DIRECTIONS, TRIANGLE_DEPTH } from './constants';
import type { AxialCoord, Player, Position, PositionId } from './types';

type CubeAxis = 'x' | 'y' | 'z';
type TriangleName =
  | 'positiveX'
  | 'negativeX'
  | 'positiveY'
  | 'negativeY'
  | 'positiveZ'
  | 'negativeZ';

interface CubeCoord {
  x: number;
  y: number;
  z: number;
}

interface GeneratedBoard {
  positions: Position[];
  triangles: Record<TriangleName, PositionId[]>;
}

const EXPECTED_BOARD_SIZE = 121;

export const toPositionId = (q: number, r: number): PositionId =>
  `${q},${r}` as PositionId;

export const fromPositionId = (positionId: PositionId): AxialCoord => {
  const [q, r] = positionId.split(',').map(Number);
  return { q, r };
};

const toPosition = ({ q, r }: AxialCoord): Position => ({
  id: toPositionId(q, r),
  q,
  r,
});

const sortPositions = (positions: Position[]): Position[] =>
  [...positions].sort((left, right) => {
    if (left.r !== right.r) {
      return left.r - right.r;
    }

    return left.q - right.q;
  });

const addPosition = (
  map: Map<PositionId, Position>,
  bucket?: PositionId[],
  coord?: AxialCoord,
): void => {
  if (!coord) {
    return;
  }

  const position = toPosition(coord);
  if (!map.has(position.id)) {
    map.set(position.id, position);
  }

  if (bucket && !bucket.includes(position.id)) {
    bucket.push(position.id);
  }
};

const buildTriangle = (
  positions: Map<PositionId, Position>,
  axis: CubeAxis,
  sign: 1 | -1,
): PositionId[] => {
  const triangle: PositionId[] = [];
  const minOther = sign === 1 ? -BOARD_RADIUS : 1;
  const maxOther = sign === 1 ? -1 : BOARD_RADIUS;

  for (
    let magnitude = BOARD_RADIUS + 1;
    magnitude <= BOARD_RADIUS + TRIANGLE_DEPTH;
    magnitude += 1
  ) {
    const axisValue = sign * magnitude;

    for (let otherA = minOther; otherA <= maxOther; otherA += 1) {
      let cube: CubeCoord;

      if (axis === 'x') {
        const x = axisValue;
        const y = otherA;
        const z = -x - y;
        cube = { x, y, z };
      } else if (axis === 'y') {
        const y = axisValue;
        const x = otherA;
        const z = -x - y;
        cube = { x, y, z };
      } else {
        const z = axisValue;
        const x = otherA;
        const y = -x - z;
        cube = { x, y, z };
      }

      const others =
        axis === 'x'
          ? [cube.y, cube.z]
          : axis === 'y'
            ? [cube.x, cube.z]
            : [cube.x, cube.y];

      if (others.every((value) => value >= minOther && value <= maxOther)) {
        addPosition(positions, triangle, { q: cube.x, r: cube.y });
      }
    }
  }

  return sortPositions(triangle.map((id) => positions.get(id)!)).map(
    (position) => position.id,
  );
};

const generateBoard = (): GeneratedBoard => {
  const positions = new Map<PositionId, Position>();

  for (let q = -BOARD_RADIUS; q <= BOARD_RADIUS; q += 1) {
    for (let r = -BOARD_RADIUS; r <= BOARD_RADIUS; r += 1) {
      const s = -q - r;
      const maxDistance = Math.max(Math.abs(q), Math.abs(r), Math.abs(s));
      if (maxDistance <= BOARD_RADIUS) {
        addPosition(positions, undefined, { q, r });
      }
    }
  }

  const triangles: Record<TriangleName, PositionId[]> = {
    positiveX: buildTriangle(positions, 'x', 1),
    negativeX: buildTriangle(positions, 'x', -1),
    positiveY: buildTriangle(positions, 'y', 1),
    negativeY: buildTriangle(positions, 'y', -1),
    positiveZ: buildTriangle(positions, 'z', 1),
    negativeZ: buildTriangle(positions, 'z', -1),
  };

  const orderedPositions = sortPositions([...positions.values()]);

  if (orderedPositions.length !== EXPECTED_BOARD_SIZE) {
    throw new Error(
      `Expected ${EXPECTED_BOARD_SIZE} board positions, received ${orderedPositions.length}.`,
    );
  }

  return {
    positions: orderedPositions,
    triangles,
  };
};

const generatedBoard = generateBoard();

export const BOARD_POSITIONS = generatedBoard.positions;

export const BOARD_MAP: ReadonlyMap<PositionId, Position> = new Map(
  BOARD_POSITIONS.map(
    (position): [PositionId, Position] => [position.id, position],
  ),
);

export const TRIANGLE_POSITIONS = generatedBoard.triangles;

export const PLAYER_START_POSITIONS: Record<Player, PositionId[]> = {
  player1: TRIANGLE_POSITIONS.positiveY,
  player2: TRIANGLE_POSITIONS.negativeY,
};

export const PLAYER_TARGET_POSITIONS: Record<Player, PositionId[]> = {
  player1: TRIANGLE_POSITIONS.negativeY,
  player2: TRIANGLE_POSITIONS.positiveY,
};

export const translate = (
  origin: AxialCoord,
  direction: AxialCoord,
  distance = 1,
): AxialCoord => ({
  q: origin.q + direction.q * distance,
  r: origin.r + direction.r * distance,
});

export const translatePositionId = (
  positionId: PositionId,
  direction: AxialCoord,
  distance = 1,
): PositionId | null => {
  const translated = translate(fromPositionId(positionId), direction, distance);
  const translatedId = toPositionId(translated.q, translated.r);
  return BOARD_MAP.has(translatedId) ? translatedId : null;
};

export const BOARD_NEIGHBORS: Record<PositionId, PositionId[]> =
  Object.fromEntries(
    BOARD_POSITIONS.map((position) => {
      const neighbors = HEX_DIRECTIONS.flatMap((direction) => {
        const nextId = translatePositionId(position.id, direction);
        return nextId ? [nextId] : [];
      });

      return [position.id, neighbors] as const;
    }),
  ) as Record<PositionId, PositionId[]>;
