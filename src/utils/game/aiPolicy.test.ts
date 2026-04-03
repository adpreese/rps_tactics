import { describe, expect, it } from 'vitest';
import type { BoardState, Piece, Unit } from '../../types';
import { BOARD_COLUMNS, BOARD_LANES } from './constants';
import { selectHeuristicPlacement } from './aiPolicy';

const createBoard = (units: Unit[] = []): BoardState => ({
  lanes: BOARD_LANES,
  cols: BOARD_COLUMNS,
  units,
});

const createUnit = (
  id: string,
  side: 'Player' | 'AI',
  type: 'Rock' | 'Paper' | 'Scissors',
  lane: number,
  col: number,
): Unit => ({
  id,
  side,
  type,
  lane,
  col,
});

const single = (unit: 'Rock' | 'Paper' | 'Scissors'): Piece => ({
  kind: 'Single',
  unit,
});

const double = (a: 'Rock' | 'Paper' | 'Scissors', b: 'Rock' | 'Paper' | 'Scissors'): Piece => ({
  kind: 'Double',
  a,
  b,
});

describe('selectHeuristicPlacement', () => {
  it('prioritizes blocking immediate scoring threats with back-rank interception', () => {
    const board = createBoard([createUnit('p-1', 'Player', 'Rock', 4, 6)]);

    const command = selectHeuristicPlacement({
      board,
      side: 'AI',
      piece: single('Paper'),
    });

    expect(command).toEqual({ lane: 4, col: 8 });
  });

  it('targets the nearest favorable counter lane when no immediate threat exists', () => {
    const board = createBoard([
      createUnit('p-1', 'Player', 'Rock', 2, 4),
      createUnit('p-2', 'Player', 'Paper', 5, 5),
    ]);

    const command = selectHeuristicPlacement({
      board,
      side: 'AI',
      piece: single('Scissors'),
    });

    expect(command).toEqual({ lane: 5, col: 7 });
  });

  it('prefers horizontal doubles when two adjacent contestable lanes exist', () => {
    const board = createBoard([
      createUnit('p-1', 'Player', 'Rock', 2, 5),
      createUnit('p-2', 'Player', 'Paper', 3, 5),
    ]);

    const command = selectHeuristicPlacement({
      board,
      side: 'AI',
      piece: double('Paper', 'Scissors'),
    });

    expect(command).toEqual({
      lane: 2,
      col: 7,
      orientation: 'Horizontal',
    });
  });

  it('prefers vertical doubles to reinforce a single critical lane', () => {
    const board = createBoard([createUnit('p-1', 'Player', 'Rock', 0, 6)]);

    const command = selectHeuristicPlacement({
      board,
      side: 'AI',
      piece: double('Scissors', 'Paper'),
    });

    expect(command).toEqual({
      lane: 0,
      orientation: 'Vertical',
    });
  });
});
