import { describe, expect, it } from 'vitest';
import type { SideValues, Unit } from '../../types';
import { applyScoring } from './scoring';

const unit = (
  id: string,
  side: 'Player' | 'AI',
  lane: number,
  col: number,
): Unit => ({
  id,
  side,
  type: 'Rock',
  lane,
  col,
});

describe('applyScoring', () => {
  it('decrements HP for units in enemy home zone and removes scoring units', () => {
    const hp: SideValues<number> = {
      Player: 5,
      AI: 5,
    };

    const result = applyScoring(
      [
        unit('p-1', 'Player', 0, 7),
        unit('p-2', 'Player', 1, 8),
        unit('a-1', 'AI', 2, 0),
        unit('a-2', 'AI', 3, 1),
        unit('p-3', 'Player', 4, 6),
      ],
      hp,
    );

    expect(result.scoredBy).toEqual({ Player: 2, AI: 2 });
    expect(result.hp).toEqual({ Player: 3, AI: 3 });
    expect(result.units).toEqual([expect.objectContaining({ id: 'p-3' })]);
    expect(result.winner).toBeNull();
  });

  it('returns draw when both bases hit zero in the same tick', () => {
    const hp: SideValues<number> = {
      Player: 1,
      AI: 1,
    };

    const result = applyScoring(
      [
        unit('p-1', 'Player', 0, 7),
        unit('a-1', 'AI', 1, 1),
      ],
      hp,
    );

    expect(result.hp).toEqual({ Player: 0, AI: 0 });
    expect(result.winner).toBe('Draw');
  });
});
