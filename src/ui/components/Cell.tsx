import type { CSSProperties } from 'react';
import type { MoveOption, Piece } from '../../game/types';

type Zone = 'player1' | 'player2' | 'neutral';

interface CellProps {
  zone: Zone;
  piece?: Piece;
  isSelected: boolean;
  moveOption?: MoveOption;
  onClick: () => void;
  style: CSSProperties;
}

export const Cell = ({
  zone,
  piece,
  isSelected,
  moveOption,
  onClick,
  style,
}: CellProps) => {
  const classes = ['board-cell', `board-cell--${zone}`];

  if (isSelected) {
    classes.push('board-cell--selected');
  }

  if (moveOption?.kind === 'step') {
    classes.push('board-cell--step');
  }

  if (moveOption?.kind === 'jump') {
    classes.push('board-cell--jump');
  }

  return (
    <button
      type="button"
      className={classes.join(' ')}
      style={style}
      onClick={onClick}
      aria-label={piece ? `${piece.player} piece` : 'Empty position'}
    >
      {piece ? <span className={`piece piece--${piece.player}`} /> : null}
      {moveOption?.kind === 'jump' ? (
        <span className="jump-count">{moveOption.path.length - 1}</span>
      ) : null}
    </button>
  );
};
