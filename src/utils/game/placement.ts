import type {
  BoardState,
  Orientation,
  Piece,
  PlacementCommand,
  Side,
  Unit,
} from '../../types';
import {
  AI_BACK_COLUMN,
  AI_FRONT_COLUMN,
  BOARD_COLUMNS,
  BOARD_LANES,
  PLAYER_BACK_COLUMN,
  PLAYER_FRONT_COLUMN,
} from './constants';

export interface PlacementCell {
  lane: number;
  col: number;
}

interface PlacementCandidate {
  cells: PlacementCell[];
  laneDistance: number;
  frontRankPriority: number;
  lowerLaneIndex: number;
}

export interface PlacementSearchResult {
  cells: PlacementCell[] | null;
  shifted: boolean;
  targetCells: PlacementCell[];
}

export interface PlacementApplicationResult {
  board: BoardState;
  success: boolean;
  shifted: boolean;
  createdUnits: Unit[];
  nextUnitId: number;
}

const clamp = (value: number, min: number, max: number): number => {
  return Math.min(Math.max(value, min), max);
};

const getFrontColumn = (side: Side): number => {
  return side === 'Player' ? PLAYER_FRONT_COLUMN : AI_FRONT_COLUMN;
};

export const getHomeColumnsByPriority = (side: Side): [number, number] => {
  return side === 'Player'
    ? [PLAYER_FRONT_COLUMN, PLAYER_BACK_COLUMN]
    : [AI_FRONT_COLUMN, AI_BACK_COLUMN];
};

export const isInBounds = (lane: number, col: number): boolean => {
  return lane >= 0 && lane < BOARD_LANES && col >= 0 && col < BOARD_COLUMNS;
};

export const isHomeColumn = (side: Side, col: number): boolean => {
  const [frontColumn, backColumn] = getHomeColumnsByPriority(side);
  return col === frontColumn || col === backColumn;
};

const hasDuplicateCells = (cells: PlacementCell[]): boolean => {
  const keySet = new Set(cells.map((cell) => `${cell.lane}:${cell.col}`));
  return keySet.size !== cells.length;
};

const buildOccupiedCells = (board: BoardState): Set<string> => {
  return new Set(board.units.map((unit) => `${unit.lane}:${unit.col}`));
};

export const isPlacementLegal = (
  board: BoardState,
  side: Side,
  cells: PlacementCell[],
): boolean => {
  if (cells.length === 0 || hasDuplicateCells(cells)) {
    return false;
  }

  const occupied = buildOccupiedCells(board);

  return cells.every((cell) => {
    if (!isInBounds(cell.lane, cell.col)) {
      return false;
    }

    if (!isHomeColumn(side, cell.col)) {
      return false;
    }

    return !occupied.has(`${cell.lane}:${cell.col}`);
  });
};

const compareCandidates = (left: PlacementCandidate, right: PlacementCandidate): number => {
  if (left.laneDistance !== right.laneDistance) {
    return left.laneDistance - right.laneDistance;
  }

  if (left.frontRankPriority !== right.frontRankPriority) {
    return left.frontRankPriority - right.frontRankPriority;
  }

  if (left.lowerLaneIndex !== right.lowerLaneIndex) {
    return left.lowerLaneIndex - right.lowerLaneIndex;
  }

  const leftCols = left.cells.map((cell) => cell.col);
  const rightCols = right.cells.map((cell) => cell.col);
  return Math.min(...leftCols) - Math.min(...rightCols);
};

const normalizeCells = (cells: PlacementCell[]): PlacementCell[] => {
  return [...cells].sort((left, right) => {
    if (left.lane !== right.lane) {
      return left.lane - right.lane;
    }

    return left.col - right.col;
  });
};

const cellsMatch = (left: PlacementCell[], right: PlacementCell[]): boolean => {
  const leftSorted = normalizeCells(left);
  const rightSorted = normalizeCells(right);

  if (leftSorted.length !== rightSorted.length) {
    return false;
  }

  return leftSorted.every((cell, index) => {
    const candidate = rightSorted[index];
    return cell.lane === candidate.lane && cell.col === candidate.col;
  });
};

const buildSingleCandidates = (
  side: Side,
  targetLane: number,
  requestedCol: number | undefined,
): { candidates: PlacementCandidate[]; targetCells: PlacementCell[] } => {
  const [frontColumn, backColumn] = getHomeColumnsByPriority(side);
  const targetCol = requestedCol !== undefined && isHomeColumn(side, requestedCol)
    ? requestedCol
    : frontColumn;

  const candidates: PlacementCandidate[] = [];
  for (let lane = 0; lane < BOARD_LANES; lane += 1) {
    for (const col of [frontColumn, backColumn]) {
      candidates.push({
        cells: [{ lane, col }],
        laneDistance: Math.abs(lane - targetLane),
        frontRankPriority: col === frontColumn ? 0 : 1,
        lowerLaneIndex: lane,
      });
    }
  }

  candidates.sort(compareCandidates);

  return {
    candidates,
    targetCells: [{ lane: targetLane, col: targetCol }],
  };
};

const buildVerticalCandidates = (
  side: Side,
  targetLane: number,
): { candidates: PlacementCandidate[]; targetCells: PlacementCell[] } => {
  const [frontColumn, backColumn] = getHomeColumnsByPriority(side);
  const candidates: PlacementCandidate[] = [];

  for (let lane = 0; lane < BOARD_LANES; lane += 1) {
    candidates.push({
      cells: [
        { lane, col: frontColumn },
        { lane, col: backColumn },
      ],
      laneDistance: Math.abs(lane - targetLane),
      frontRankPriority: 0,
      lowerLaneIndex: lane,
    });
  }

  candidates.sort(compareCandidates);

  return {
    candidates,
    targetCells: [
      { lane: targetLane, col: frontColumn },
      { lane: targetLane, col: backColumn },
    ],
  };
};

const buildHorizontalCandidates = (
  side: Side,
  targetLane: number,
  requestedCol: number | undefined,
): { candidates: PlacementCandidate[]; targetCells: PlacementCell[] } => {
  const [frontColumn, backColumn] = getHomeColumnsByPriority(side);
  const targetCol = requestedCol !== undefined && isHomeColumn(side, requestedCol)
    ? requestedCol
    : frontColumn;
  const targetStartLane = clamp(targetLane, 0, BOARD_LANES - 2);

  const candidates: PlacementCandidate[] = [];

  for (let laneStart = 0; laneStart < BOARD_LANES - 1; laneStart += 1) {
    for (const col of [frontColumn, backColumn]) {
      candidates.push({
        cells: [
          { lane: laneStart, col },
          { lane: laneStart + 1, col },
        ],
        laneDistance: Math.abs(laneStart - targetStartLane),
        frontRankPriority: col === frontColumn ? 0 : 1,
        lowerLaneIndex: laneStart,
      });
    }
  }

  candidates.sort(compareCandidates);

  return {
    candidates,
    targetCells: [
      { lane: targetStartLane, col: targetCol },
      { lane: targetStartLane + 1, col: targetCol },
    ],
  };
};

const getDoubleOrientation = (
  orientation: Orientation | undefined,
): Orientation => {
  return orientation ?? 'Horizontal';
};

const normalizeLaneTarget = (lane: number): number => {
  return clamp(lane, 0, BOARD_LANES - 1);
};

export const findNearestValidPlacement = (
  board: BoardState,
  side: Side,
  piece: Piece,
  command: PlacementCommand,
): PlacementSearchResult => {
  const targetLane = normalizeLaneTarget(command.lane);

  const { candidates, targetCells } = (() => {
    if (piece.kind === 'Single') {
      return buildSingleCandidates(side, targetLane, command.col);
    }

    const orientation = getDoubleOrientation(command.orientation);
    if (orientation === 'Vertical') {
      return buildVerticalCandidates(side, targetLane);
    }

    return buildHorizontalCandidates(side, targetLane, command.col);
  })();

  if (isPlacementLegal(board, side, targetCells)) {
    return {
      cells: targetCells,
      shifted: false,
      targetCells,
    };
  }

  const chosen = candidates.find((candidate) => isPlacementLegal(board, side, candidate.cells));

  if (!chosen) {
    return {
      cells: null,
      shifted: false,
      targetCells,
    };
  }

  return {
    cells: chosen.cells,
    shifted: !cellsMatch(chosen.cells, targetCells),
    targetCells,
  };
};

const sortHorizontalCells = (cells: PlacementCell[]): PlacementCell[] => {
  return [...cells].sort((left, right) => left.lane - right.lane);
};

const sortVerticalCells = (cells: PlacementCell[], side: Side): PlacementCell[] => {
  const frontColumn = getFrontColumn(side);
  return [...cells].sort((left, right) => {
    if (left.col === right.col) {
      return 0;
    }

    if (left.col === frontColumn) {
      return -1;
    }

    return 1;
  });
};

const createUnitsForPlacement = (
  side: Side,
  piece: Piece,
  cells: PlacementCell[],
  nextUnitId: number,
): { units: Unit[]; nextUnitId: number } => {
  if (piece.kind === 'Single') {
    const [cell] = cells;
    if (!cell) {
      return { units: [], nextUnitId };
    }

    return {
      units: [
        {
          id: `u-${nextUnitId}`,
          side,
          type: piece.unit,
          lane: cell.lane,
          col: cell.col,
        },
      ],
      nextUnitId: nextUnitId + 1,
    };
  }

  if (cells.length !== 2) {
    return { units: [], nextUnitId };
  }

  const isVertical = cells[0].lane === cells[1].lane;
  const sortedCells = isVertical
    ? sortVerticalCells(cells, side)
    : sortHorizontalCells(cells);

  return {
    units: [
      {
        id: `u-${nextUnitId}`,
        side,
        type: piece.a,
        lane: sortedCells[0].lane,
        col: sortedCells[0].col,
      },
      {
        id: `u-${nextUnitId + 1}`,
        side,
        type: piece.b,
        lane: sortedCells[1].lane,
        col: sortedCells[1].col,
      },
    ],
    nextUnitId: nextUnitId + 2,
  };
};

export const applyPlacement = (
  board: BoardState,
  side: Side,
  piece: Piece,
  command: PlacementCommand,
  nextUnitId: number,
): PlacementApplicationResult => {
  const searchResult = findNearestValidPlacement(board, side, piece, command);

  if (!searchResult.cells) {
    return {
      board,
      success: false,
      shifted: false,
      createdUnits: [],
      nextUnitId,
    };
  }

  const units = createUnitsForPlacement(side, piece, searchResult.cells, nextUnitId);

  return {
    board: {
      ...board,
      units: [...board.units, ...units.units],
    },
    success: true,
    shifted: searchResult.shifted,
    createdUnits: units.units,
    nextUnitId: units.nextUnitId,
  };
};
