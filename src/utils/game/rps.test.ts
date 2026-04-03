import { describe, expect, it } from 'vitest';
import type { UnitType } from '../../types';
import { doesTypeBeat, resolveRpsMatchup } from './rps';

describe('resolveRpsMatchup', () => {
  it('resolves all 9 RPS combinations', () => {
    const cases: Array<[UnitType, UnitType, 'A' | 'B' | 'Tie']> = [
      ['Rock', 'Rock', 'Tie'],
      ['Rock', 'Paper', 'B'],
      ['Rock', 'Scissors', 'A'],
      ['Paper', 'Rock', 'A'],
      ['Paper', 'Paper', 'Tie'],
      ['Paper', 'Scissors', 'B'],
      ['Scissors', 'Rock', 'B'],
      ['Scissors', 'Paper', 'A'],
      ['Scissors', 'Scissors', 'Tie'],
    ];

    for (const [a, b, expected] of cases) {
      expect(resolveRpsMatchup(a, b)).toBe(expected);
    }
  });

  it('removes both units on ties', () => {
    expect(resolveRpsMatchup('Rock', 'Rock')).toBe('Tie');
    expect(resolveRpsMatchup('Paper', 'Paper')).toBe('Tie');
    expect(resolveRpsMatchup('Scissors', 'Scissors')).toBe('Tie');
  });

  it('exposes winner relationships with doesTypeBeat', () => {
    expect(doesTypeBeat('Rock', 'Scissors')).toBe(true);
    expect(doesTypeBeat('Scissors', 'Paper')).toBe(true);
    expect(doesTypeBeat('Paper', 'Rock')).toBe(true);
    expect(doesTypeBeat('Rock', 'Paper')).toBe(false);
  });
});
