import type { Unit } from '../../types';
import { AI_DIRECTION, BOARD_COLUMNS, PLAYER_DIRECTION } from './constants';

const clampColumn = (col: number): number => {
  return Math.min(Math.max(col, 0), BOARD_COLUMNS - 1);
};

export const moveUnitsOneStep = (
  units: Unit[],
  stationaryUnitIds: ReadonlySet<string> = new Set<string>(),
): Unit[] => {
  return units.map((unit) => {
    if (stationaryUnitIds.has(unit.id)) {
      return unit;
    }

    const direction = unit.side === 'Player' ? PLAYER_DIRECTION : AI_DIRECTION;

    return {
      ...unit,
      col: clampColumn(unit.col + direction),
    };
  });
};
