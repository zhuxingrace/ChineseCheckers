import { useState } from 'react';
import { PLAYER_LABELS } from '../game/constants';
import { BOARD_POSITIONS } from '../game/board';
import { getValidMoves } from '../game/moves';
import {
  createInitialGameState,
  getPieceAtPosition,
  movePiece,
} from '../game/state';
import type { MoveOption, PositionId } from '../game/types';
import { Board } from './components/Board';
import { StatusBar } from './components/StatusBar';
import './styles.css';

const App = () => {
  const [gameState, setGameState] = useState(() => createInitialGameState());
  const [selectedPositionId, setSelectedPositionId] = useState<PositionId | null>(
    null,
  );

  const moveOptions = selectedPositionId
    ? getValidMoves(selectedPositionId, gameState.pieces)
    : [];

  const moveOptionsByDestination = new Map<PositionId, MoveOption>(
    moveOptions.map(
      (moveOption): [PositionId, MoveOption] => [moveOption.to, moveOption],
    ),
  );

  const handleRestart = (): void => {
    setGameState(createInitialGameState());
    setSelectedPositionId(null);
  };

  const handleCellClick = (positionId: PositionId): void => {
    if (gameState.winner) {
      return;
    }

    const piece = getPieceAtPosition(gameState.pieces, positionId);

    if (piece && piece.player === gameState.currentPlayer) {
      setSelectedPositionId((currentSelection) =>
        currentSelection === positionId ? null : positionId,
      );
      return;
    }

    const chosenMove = moveOptionsByDestination.get(positionId);
    if (selectedPositionId && chosenMove) {
      setGameState((currentState) => movePiece(currentState, chosenMove));
      setSelectedPositionId(null);
      return;
    }

    setSelectedPositionId(null);
  };

  const hintText = gameState.winner
    ? `${PLAYER_LABELS[gameState.winner]} wins by filling the opposite triangle.`
    : selectedPositionId
      ? moveOptions.length > 0
        ? 'Highlighted markers show valid steps and jump chains.'
        : 'This piece is blocked. Choose another piece.'
      : 'Select one of your pieces to see every legal move.';

  return (
    <main className="app-shell">
      <section className="game-panel">
        <StatusBar
          currentPlayer={gameState.currentPlayer}
          winner={gameState.winner}
          onRestart={handleRestart}
        />
        <p className="game-hint">{hintText}</p>
        <Board
          positions={BOARD_POSITIONS}
          pieces={gameState.pieces}
          currentPlayer={gameState.currentPlayer}
          selectedPositionId={selectedPositionId}
          moveOptionsByDestination={moveOptionsByDestination}
          onCellClick={handleCellClick}
        />
      </section>
    </main>
  );
};

export default App;
