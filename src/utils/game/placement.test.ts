import { describe, expect, it } from 'vitest';
import type { BoardState, Piece, Side, Unit } from '../../types';
import { BOARD_COLUMNS, BOARD_LANES } from './constants';
import { applyPlacement, findNearestValidPlacement, isPlacementLegal } from './placement';

const createBoard = (units: Unit[] = []): BoardState => ({
  lanes: BOARD_LANES,
  cols: BOARD_COLUMNS,
  units,
});

const createSinglePiece = (unit: 'Rock' | 'Paper' | 'Scissors'): Piece => ({
  kind: 'Single',
  unit,
});

const createDoublePiece = (a: 'Rock' | 'Paper' | 'Scissors', b: 'Rock' | 'Paper' | 'Scissors'): Piece => ({
  kind: 'Double',
  a,
  b,
});

const occupant = (id: string, side: Side, lane: number, col: number): Unit => ({
  id,
  side,
  type: 'Rock',
  lane,
  col,
});

describe('placement rules', () => {
  it('keeps placements inside home-zone columns', () => {
    const board = createBoard();
    const piece = createSinglePiece('Rock');

    const result = findNearestValidPlacement(board, 'Player', piece, { lane: 3, col: 4 });

    expect(result.cells).toEqual([{ lane: 3, col: 1 }]);
    expect(result.cells).not.toBeNull();
    if (result.cells) {
      expect(isPlacementLegal(board, 'Player', result.cells)).toBe(true);
    }
  });

  it('auto-shifts to nearest legal spot with deterministic tie-break ordering', () => {
    const board = createBoard([
      occupant('u-1', 'Player', 3, 1),
      occupant('u-2', 'Player', 3, 0),
    ]);

    const result = applyPlacement(board, 'Player', createSinglePiece('Paper'), { lane: 3 }, 10);

    expect(result.success).toBe(true);
    expect(result.shifted).toBe(true);
    expect(result.createdUnits[0]).toMatchObject({ lane: 2, col: 1, side: 'Player', type: 'Paper' });
  });

  it('prioritizes front rank for horizontal double placements', () => {
    const board = createBoard();
    const piece = createDoublePiece('Rock', 'Scissors');

    const result = findNearestValidPlacement(board, 'Player', piece, {
      lane: 2,
      orientation: 'Horizontal',
    });

    expect(result.cells).toEqual([
      { lane: 2, col: 1 },
      { lane: 3, col: 1 },
    ]);
  });
});
