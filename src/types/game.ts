export type Side = 'Player' | 'AI';
export type UnitType = 'Rock' | 'Paper' | 'Scissors';
export type Orientation = 'Horizontal' | 'Vertical';
export type MatchWinner = Side | 'Draw' | null;

export interface SinglePiece {
  kind: 'Single';
  unit: UnitType;
}

export interface DoublePiece {
  kind: 'Double';
  a: UnitType;
  b: UnitType;
}

export type Piece = SinglePiece | DoublePiece;

export interface Unit {
  id: string;
  side: Side;
  type: UnitType;
  lane: number;
  col: number;
}

export interface BoardState {
  lanes: number;
  cols: number;
  units: Unit[];
}

export interface SideValues<T> {
  Player: T;
  AI: T;
}

export interface LaneWinSummary {
  playerLaneWins: number;
  aiLaneWins: number;
  playerWinningLanes: number[];
  aiWinningLanes: number[];
}

export interface CombatEventSummary {
  lane: number;
  col: number;
  winner: Side | null;
}

export interface PlacementCommand {
  lane: number;
  col?: number;
  orientation?: Orientation;
}

export interface PlacementResolution {
  side: Side;
  piece: Piece;
  blockedByJam: boolean;
  success: boolean;
  shifted: boolean;
  unitsPlaced: Unit[];
}

export interface RewardSummary {
  doublePieceEarnedBy: Side[];
  jamAppliedTo: Side[];
}

export interface MatchState {
  board: BoardState;
  queues: SideValues<Piece[]>;
  jamStacks: SideValues<number>;
  hp: SideValues<number>;
  elapsedSeconds: number;
  tick: number;
  rngState: number;
  nextUnitId: number;
  winner: MatchWinner;
}

export interface TickResult {
  state: MatchState;
  tickDurationSeconds: number;
  placements: PlacementResolution[];
  laneWins: LaneWinSummary;
  combatEvents: CombatEventSummary[];
  rewards: RewardSummary;
  scoring: SideValues<number>;
}
