import type { CSSProperties } from 'react';
import { useLayoutEffect, useRef, useState } from 'react';
import { PLAYER_START_POSITIONS, PLAYER_TARGET_POSITIONS } from '../../game/board';
import type {
  MoveOption,
  Piece,
  Player,
  Position,
  PositionId,
} from '../../game/types';
import { Cell } from './Cell';

const GRID_SIZE = 32;
const CELL_DIAMETER = 32;
const BOARD_PADDING = 32;

type Zone = 'player1' | 'player2' | 'neutral';

interface BoardProps {
  positions: Position[];
  pieces: Piece[];
  currentPlayer: Player;
  selectedPositionId: PositionId | null;
  moveOptionsByDestination: Map<PositionId, MoveOption>;
  onCellClick: (positionId: PositionId) => void;
}

interface LayoutPoint {
  left: number;
  top: number;
  position: Position;
}

const PLAYER_1_ZONE = new Set([
  ...PLAYER_START_POSITIONS.player1,
  ...PLAYER_TARGET_POSITIONS.player2,
]);

const PLAYER_2_ZONE = new Set([
  ...PLAYER_START_POSITIONS.player2,
  ...PLAYER_TARGET_POSITIONS.player1,
]);

const toPixelPoint = (position: Position): LayoutPoint => {
  const left = Math.sqrt(3) * GRID_SIZE * (position.q + position.r / 2);
  const top = 1.5 * GRID_SIZE * position.r;
  return { left, top, position };
};

const getZone = (positionId: PositionId): Zone => {
  if (PLAYER_1_ZONE.has(positionId)) {
    return 'player1';
  }

  if (PLAYER_2_ZONE.has(positionId)) {
    return 'player2';
  }

  return 'neutral';
};

export const Board = ({
  positions,
  pieces,
  currentPlayer,
  selectedPositionId,
  moveOptionsByDestination,
  onCellClick,
}: BoardProps) => {
  const layout = positions.map(toPixelPoint);
  const minLeft = Math.min(...layout.map((point) => point.left));
  const maxLeft = Math.max(...layout.map((point) => point.left));
  const minTop = Math.min(...layout.map((point) => point.top));
  const maxTop = Math.max(...layout.map((point) => point.top));

  const width = maxLeft - minLeft + CELL_DIAMETER + BOARD_PADDING * 2;
  const height = maxTop - minTop + CELL_DIAMETER + BOARD_PADDING * 2;
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);

  const piecesByPosition = new Map<PositionId, Piece>(
    pieces.map((piece): [PositionId, Piece] => [piece.positionId, piece]),
  );

  useLayoutEffect(() => {
    const stage = stageRef.current;

    if (!stage) {
      return undefined;
    }

    const updateScale = (): void => {
      const bounds = stage.getBoundingClientRect();
      const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
      const availableWidth = bounds.width;
      const availableHeight = viewportHeight - bounds.top - 16;

      if (availableWidth <= 0 || availableHeight <= 0) {
        setScale(1);
        return;
      }

      const nextScale = Math.min(
        availableWidth / width,
        availableHeight / height,
        1,
      );

      setScale((currentScale) =>
        Math.abs(currentScale - nextScale) > 0.01 ? nextScale : currentScale,
      );
    };

    updateScale();

    const resizeObserver = new ResizeObserver(updateScale);
    resizeObserver.observe(stage);
    window.addEventListener('resize', updateScale);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, [height, width]);

  const frameStyle: CSSProperties = {
    width: width * scale,
    height: height * scale,
  };

  const scaleStyle: CSSProperties = {
    width,
    height,
    transform: `translate(-50%, -50%) scale(${scale})`,
  };

  return (
    <div className="board-stage" ref={stageRef}>
      <div className="board-frame" style={frameStyle}>
        <div className="board-scale" style={scaleStyle}>
          <div
            className={`board-shell ${
              currentPlayer === 'player2' ? 'board-shell--rotated' : ''
            }`}
            style={{ width, height }}
          >
            {layout.map(({ left, top, position }) => (
              <Cell
                key={position.id}
                zone={getZone(position.id)}
                piece={piecesByPosition.get(position.id)}
                isSelected={selectedPositionId === position.id}
                moveOption={moveOptionsByDestination.get(position.id)}
                onClick={() => onCellClick(position.id)}
                style={{
                  left: left - minLeft + BOARD_PADDING,
                  top: top - minTop + BOARD_PADDING,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
