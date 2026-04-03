import type { DoublePiece, Piece, UnitType } from '../../types';
import { UNIT_TYPES, VISIBLE_QUEUE_SIZE } from './constants';

const LCG_A = 1664525;
const LCG_C = 1013904223;
const LCG_MODULUS = 2 ** 32;

export interface RandomResult<T> {
  value: T;
  rngState: number;
}

const nextRngState = (rngState: number): number => {
  return (Math.imul(rngState >>> 0, LCG_A) + LCG_C) >>> 0;
};

export const normalizeSeed = (seed: number): number => {
  return seed >>> 0;
};

export const nextRandomFloat = (rngState: number): RandomResult<number> => {
  const nextState = nextRngState(rngState);

  return {
    value: nextState / LCG_MODULUS,
    rngState: nextState,
  };
};

export const createSinglePiece = (unit: UnitType): Piece => {
  return {
    kind: 'Single',
    unit,
  };
};

export const createDoublePiece = (a: UnitType, b: UnitType): DoublePiece => {
  return {
    kind: 'Double',
    a,
    b,
  };
};

export const pickRandomUnitType = (rngState: number): RandomResult<UnitType> => {
  const random = nextRandomFloat(rngState);
  const index = Math.floor(random.value * UNIT_TYPES.length);

  return {
    value: UNIT_TYPES[Math.min(index, UNIT_TYPES.length - 1)],
    rngState: random.rngState,
  };
};

export const createRandomSinglePiece = (rngState: number): RandomResult<Piece> => {
  const unitResult = pickRandomUnitType(rngState);

  return {
    value: createSinglePiece(unitResult.value),
    rngState: unitResult.rngState,
  };
};

export const createRandomDoublePiece = (rngState: number): RandomResult<DoublePiece> => {
  const first = pickRandomUnitType(rngState);
  const second = pickRandomUnitType(first.rngState);

  return {
    value: createDoublePiece(first.value, second.value),
    rngState: second.rngState,
  };
};

export interface QueueInitResult {
  queue: Piece[];
  rngState: number;
}

export const initializeQueue = (
  rngState: number,
  queueSize: number = VISIBLE_QUEUE_SIZE,
): QueueInitResult => {
  const queue: Piece[] = [];
  let currentRng = rngState;

  for (let index = 0; index < queueSize; index += 1) {
    const pieceResult = createRandomSinglePiece(currentRng);
    queue.push(pieceResult.value);
    currentRng = pieceResult.rngState;
  }

  return {
    queue,
    rngState: currentRng,
  };
};

export interface QueueAdvanceResult {
  queue: Piece[];
  drawnPiece: Piece;
  rngState: number;
}

export const advanceQueue = (queue: Piece[], rngState: number): QueueAdvanceResult => {
  const replacementPiece = createRandomSinglePiece(rngState);
  const drawnPiece = queue[0] ?? replacementPiece.value;
  const remainingQueue = queue.length > 0 ? queue.slice(1) : [];

  return {
    queue: [...remainingQueue, replacementPiece.value],
    drawnPiece,
    rngState: replacementPiece.rngState,
  };
};

export const appendPiece = (queue: Piece[], piece: Piece): Piece[] => {
  return [...queue, piece];
};

export const appendDoublePiece = (queue: Piece[], a: UnitType, b: UnitType): Piece[] => {
  return appendPiece(queue, createDoublePiece(a, b));
};
