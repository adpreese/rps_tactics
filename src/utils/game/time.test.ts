import { describe, expect, it } from 'vitest';
import { getTickDurationSeconds, getTickPhaseLabel } from './time';

describe('getTickDurationSeconds', () => {
  it('returns slow-phase speed from 0s to 20s', () => {
    expect(getTickDurationSeconds(0)).toBe(2);
    expect(getTickDurationSeconds(19.99)).toBe(2);
  });

  it('returns medium-phase speed from 20s to 50s', () => {
    expect(getTickDurationSeconds(20)).toBe(1.5);
    expect(getTickDurationSeconds(49.99)).toBe(1.5);
  });

  it('linearly ramps from 1.5s to 0.833s between 50s and 80s', () => {
    expect(getTickDurationSeconds(50)).toBeCloseTo(1.5, 5);
    expect(getTickDurationSeconds(65)).toBeCloseTo(1.166666, 5);
    expect(getTickDurationSeconds(79.5)).toBeCloseTo(0.844444, 5);
  });

  it('clamps to max speed after 80s', () => {
    expect(getTickDurationSeconds(80)).toBeCloseTo(0.833333, 5);
    expect(getTickDurationSeconds(120)).toBeCloseTo(0.833333, 5);
  });
});

describe('getTickPhaseLabel', () => {
  it('labels each pacing phase correctly', () => {
    expect(getTickPhaseLabel(0)).toBe('Slow');
    expect(getTickPhaseLabel(30)).toBe('Medium');
    expect(getTickPhaseLabel(60)).toBe('FastRamp');
    expect(getTickPhaseLabel(90)).toBe('MaxSpeed');
  });
});
