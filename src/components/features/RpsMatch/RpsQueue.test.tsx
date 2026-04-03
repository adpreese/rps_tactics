import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { RpsQueue } from './RpsQueue';

describe('RpsQueue', () => {
  it('renders queue entries and distinguishes single vs double pieces', () => {
    render(
      <RpsQueue
        side="Player"
        queue={[
          { kind: 'Single', unit: 'Rock' },
          { kind: 'Double', a: 'Paper', b: 'Scissors' },
          { kind: 'Single', unit: 'Paper' },
        ]}
      />,
    );

    expect(screen.getByRole('heading', { name: /player queue/i })).toBeInTheDocument();
    expect(screen.getByText('Single: Rock')).toBeInTheDocument();
    expect(screen.getByText('Double: Paper + Scissors')).toBeInTheDocument();
    expect(screen.getByText('Single: Paper')).toBeInTheDocument();
  });
});
