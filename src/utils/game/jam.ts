import type { Side, SideValues } from '../../types';

export interface JamConsumeResult {
  jamStacks: SideValues<number>;
  wasBlocked: boolean;
}

export const applyJam = (
  jamStacks: SideValues<number>,
  side: Side,
  amount: number = 1,
): SideValues<number> => {
  return {
    ...jamStacks,
    [side]: jamStacks[side] + amount,
  };
};

export const consumeJamForSpawn = (
  jamStacks: SideValues<number>,
  side: Side,
): JamConsumeResult => {
  const current = jamStacks[side];

  if (current <= 0) {
    return {
      jamStacks,
      wasBlocked: false,
    };
  }

  return {
    jamStacks: {
      ...jamStacks,
      [side]: current - 1,
    },
    wasBlocked: true,
  };
};
