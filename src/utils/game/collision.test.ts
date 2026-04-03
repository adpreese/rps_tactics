import { describe, expect, it } from 'vitest';
import type { Unit } from '../../types';
import { resolveCollisions } from './collision';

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

describe('resolveCollisions', () => {
  it('removes both units for same-type ties', () => {
    const result = resolveCollisions([
      unit('p-1', 'Player', 'Rock', 0, 4),
      unit('a-1', 'AI', 'Rock', 0, 4),
    ]);

    expect(result.units).toHaveLength(0);
    expect(result.laneWins.playerLaneWins).toBe(0);
    expect(result.laneWins.aiLaneWins).toBe(0);
  });

  it('resolves simultaneous battles and tracks lane-win counts', () => {
    const result = resolveCollisions([
      unit('p-1', 'Player', 'Rock', 0, 4),
      unit('a-1', 'AI', 'Scissors', 0, 4),
      unit('p-2', 'Player', 'Paper', 1, 4),
      unit('a-2', 'AI', 'Scissors', 1, 4),
      unit('p-3', 'Player', 'Rock', 2, 3),
    ]);

    expect(result.units).toHaveLength(3);
    expect(result.units).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: 'p-1' }),
        expect.objectContaining({ id: 'a-2' }),
        expect.objectContaining({ id: 'p-3' }),
      ]),
    );

    expect(result.laneWins.playerLaneWins).toBe(1);
    expect(result.laneWins.aiLaneWins).toBe(1);
    expect(result.laneWins.playerWinningLanes).toEqual([0]);
    expect(result.laneWins.aiWinningLanes).toEqual([1]);
  });

  it('resolves head-on pass-through encounters for adjacent opposing units', () => {
    const previousUnits = [
      unit('p-1', 'Player', 'Rock', 2, 3),
      unit('a-1', 'AI', 'Scissors', 2, 4),
    ];
    const movedUnits = [
      unit('p-1', 'Player', 'Rock', 2, 4),
      unit('a-1', 'AI', 'Scissors', 2, 3),
    ];

    const result = resolveCollisions(movedUnits, previousUnits);

    expect(result.units).toHaveLength(1);
    expect(result.units[0]).toMatchObject({ id: 'p-1', lane: 2, col: 4 });
    expect(result.combats).toEqual([{ lane: 2, col: 4, winner: 'Player' }]);
    expect(result.laneWins.playerWinningLanes).toEqual([2]);
    expect(result.laneWins.aiWinningLanes).toEqual([]);
  });

  it('does not resolve pass-through combat when one unit did not move', () => {
    const previousUnits = [
      unit('p-1', 'Player', 'Rock', 2, 3),
      unit('a-1', 'AI', 'Scissors', 2, 5),
    ];
    const movedUnits = [
      unit('p-1', 'Player', 'Rock', 2, 3),
      unit('a-1', 'AI', 'Scissors', 2, 4),
    ];

    const result = resolveCollisions(movedUnits, previousUnits);

    expect(result.units).toHaveLength(2);
    expect(result.combats).toEqual([]);
    expect(result.laneWins.playerWinningLanes).toEqual([]);
    expect(result.laneWins.aiWinningLanes).toEqual([]);
  });
});
