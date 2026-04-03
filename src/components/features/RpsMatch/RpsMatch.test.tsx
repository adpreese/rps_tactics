import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RpsMatch } from './RpsMatch';

afterEach(() => {
  vi.useRealTimers();
});

describe('RpsMatch', () => {
  it('renders the board surface with side queues', () => {
    render(<RpsMatch autoStart={false} />);

    expect(screen.getByLabelText(/rps board/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/player piece queue/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/ai piece queue/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /restart/i })).toBeInTheDocument();
    expect(screen.queryByLabelText(/match hud/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/placement controls/i)).not.toBeInTheDocument();
  });

  it('advances the match loop under fake timers', () => {
    vi.useFakeTimers();
    render(<RpsMatch autoStart seed={3} />);

    expect(screen.queryAllByTestId(/unit-\d-\d/)).toHaveLength(0);

    act(() => {
      vi.advanceTimersByTime(2100);
    });

    expect(screen.queryAllByTestId(/unit-\d-\d/).length).toBeGreaterThan(0);
  });

  it('still supports keyboard input and manual step ticks', () => {
    render(<RpsMatch autoStart={false} seed={5} />);

    act(() => {
      fireEvent.keyDown(window, { key: 'ArrowDown' });
    });
    act(() => {
      fireEvent.keyDown(window, { key: '1' });
    });
    act(() => {
      fireEvent.keyDown(window, { key: 'a' });
    });
    expect(screen.queryAllByTestId(/unit-\d-\d/)).toHaveLength(0);
    act(() => {
      fireEvent.keyDown(window, { key: ' ' });
    });
    expect(screen.queryAllByTestId(/unit-\d-\d/).length).toBeGreaterThan(0);
  });

  it('restarts to the initial board state', () => {
    render(<RpsMatch autoStart={false} seed={5} />);

    expect(screen.queryAllByTestId(/unit-\d-\d/)).toHaveLength(0);

    act(() => {
      fireEvent.keyDown(window, { key: ' ' });
    });

    expect(screen.queryAllByTestId(/unit-\d-\d/).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: /restart/i }));
    expect(screen.queryAllByTestId(/unit-\d-\d/)).toHaveLength(0);
    expect(screen.getByTestId('player-hp-pip-4')).toHaveClass('bg-[color:var(--player-strong)]');
    expect(screen.getByTestId('ai-hp-pip-4')).toHaveClass('bg-[color:var(--enemy-strong)]');
  });
});
