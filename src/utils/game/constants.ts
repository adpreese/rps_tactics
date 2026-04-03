import type { Side, UnitType } from '../../types';

export const BOARD_LANES = 7;
export const BOARD_COLUMNS = 9;
export const HOME_ZONE_DEPTH = 2;

export const INITIAL_HP = 5;
export const VISIBLE_QUEUE_SIZE = 3;

export const DOUBLE_PIECE_THRESHOLD = 2;
export const JAM_THRESHOLD = 3;

export const SLOW_PHASE_END_SECONDS = 20;
export const MEDIUM_PHASE_END_SECONDS = 50;
export const RAMP_PHASE_END_SECONDS = 80;

export const SLOW_TICK_SECONDS = 1.2;
export const MEDIUM_TICK_SECONDS = 0.9;
export const MAX_SPEED_TICK_SECONDS = 0.5;

export const SIDES: Side[] = ['Player', 'AI'];
export const UNIT_TYPES: UnitType[] = ['Rock', 'Paper', 'Scissors'];

export const PLAYER_DIRECTION = 1;
export const AI_DIRECTION = -1;

export const PLAYER_BACK_COLUMN = 0;
export const PLAYER_FRONT_COLUMN = 1;
export const AI_FRONT_COLUMN = 7;
export const AI_BACK_COLUMN = 8;

export const PLAYER_HOME_COLUMNS = [PLAYER_BACK_COLUMN, PLAYER_FRONT_COLUMN] as const;
export const AI_HOME_COLUMNS = [AI_FRONT_COLUMN, AI_BACK_COLUMN] as const;
