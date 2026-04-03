import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';

describe('App', () => {
  it('renders board with side queues', () => {
    render(<App />);

    expect(screen.getByLabelText(/rps board/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/player piece queue/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/ai piece queue/i)).toBeInTheDocument();
  });

  it('hides the crossed-out non-board UI sections', () => {
    render(<App />);

    expect(screen.queryByRole('heading', { name: /rps lane battler mvp/i })).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/match hud/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/placement controls/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/quick guide/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/last tick/i)).not.toBeInTheDocument();
  });
});
