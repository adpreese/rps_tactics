import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Home } from './Home';

describe('Home', () => {
  it('renders the board-focused scene with side queues', () => {
    render(<Home />);

    expect(screen.getByLabelText(/rps board/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/player piece queue/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/ai piece queue/i)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /rps lane battler mvp/i })).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/match hud/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/placement controls/i)).not.toBeInTheDocument();
  });
});
