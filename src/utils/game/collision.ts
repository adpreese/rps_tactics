import type { CombatEventSummary, LaneWinSummary, Side, Unit } from '../../types';
import { resolveRpsMatchup } from './rps';

export interface CollisionResult {
  units: Unit[];
  laneWins: LaneWinSummary;
  combats: CombatEventSummary[];
}

export const createEmptyLaneWinSummary = (): LaneWinSummary => {
  return {
    playerLaneWins: 0,
    aiLaneWins: 0,
    playerWinningLanes: [],
    aiWinningLanes: [],
  };
};

const groupUnitsByCell = (units: Unit[]): Map<string, Unit[]> => {
  const grouped = new Map<string, Unit[]>();

  for (const unit of units) {
    const key = `${unit.lane}:${unit.col}`;
    const existing = grouped.get(key);

    if (existing) {
      existing.push(unit);
    } else {
      grouped.set(key, [unit]);
    }
  }

  return grouped;
};

interface CombatPair {
  playerUnit: Unit;
  aiUnit: Unit;
  lane: number;
  col: number;
}

const toCellKey = (lane: number, col: number): string => {
  return `${lane}:${col}`;
};

const getSameCellCombatPairs = (units: Unit[]): CombatPair[] => {
  const groupedByCell = groupUnitsByCell(units);
  const pairs: CombatPair[] = [];

  for (const [key, cellUnits] of groupedByCell.entries()) {
    const playerUnit = cellUnits.find((unit) => unit.side === 'Player');
    const aiUnit = cellUnits.find((unit) => unit.side === 'AI');

    if (!playerUnit || !aiUnit) {
      continue;
    }

    const [laneText, colText] = key.split(':');
    const lane = Number.parseInt(laneText, 10);
    const col = Number.parseInt(colText, 10);
    pairs.push({
      playerUnit,
      aiUnit,
      lane,
      col,
    });
  }

  return pairs;
};

const getPassThroughCombatPairs = (units: Unit[], previousUnits: Unit[]): CombatPair[] => {
  const previousById = new Map(previousUnits.map((unit) => [unit.id, unit]));
  const currentById = new Map(units.map((unit) => [unit.id, unit]));
  const previousAiByCell = new Map<string, Unit>();
  const pairs: CombatPair[] = [];

  for (const unit of previousUnits) {
    if (unit.side === 'AI') {
      previousAiByCell.set(toCellKey(unit.lane, unit.col), unit);
    }
  }

  for (const playerUnit of units) {
    if (playerUnit.side !== 'Player') {
      continue;
    }

    const previousPlayer = previousById.get(playerUnit.id);
    if (!previousPlayer) {
      continue;
    }

    if (previousPlayer.lane !== playerUnit.lane) {
      continue;
    }

    if (playerUnit.col - previousPlayer.col !== 1) {
      continue;
    }

    const aiPrevious = previousAiByCell.get(toCellKey(playerUnit.lane, playerUnit.col));
    if (!aiPrevious) {
      continue;
    }

    const aiUnit = currentById.get(aiPrevious.id);
    if (!aiUnit || aiUnit.side !== 'AI') {
      continue;
    }

    if (aiPrevious.lane !== playerUnit.lane || aiUnit.lane !== playerUnit.lane) {
      continue;
    }

    if (aiPrevious.col - previousPlayer.col !== 1) {
      continue;
    }

    if (aiUnit.col - aiPrevious.col !== -1) {
      continue;
    }

    if (aiUnit.col !== previousPlayer.col) {
      continue;
    }

    pairs.push({
      playerUnit,
      aiUnit,
      lane: playerUnit.lane,
      col: playerUnit.col,
    });
  }

  return pairs;
};

const summarizeLaneWinners = (laneWinnerMap: Map<number, Set<Side>>): LaneWinSummary => {
  const summary = createEmptyLaneWinSummary();

  for (const [lane, winners] of laneWinnerMap.entries()) {
    const playerWon = winners.has('Player');
    const aiWon = winners.has('AI');

    if (playerWon && !aiWon) {
      summary.playerWinningLanes.push(lane);
      continue;
    }

    if (aiWon && !playerWon) {
      summary.aiWinningLanes.push(lane);
    }
  }

  summary.playerWinningLanes.sort((left, right) => left - right);
  summary.aiWinningLanes.sort((left, right) => left - right);
  summary.playerLaneWins = summary.playerWinningLanes.length;
  summary.aiLaneWins = summary.aiWinningLanes.length;

  return summary;
};

export const resolveCollisions = (units: Unit[], previousUnits: Unit[] = units): CollisionResult => {
  const sameCellPairs = getSameCellCombatPairs(units);
  const passThroughPairs = getPassThroughCombatPairs(units, previousUnits);
  const processedUnitIds = new Set<string>();
  const defeatedUnitIds = new Set<string>();
  const combats: CombatEventSummary[] = [];
  const laneWinnerMap = new Map<number, Set<Side>>();

  const processCombatPair = (pair: CombatPair): void => {
    if (processedUnitIds.has(pair.playerUnit.id) || processedUnitIds.has(pair.aiUnit.id)) {
      return;
    }

    processedUnitIds.add(pair.playerUnit.id);
    processedUnitIds.add(pair.aiUnit.id);
    const outcome = resolveRpsMatchup(pair.playerUnit.type, pair.aiUnit.type);

    if (outcome === 'Tie') {
      defeatedUnitIds.add(pair.playerUnit.id);
      defeatedUnitIds.add(pair.aiUnit.id);
      combats.push({ lane: pair.lane, col: pair.col, winner: null });
      return;
    }

    const winner = outcome === 'A' ? pair.playerUnit : pair.aiUnit;
    const loser = winner.id === pair.playerUnit.id ? pair.aiUnit : pair.playerUnit;
    defeatedUnitIds.add(loser.id);
    combats.push({ lane: pair.lane, col: pair.col, winner: winner.side });

    const existingWinners = laneWinnerMap.get(pair.lane);
    if (existingWinners) {
      existingWinners.add(winner.side);
    } else {
      laneWinnerMap.set(pair.lane, new Set([winner.side]));
    }
  };

  for (const pair of sameCellPairs) {
    processCombatPair(pair);
  }

  for (const pair of passThroughPairs) {
    processCombatPair(pair);
  }

  const survivors = units.filter((unit) => !defeatedUnitIds.has(unit.id));

  return {
    units: survivors,
    laneWins: summarizeLaneWinners(laneWinnerMap),
    combats,
  };
};
