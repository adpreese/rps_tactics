import type {
  BoardState,
  MatchState,
  Piece,
  PlacementCommand,
  PlacementResolution,
  Side,
  SideValues,
  TickResult,
} from '../../types';
import {
  BOARD_COLUMNS,
  BOARD_LANES,
  DOUBLE_PIECE_THRESHOLD,
  INITIAL_HP,
  JAM_THRESHOLD,
  SIDES,
  VISIBLE_QUEUE_SIZE,
} from './constants';
import { createEmptyLaneWinSummary, resolveCollisions } from './collision';
import { applyJam, consumeJamForSpawn } from './jam';
import { moveUnitsOneStep } from './movement';
import { applyPlacement } from './placement';
import {
  advanceQueue,
  appendPiece,
  createRandomDoublePiece,
  initializeQueue,
  normalizeSeed,
} from './queue';
import { applyScoring } from './scoring';
import { getTickDurationSeconds } from './time';
import { selectHeuristicPlacement } from './aiPolicy';

export interface TickInput {
  placements?: Partial<SideValues<PlacementCommand>>;
}

const DEFAULT_PLACEMENT_LANE = Math.floor(BOARD_LANES / 2);

const getLaneWinCount = (side: Side, playerLaneWins: number, aiLaneWins: number): number => {
  return side === 'Player' ? playerLaneWins : aiLaneWins;
};

const getOpponent = (side: Side): Side => {
  return side === 'Player' ? 'AI' : 'Player';
};

const getDefaultPlacement = (): PlacementCommand => {
  return {
    lane: DEFAULT_PLACEMENT_LANE,
  };
};

const resolvePlacementCommand = (
  side: Side,
  board: BoardState,
  piece: Piece,
  input: TickInput,
): PlacementCommand => {
  if (side === 'Player') {
    return input.placements?.Player ?? getDefaultPlacement();
  }

  if (input.placements?.AI) {
    return input.placements.AI;
  }

  return selectHeuristicPlacement({
    board,
    piece,
    side: 'AI',
  });
};

export const createEmptyBoardState = (): BoardState => {
  return {
    lanes: BOARD_LANES,
    cols: BOARD_COLUMNS,
    units: [],
  };
};

export const createInitialMatchState = (seed: number = 1): MatchState => {
  const normalizedSeed = normalizeSeed(seed);
  const playerQueue = initializeQueue(normalizedSeed, VISIBLE_QUEUE_SIZE);
  const aiQueue = initializeQueue(playerQueue.rngState, VISIBLE_QUEUE_SIZE);

  return {
    board: createEmptyBoardState(),
    queues: {
      Player: playerQueue.queue,
      AI: aiQueue.queue,
    },
    jamStacks: {
      Player: 0,
      AI: 0,
    },
    hp: {
      Player: INITIAL_HP,
      AI: INITIAL_HP,
    },
    elapsedSeconds: 0,
    tick: 0,
    rngState: aiQueue.rngState,
    nextUnitId: 1,
    winner: null,
  };
};

export const runMatchTick = (state: MatchState, input: TickInput = {}): TickResult => {
  if (state.winner) {
    return {
      state,
      tickDurationSeconds: 0,
      placements: [],
      laneWins: createEmptyLaneWinSummary(),
      combatEvents: [],
      rewards: {
        doublePieceEarnedBy: [],
        jamAppliedTo: [],
      },
      scoring: {
        Player: 0,
        AI: 0,
      },
    };
  }

  const tickDurationSeconds = getTickDurationSeconds(state.elapsedSeconds);

  let board = state.board;
  let queues = state.queues;
  let jamStacks = state.jamStacks;
  let rngState = state.rngState;
  let nextUnitId = state.nextUnitId;
  const spawnedUnitIds = new Set<string>();

  const placements: PlacementResolution[] = [];

  for (const side of SIDES) {
    const currentQueue = queues[side];
    const currentPiece = currentQueue[0];

    if (!currentPiece) {
      continue;
    }

    const jamResult = consumeJamForSpawn(jamStacks, side);
    jamStacks = jamResult.jamStacks;

    if (jamResult.wasBlocked) {
      const advancedQueue = advanceQueue(currentQueue, rngState);
      queues = {
        ...queues,
        [side]: advancedQueue.queue,
      };
      rngState = advancedQueue.rngState;

      placements.push({
        side,
        piece: currentPiece,
        blockedByJam: true,
        success: false,
        shifted: false,
        unitsPlaced: [],
      });

      continue;
    }

    const placementCommand = resolvePlacementCommand(side, board, currentPiece, input);
    const placementResult = applyPlacement(board, side, currentPiece, placementCommand, nextUnitId);

    if (placementResult.success) {
      board = placementResult.board;
      nextUnitId = placementResult.nextUnitId;
      for (const unit of placementResult.createdUnits) {
        spawnedUnitIds.add(unit.id);
      }

      const advancedQueue = advanceQueue(currentQueue, rngState);
      queues = {
        ...queues,
        [side]: advancedQueue.queue,
      };
      rngState = advancedQueue.rngState;
    }

    placements.push({
      side,
      piece: currentPiece,
      blockedByJam: false,
      success: placementResult.success,
      shifted: placementResult.shifted,
      unitsPlaced: placementResult.createdUnits,
    });
  }

  const previousUnits = board.units;
  const movedUnits = moveUnitsOneStep(previousUnits, spawnedUnitIds);
  const collisionResult = resolveCollisions(movedUnits, previousUnits);

  board = {
    ...board,
    units: collisionResult.units,
  };

  const rewards = {
    doublePieceEarnedBy: [] as Side[],
    jamAppliedTo: [] as Side[],
  };

  for (const side of SIDES) {
    const laneWinCount = getLaneWinCount(
      side,
      collisionResult.laneWins.playerLaneWins,
      collisionResult.laneWins.aiLaneWins,
    );

    if (laneWinCount >= DOUBLE_PIECE_THRESHOLD) {
      const doublePieceResult = createRandomDoublePiece(rngState);
      rngState = doublePieceResult.rngState;

      queues = {
        ...queues,
        [side]: appendPiece(queues[side], doublePieceResult.value),
      };
      rewards.doublePieceEarnedBy.push(side);
    }

    if (laneWinCount >= JAM_THRESHOLD) {
      const jammedSide = getOpponent(side);
      jamStacks = applyJam(jamStacks, jammedSide, 1);
      rewards.jamAppliedTo.push(jammedSide);
    }
  }

  const scoringResult = applyScoring(board.units, state.hp);

  board = {
    ...board,
    units: scoringResult.units,
  };

  const nextState: MatchState = {
    ...state,
    board,
    queues,
    jamStacks,
    hp: scoringResult.hp,
    elapsedSeconds: state.elapsedSeconds + tickDurationSeconds,
    tick: state.tick + 1,
    rngState,
    nextUnitId,
    winner: scoringResult.winner,
  };

  return {
    state: nextState,
    tickDurationSeconds,
    placements,
    laneWins: collisionResult.laneWins,
    combatEvents: collisionResult.combats,
    rewards,
    scoring: scoringResult.scoredBy,
  };
};
