import { describe, expect, it } from 'vitest';
import type { MatchState, Piece, Unit } from '../../types';
import { BOARD_COLUMNS, BOARD_LANES } from './constants';
import { runMatchTick } from './engine';

const single = (unit: 'Rock' | 'Paper' | 'Scissors'): Piece => ({
  kind: 'Single',
  unit,
});

const unit = (
  id: string,
  side: 'Player' | 'AI',
  type: 'Rock' | 'Paper' | 'Scissors',
  lane: number,
  col: number,
): Unit => ({
  id,
  side,
  type,
  lane,
  col,
});

const buildState = (overrides: Partial<MatchState>): MatchState => {
  const base: MatchState = {
    board: {
      lanes: BOARD_LANES,
      cols: BOARD_COLUMNS,
      units: [],
    },
    queues: {
      Player: [single('Rock'), single('Paper'), single('Scissors')],
      AI: [single('Rock'), single('Paper'), single('Scissors')],
    },
    jamStacks: {
      Player: 0,
      AI: 0,
    },
    hp: {
      Player: 5,
      AI: 5,
    },
    elapsedSeconds: 0,
    tick: 0,
    rngState: 7,
    nextUnitId: 100,
    winner: null,
  };

  return {
    ...base,
    ...overrides,
  };
};

describe('runMatchTick', () => {
  it('keeps newly spawned units in home columns for their first tick', () => {
    const state = buildState({});

    const result = runMatchTick(state, {
      placements: {
        Player: {
          lane: 3,
          col: 1,
        },
      },
    });

    const playerPlacement = result.placements.find((placement) => placement.side === 'Player');
    const aiPlacement = result.placements.find((placement) => placement.side === 'AI');

    expect(playerPlacement?.unitsPlaced).toEqual([
      expect.objectContaining({
        side: 'Player',
        lane: 3,
        col: 1,
      }),
    ]);
    expect(aiPlacement?.unitsPlaced[0]).toEqual(
      expect.objectContaining({
        side: 'AI',
        col: 7,
      }),
    );

    const playerSpawnedUnit = result.state.board.units.find(
      (nextUnit) => nextUnit.id === playerPlacement?.unitsPlaced[0]?.id,
    );
    const aiSpawnedUnit = result.state.board.units.find(
      (nextUnit) => nextUnit.id === aiPlacement?.unitsPlaced[0]?.id,
    );

    expect(playerSpawnedUnit).toMatchObject({ side: 'Player', col: 1 });
    expect(aiSpawnedUnit).toMatchObject({ side: 'AI', col: 7 });
  });

  it('applies rewards before scoring while preserving deterministic tick order', () => {
    const state = buildState({
      board: {
        lanes: BOARD_LANES,
        cols: BOARD_COLUMNS,
        units: [
          unit('p-1', 'Player', 'Rock', 0, 3),
          unit('a-1', 'AI', 'Scissors', 0, 5),
          unit('p-2', 'Player', 'Rock', 1, 3),
          unit('a-2', 'AI', 'Scissors', 1, 5),
          unit('p-3', 'Player', 'Rock', 2, 3),
          unit('a-3', 'AI', 'Scissors', 2, 5),
          unit('p-4', 'Player', 'Paper', 6, 6),
        ],
      },
      jamStacks: {
        Player: 1,
        AI: 1,
      },
      hp: {
        Player: 5,
        AI: 1,
      },
    });

    const result = runMatchTick(state);

    expect(result.laneWins.playerLaneWins).toBe(3);
    expect(result.rewards.doublePieceEarnedBy).toEqual(['Player']);
    expect(result.rewards.jamAppliedTo).toEqual(['AI']);

    expect(result.state.jamStacks.Player).toBe(0);
    expect(result.state.jamStacks.AI).toBe(1);

    expect(result.scoring.Player).toBe(1);
    expect(result.state.hp.AI).toBe(0);
    expect(result.state.winner).toBe('Player');

    expect(result.state.queues.Player).toHaveLength(4);
    expect(result.state.queues.AI).toHaveLength(3);
  });

  it('advances queue when a spawn is blocked by jam', () => {
    const state = buildState({
      jamStacks: {
        Player: 1,
        AI: 0,
      },
    });

    const initialPlayerQueue = state.queues.Player;

    const result = runMatchTick(state);

    const playerPlacement = result.placements.find((placement) => placement.side === 'Player');

    expect(playerPlacement?.blockedByJam).toBe(true);
    expect(result.state.jamStacks.Player).toBe(0);
    expect(result.state.queues.Player[0]).toEqual(initialPlayerQueue[1]);
  });

  it('uses AI policy selection during the placement phase', () => {
    const state = buildState({
      board: {
        lanes: BOARD_LANES,
        cols: BOARD_COLUMNS,
        units: [unit('p-threat', 'Player', 'Rock', 4, 6)],
      },
      queues: {
        Player: [single('Rock'), single('Paper'), single('Scissors')],
        AI: [single('Paper'), single('Rock'), single('Scissors')],
      },
      jamStacks: {
        Player: 1,
        AI: 0,
      },
    });

    const result = runMatchTick(state);

    const aiPlacement = result.placements.find((placement) => placement.side === 'AI');
    expect(aiPlacement?.success).toBe(true);
    expect(aiPlacement?.unitsPlaced).toEqual([
      expect.objectContaining({
        side: 'AI',
        type: 'Paper',
        lane: 4,
        col: 8,
      }),
    ]);

    expect(result.scoring.Player).toBe(1);
    expect(result.state.hp.AI).toBe(4);

    const survivingThreat = result.state.board.units.find((nextUnit) => nextUnit.id === 'p-threat');
    expect(survivingThreat).toBeUndefined();
  });

  it('resolves adjacent head-on units instead of letting them pass through', () => {
    const state = buildState({
      board: {
        lanes: BOARD_LANES,
        cols: BOARD_COLUMNS,
        units: [
          unit('p-1', 'Player', 'Rock', 3, 3),
          unit('a-1', 'AI', 'Scissors', 3, 4),
        ],
      },
      queues: {
        Player: [],
        AI: [],
      },
    });

    const result = runMatchTick(state);

    expect(result.combatEvents).toEqual([{ lane: 3, col: 4, winner: 'Player' }]);
    expect(result.laneWins.playerWinningLanes).toEqual([3]);
    expect(result.state.board.units).toEqual([
      expect.objectContaining({
        id: 'p-1',
        lane: 3,
        col: 4,
      }),
    ]);
  });
});
