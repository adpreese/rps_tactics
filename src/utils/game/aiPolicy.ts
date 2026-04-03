import type { BoardState, MatchState, Piece, PlacementCommand, Side, Unit } from '../../types';
import { BOARD_LANES } from './constants';
import { applyPlacement, getHomeColumnsByPriority } from './placement';
import { doesTypeBeat, resolveRpsMatchup } from './rps';

interface AiCandidate {
  command: PlacementCommand;
  score: CandidateScore;
}

interface CandidateScore {
  blockedImmediateThreats: number;
  immediateThreatWins: number;
  favorableCounters: number;
  synchronizedCounterLanes: number;
  doubleOrientationFit: number;
  frontPressure: number;
  spreadPressure: number;
}

const DEFAULT_CENTER_LANE = Math.floor(BOARD_LANES / 2);
const IMMEDIATE_THREAT_DISTANCE = 1;
const CONTESTABLE_DISTANCE = 3;

const getOpponent = (side: Side): Side => {
  return side === 'Player' ? 'AI' : 'Player';
};

const getDirection = (side: Side): number => {
  return side === 'Player' ? 1 : -1;
};

const getDistanceToScoringZone = (unit: Unit, defender: Side): number => {
  if (defender === 'AI') {
    return Math.max(0, 7 - unit.col);
  }

  return Math.max(0, unit.col - 1);
};

const projectMovedColumn = (unit: Unit): number => {
  return unit.col + getDirection(unit.side);
};

const getContestedLaneCounts = (enemyUnits: Unit[], side: Side): Map<number, number> => {
  const counts = new Map<number, number>();

  for (const enemy of enemyUnits) {
    const distance = getDistanceToScoringZone(enemy, side);
    if (distance > CONTESTABLE_DISTANCE) {
      continue;
    }

    const current = counts.get(enemy.lane) ?? 0;
    counts.set(enemy.lane, current + 1);
  }

  return counts;
};

const getFriendlyLaneCounts = (board: BoardState, side: Side): Map<number, number> => {
  const counts = new Map<number, number>();

  for (const unit of board.units) {
    if (unit.side !== side) {
      continue;
    }

    const current = counts.get(unit.lane) ?? 0;
    counts.set(unit.lane, current + 1);
  }

  return counts;
};

const buildSingleCommands = (side: Side): PlacementCommand[] => {
  const [frontColumn, backColumn] = getHomeColumnsByPriority(side);
  const commands: PlacementCommand[] = [];

  for (let lane = 0; lane < BOARD_LANES; lane += 1) {
    commands.push({ lane, col: backColumn });
    commands.push({ lane, col: frontColumn });
  }

  return commands;
};

const buildDoubleCommands = (side: Side): PlacementCommand[] => {
  const [frontColumn, backColumn] = getHomeColumnsByPriority(side);
  const commands: PlacementCommand[] = [];

  for (let laneStart = 0; laneStart < BOARD_LANES - 1; laneStart += 1) {
    commands.push({
      lane: laneStart,
      orientation: 'Horizontal',
      col: backColumn,
    });
    commands.push({
      lane: laneStart,
      orientation: 'Horizontal',
      col: frontColumn,
    });
  }

  for (let lane = 0; lane < BOARD_LANES; lane += 1) {
    commands.push({
      lane,
      orientation: 'Vertical',
    });
  }

  return commands;
};

const buildCandidateCommands = (side: Side, piece: Piece): PlacementCommand[] => {
  if (piece.kind === 'Single') {
    return buildSingleCommands(side);
  }

  return buildDoubleCommands(side);
};

const compareScore = (left: CandidateScore, right: CandidateScore): number => {
  const keys: Array<keyof CandidateScore> = [
    'blockedImmediateThreats',
    'immediateThreatWins',
    'favorableCounters',
    'synchronizedCounterLanes',
    'doubleOrientationFit',
    'frontPressure',
    'spreadPressure',
  ];

  for (const key of keys) {
    if (left[key] !== right[key]) {
      return left[key] - right[key];
    }
  }

  return 0;
};

const compareTieBreakers = (
  left: PlacementCommand,
  right: PlacementCommand,
  side: Side,
): number => {
  const center = DEFAULT_CENTER_LANE;
  const leftDistance = Math.abs(left.lane - center);
  const rightDistance = Math.abs(right.lane - center);

  if (leftDistance !== rightDistance) {
    return rightDistance - leftDistance;
  }

  if (left.lane !== right.lane) {
    return right.lane - left.lane;
  }

  const [frontColumn, backColumn] = getHomeColumnsByPriority(side);
  const leftCol = left.col ?? frontColumn;
  const rightCol = right.col ?? frontColumn;
  const leftFrontRank = leftCol === frontColumn ? 1 : leftCol === backColumn ? 0 : -1;
  const rightFrontRank = rightCol === frontColumn ? 1 : rightCol === backColumn ? 0 : -1;

  if (leftFrontRank !== rightFrontRank) {
    return leftFrontRank - rightFrontRank;
  }

  const leftOrientation = left.orientation ?? 'Single';
  const rightOrientation = right.orientation ?? 'Single';
  return rightOrientation.localeCompare(leftOrientation);
};

const evaluateCandidate = (
  board: BoardState,
  side: Side,
  piece: Piece,
  command: PlacementCommand,
): CandidateScore | null => {
  const placement = applyPlacement(board, side, piece, command, 1);
  if (!placement.success || placement.createdUnits.length === 0) {
    return null;
  }

  const opponent = getOpponent(side);
  const enemyUnits = board.units.filter((unit) => unit.side === opponent);
  const immediateThreats = enemyUnits.filter((unit) => {
    return getDistanceToScoringZone(unit, side) <= IMMEDIATE_THREAT_DISTANCE;
  });
  const immediateThreatLanes = new Set(immediateThreats.map((unit) => unit.lane));
  const contestedLaneCounts = getContestedLaneCounts(enemyUnits, side);
  const friendlyLaneCounts = getFriendlyLaneCounts(board, side);

  let blockedImmediateThreats = 0;
  let immediateThreatWins = 0;

  for (const threat of immediateThreats) {
    const threatNextCol = projectMovedColumn(threat);

    let blocked = false;
    let won = false;

    for (const created of placement.createdUnits) {
      if (created.lane !== threat.lane) {
        continue;
      }

      const createdNextCol = projectMovedColumn(created);
      if (createdNextCol !== threatNextCol) {
        continue;
      }

      const outcome = resolveRpsMatchup(created.type, threat.type);
      if (outcome === 'A') {
        blocked = true;
        won = true;
      } else if (outcome === 'Tie') {
        blocked = true;
      }
    }

    if (blocked) {
      blockedImmediateThreats += 1;
    }

    if (won) {
      immediateThreatWins += 1;
    }
  }

  let favorableCounters = 0;
  const synchronizedCounterLaneSet = new Set<number>();
  for (const created of placement.createdUnits) {
    const nearestEnemyInLane = enemyUnits
      .filter((enemy) => enemy.lane === created.lane)
      .sort((left, right) => {
        return getDistanceToScoringZone(left, side) - getDistanceToScoringZone(right, side);
      })[0];

    if (!nearestEnemyInLane) {
      continue;
    }

    if (doesTypeBeat(created.type, nearestEnemyInLane.type)) {
      favorableCounters += 1;
      synchronizedCounterLaneSet.add(created.lane);
    }
  }

  let doubleOrientationFit = 0;
  if (piece.kind === 'Double') {
    if (command.orientation === 'Horizontal') {
      const uniqueLanes = [...new Set(placement.createdUnits.map((unit) => unit.lane))].sort(
        (left, right) => left - right,
      );
      if (
        uniqueLanes.length === 2 &&
        uniqueLanes[1] - uniqueLanes[0] === 1 &&
        uniqueLanes.every((lane) => (contestedLaneCounts.get(lane) ?? 0) > 0)
      ) {
        doubleOrientationFit = 1;
      }
    }

    if (command.orientation === 'Vertical') {
      const targetLane = placement.createdUnits[0]?.lane;
      if (targetLane !== undefined && immediateThreatLanes.has(targetLane)) {
        doubleOrientationFit = 1;
      }
    }
  }

  const [frontColumn] = getHomeColumnsByPriority(side);
  const frontPressure = placement.createdUnits.reduce((total, created) => {
    return created.col === frontColumn ? total + 1 : total;
  }, 0);

  const centerLane = DEFAULT_CENTER_LANE;
  const spreadPressure = placement.createdUnits.reduce((total, created) => {
    const centerBias = BOARD_LANES - Math.abs(created.lane - centerLane);
    const laneCrowdingPenalty = friendlyLaneCounts.get(created.lane) ?? 0;
    return total + centerBias - laneCrowdingPenalty;
  }, 0);

  return {
    blockedImmediateThreats,
    immediateThreatWins,
    favorableCounters,
    synchronizedCounterLanes: synchronizedCounterLaneSet.size,
    doubleOrientationFit,
    frontPressure,
    spreadPressure,
  };
};

export interface AiPlacementInput {
  board: BoardState;
  piece: Piece;
  side?: Side;
}

export const selectHeuristicPlacement = ({
  board,
  piece,
  side = 'AI',
}: AiPlacementInput): PlacementCommand => {
  const commands = buildCandidateCommands(side, piece);
  const fallback: PlacementCommand = { lane: DEFAULT_CENTER_LANE };

  let best: AiCandidate | null = null;

  for (const command of commands) {
    const score = evaluateCandidate(board, side, piece, command);
    if (!score) {
      continue;
    }

    if (!best) {
      best = {
        command,
        score,
      };
      continue;
    }

    const scoreDelta = compareScore(score, best.score);
    if (scoreDelta > 0) {
      best = {
        command,
        score,
      };
      continue;
    }

    if (scoreDelta === 0) {
      const tieBreaker = compareTieBreakers(command, best.command, side);
      if (tieBreaker > 0) {
        best = {
          command,
          score,
        };
      }
    }
  }

  return best?.command ?? fallback;
};

export const selectAiPlacement = (state: MatchState): PlacementCommand => {
  const aiPiece = state.queues.AI[0];

  if (!aiPiece) {
    return { lane: DEFAULT_CENTER_LANE };
  }

  return selectHeuristicPlacement({
    board: state.board,
    piece: aiPiece,
    side: 'AI',
  });
};
