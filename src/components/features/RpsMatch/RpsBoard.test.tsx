import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { RpsBoard } from './RpsBoard';

describe('RpsBoard', () => {
  it('renders board grid with side queue slots and tie visuals', () => {
    render(
      <RpsBoard
        board={{
          lanes: 7,
          cols: 9,
          units: [
            {
              id: 'u-1',
              side: 'Player',
              type: 'Rock',
              lane: 2,
              col: 3,
            },
          ],
        }}
        playerQueue={[
          { kind: 'Single', unit: 'Rock' },
          { kind: 'Double', a: 'Paper', b: 'Scissors' },
          { kind: 'Single', unit: 'Paper' },
        ]}
        aiQueue={[
          { kind: 'Single', unit: 'Scissors' },
          { kind: 'Single', unit: 'Rock' },
          { kind: 'Double', a: 'Paper', b: 'Rock' },
        ]}
        playerHp={4}
        aiHp={2}
        onRestart={() => {}}
        highlightedLane={2}
        playerWinningLanes={[2]}
        aiWinningLanes={[5]}
        combatEvents={[
          {
            lane: 1,
            col: 4,
            winner: null,
          },
        ]}
      />,
    );

    expect(screen.getByLabelText(/rps board/i)).toBeInTheDocument();
    expect(screen.getByTitle('Player Rock')).toBeInTheDocument();
    expect(screen.getByTestId('cell-1-4')).toHaveClass('rps-fight-cell--draw');
    expect(screen.queryByTestId('draw-icon-1-4')).not.toBeInTheDocument();
    expect(screen.getByTestId('cell-0-0')).toHaveClass('aspect-square');
    expect(screen.getByLabelText(/player piece queue/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/ai piece queue/i)).toBeInTheDocument();
    expect(screen.getByTestId('player-hp-indicator')).toBeInTheDocument();
    expect(screen.getByTestId('ai-hp-indicator')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /restart/i })).toBeInTheDocument();
    expect(screen.getByTestId('player-hp-pip-3')).toHaveClass('bg-[color:var(--player-strong)]');
    expect(screen.getByTestId('player-hp-pip-4')).not.toHaveClass('bg-[color:var(--player-strong)]');
    expect(screen.getByTestId('ai-hp-pip-1')).toHaveClass('bg-[color:var(--enemy-strong)]');
    expect(screen.getByTestId('ai-hp-pip-2')).not.toHaveClass('bg-[color:var(--enemy-strong)]');
    expect(screen.getByTestId('player-queue-slot-0')).toBeInTheDocument();
    expect(screen.getByTestId('player-queue-slot-1')).toBeInTheDocument();
    expect(screen.getByTestId('player-queue-slot-2')).toBeInTheDocument();
    expect(screen.getByTestId('ai-queue-slot-0')).toBeInTheDocument();
    expect(screen.getByTestId('ai-queue-slot-1')).toBeInTheDocument();
    expect(screen.getByTestId('ai-queue-slot-2')).toBeInTheDocument();
    expect(screen.getByTestId('player-queue-glyph-0-0')).toHaveAttribute(
      'src',
      expect.stringContaining('rock-svgrepo-com.svg'),
    );
    expect(screen.getByTestId('player-queue-glyph-1-0')).toHaveAttribute(
      'src',
      expect.stringContaining('paper-svgrepo-com.svg'),
    );
    expect(screen.getByTestId('player-queue-glyph-1-1')).toHaveAttribute(
      'src',
      expect.stringContaining('scissor-svgrepo-com.svg'),
    );
    expect(screen.getByTestId('ai-queue-glyph-2-1')).toHaveAttribute(
      'src',
      expect.stringContaining('rock-svgrepo-com.svg'),
    );
    expect(screen.getByTestId('player-queue-glyph-0-0')).toHaveClass('h-8', 'w-8');
    expect(screen.queryByText(/quick guide/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/last tick/i)).not.toBeInTheDocument();
  });

  it('applies cartoon battle styling to win and loss outcomes', () => {
    render(
      <RpsBoard
        board={{
          lanes: 7,
          cols: 9,
          units: [
            {
              id: 'u-player-win',
              side: 'Player',
              type: 'Rock',
              lane: 0,
              col: 4,
            },
            {
              id: 'u-ai-win',
              side: 'AI',
              type: 'Paper',
              lane: 1,
              col: 5,
            },
          ],
        }}
        combatEvents={[
          {
            lane: 0,
            col: 4,
            winner: 'Player',
          },
          {
            lane: 1,
            col: 5,
            winner: 'AI',
          },
        ]}
      />,
    );

    expect(screen.getByTestId('cell-0-4')).toHaveClass('rps-fight-cell--win');
    expect(screen.getByTestId('cell-1-5')).toHaveClass('rps-fight-cell--loss');
    expect(screen.getByTestId('unit-0-4')).toHaveClass('rps-fight-unit--win');
    expect(screen.getByTestId('unit-1-5')).toHaveClass('rps-fight-unit--loss');
    expect(screen.getByTestId('unit-glyph-0-4')).toHaveAttribute(
      'src',
      expect.stringContaining('rock-svgrepo-com.svg'),
    );
    expect(screen.getByTestId('unit-glyph-1-5')).toHaveAttribute(
      'src',
      expect.stringContaining('paper-svgrepo-com.svg'),
    );
  });
});
