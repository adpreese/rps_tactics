import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { RpsHud } from './RpsHud';

describe('RpsHud', () => {
  it('displays hp, timer, phase, jam stacks, and tick', () => {
    render(
      <RpsHud
        playerHp={4}
        aiHp={2}
        elapsedSeconds={62}
        tick={13}
        playerJam={1}
        aiJam={3}
      />,
    );

    expect(screen.getByTestId('hud-player-hp')).toHaveTextContent('4');
    expect(screen.getByTestId('hud-enemy-hp')).toHaveTextContent('2');
    expect(screen.getByTestId('hud-time')).toHaveTextContent('62.0s');
    expect(screen.getByTestId('hud-phase')).toHaveTextContent('FastRamp');
    expect(screen.getByTestId('hud-player-jam')).toHaveTextContent('1');
    expect(screen.getByTestId('hud-enemy-jam')).toHaveTextContent('3');
    expect(screen.getByTestId('hud-tick')).toHaveTextContent('13');
  });
});
