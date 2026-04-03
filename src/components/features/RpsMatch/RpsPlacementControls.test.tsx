import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { RpsPlacementControls } from './RpsPlacementControls';

describe('RpsPlacementControls', () => {
  it('handles orientation, lane, and rank input interactions', async () => {
    const user = userEvent.setup();
    const onLaneSelect = vi.fn();
    const onOrientationSelect = vi.fn();
    const onColumnPreferenceChange = vi.fn();
    const onToggleRunning = vi.fn();
    const onStepTick = vi.fn();

    render(
      <RpsPlacementControls
        currentPiece={{ kind: 'Double', a: 'Rock', b: 'Paper' }}
        selectedLane={2}
        selectedOrientation="Horizontal"
        columnPreference="Front"
        isRunning
        onLaneSelect={onLaneSelect}
        onOrientationSelect={onOrientationSelect}
        onColumnPreferenceChange={onColumnPreferenceChange}
        onToggleRunning={onToggleRunning}
        onStepTick={onStepTick}
      />,
    );

    await user.click(screen.getByRole('button', { name: '5' }));
    await user.click(screen.getByRole('button', { name: /vertical/i }));
    await user.click(screen.getByRole('button', { name: /back/i }));
    await user.click(screen.getByRole('button', { name: /pause/i }));
    await user.click(screen.getByRole('button', { name: /step tick/i }));

    expect(onLaneSelect).toHaveBeenCalledWith(4);
    expect(onOrientationSelect).toHaveBeenCalledWith('Vertical');
    expect(onColumnPreferenceChange).toHaveBeenCalledWith('Back');
    expect(onToggleRunning).toHaveBeenCalledTimes(1);
    expect(onStepTick).toHaveBeenCalledTimes(1);
  });
});
