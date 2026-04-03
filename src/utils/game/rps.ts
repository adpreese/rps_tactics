import type { UnitType } from '../../types';

export type RpsOutcome = 'A' | 'B' | 'Tie';

const BEATS_MAP: Record<UnitType, UnitType> = {
  Rock: 'Scissors',
  Paper: 'Rock',
  Scissors: 'Paper',
};

export const doesTypeBeat = (attacker: UnitType, defender: UnitType): boolean => {
  return BEATS_MAP[attacker] === defender;
};

export const resolveRpsMatchup = (a: UnitType, b: UnitType): RpsOutcome => {
  if (a === b) {
    return 'Tie';
  }

  return doesTypeBeat(a, b) ? 'A' : 'B';
};
