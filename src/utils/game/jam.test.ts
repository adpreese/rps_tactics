import { describe, expect, it } from 'vitest';
import type { SideValues } from '../../types';
import { applyJam, consumeJamForSpawn } from './jam';

describe('jam stack behavior', () => {
  it('consumes exactly one jam stack per blocked spawn attempt', () => {
    const initial: SideValues<number> = {
      Player: 2,
      AI: 0,
    };

    const first = consumeJamForSpawn(initial, 'Player');
    expect(first.wasBlocked).toBe(true);
    expect(first.jamStacks.Player).toBe(1);

    const second = consumeJamForSpawn(first.jamStacks, 'Player');
    expect(second.wasBlocked).toBe(true);
    expect(second.jamStacks.Player).toBe(0);

    const third = consumeJamForSpawn(second.jamStacks, 'Player');
    expect(third.wasBlocked).toBe(false);
    expect(third.jamStacks.Player).toBe(0);
  });

  it('stacks jam rewards additively', () => {
    const initial: SideValues<number> = {
      Player: 0,
      AI: 1,
    };

    const updated = applyJam(initial, 'AI', 2);

    expect(updated).toEqual({ Player: 0, AI: 3 });
  });
});
