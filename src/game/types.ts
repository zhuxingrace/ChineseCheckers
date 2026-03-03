export type Player = 'player1' | 'player2';

export interface AxialCoord {
  q: number;
  r: number;
}

export type PositionId = `${number},${number}`;

export interface Position extends AxialCoord {
  id: PositionId;
}

export interface Piece {
  id: string;
  player: Player;
  positionId: PositionId;
}

export interface MoveOption {
  from: PositionId;
  to: PositionId;
  kind: 'step' | 'jump';
  path: PositionId[];
}

export interface GameState {
  currentPlayer: Player;
  pieces: Piece[];
  winner: Player | null;
}
