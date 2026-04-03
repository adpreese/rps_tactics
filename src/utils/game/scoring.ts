import type { MatchWinner, SideValues, Unit } from '../../types';
import { AI_HOME_COLUMNS, PLAYER_HOME_COLUMNS } from './constants';

export interface ScoringResult {
  units: Unit[];
  hp: SideValues<number>;
  scoredBy: SideValues<number>;
  winner: MatchWinner;
  gameOver: boolean;
}

const clampHp = (hp: number): number => {
  return Math.max(hp, 0);
};

const isInEnemyHomeZone = (unit: Unit): boolean => {
  if (unit.side === 'Player') {
    return unit.col >= AI_HOME_COLUMNS[0] && unit.col <= AI_HOME_COLUMNS[1];
  }

  return unit.col >= PLAYER_HOME_COLUMNS[0] && unit.col <= PLAYER_HOME_COLUMNS[1];
};

export const determineWinner = (hp: SideValues<number>): MatchWinner => {
  if (hp.Player <= 0 && hp.AI <= 0) {
    return 'Draw';
  }

  if (hp.Player <= 0) {
    return 'AI';
  }

  if (hp.AI <= 0) {
    return 'Player';
  }

  return null;
};

export const applyScoring = (units: Unit[], hp: SideValues<number>): ScoringResult => {
  const survivors: Unit[] = [];
  const scoredBy: SideValues<number> = {
    Player: 0,
    AI: 0,
  };

  for (const unit of units) {
    if (isInEnemyHomeZone(unit)) {
      scoredBy[unit.side] += 1;
      continue;
    }

    survivors.push(unit);
  }

  const nextHp: SideValues<number> = {
    Player: clampHp(hp.Player - scoredBy.AI),
    AI: clampHp(hp.AI - scoredBy.Player),
  };

  const winner = determineWinner(nextHp);

  return {
    units: survivors,
    hp: nextHp,
    scoredBy,
    winner,
    gameOver: winner !== null,
  };
};
