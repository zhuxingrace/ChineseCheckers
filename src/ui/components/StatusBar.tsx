import { PLAYER_LABELS } from '../../game/constants';
import type { Player } from '../../game/types';

interface StatusBarProps {
  currentPlayer: Player;
  winner: Player | null;
  onRestart: () => void;
}

export const StatusBar = ({
  currentPlayer,
  winner,
  onRestart,
}: StatusBarProps) => (
  <header className="status-bar">
    <div className="status-copy">
      <p className="status-label">{winner ? 'Winner' : 'Current Turn'}</p>
      <strong className="status-player">
        {PLAYER_LABELS[winner ?? currentPlayer]}
      </strong>
    </div>
    <button type="button" className="restart-button" onClick={onRestart}>
      Restart Game
    </button>
  </header>
);
