import {
  MAX_SPEED_TICK_SECONDS,
  MEDIUM_PHASE_END_SECONDS,
  MEDIUM_TICK_SECONDS,
  RAMP_PHASE_END_SECONDS,
  SLOW_PHASE_END_SECONDS,
  SLOW_TICK_SECONDS,
} from './constants';

export type TickPhaseLabel = 'Slow' | 'Medium' | 'FastRamp' | 'MaxSpeed';

const SPEED_MULTIPLIER = 0.6;

const applySlowdown = (tickDurationSeconds: number): number => {
  return tickDurationSeconds / SPEED_MULTIPLIER;
};

export const getTickPhaseLabel = (elapsedSeconds: number): TickPhaseLabel => {
  const elapsed = Math.max(elapsedSeconds, 0);

  if (elapsed < SLOW_PHASE_END_SECONDS) {
    return 'Slow';
  }

  if (elapsed < MEDIUM_PHASE_END_SECONDS) {
    return 'Medium';
  }

  if (elapsed < RAMP_PHASE_END_SECONDS) {
    return 'FastRamp';
  }

  return 'MaxSpeed';
};

export const getTickDurationSeconds = (elapsedSeconds: number): number => {
  const elapsed = Math.max(elapsedSeconds, 0);

  if (elapsed < SLOW_PHASE_END_SECONDS) {
    return applySlowdown(SLOW_TICK_SECONDS);
  }

  if (elapsed < MEDIUM_PHASE_END_SECONDS) {
    return applySlowdown(MEDIUM_TICK_SECONDS);
  }

  if (elapsed < RAMP_PHASE_END_SECONDS) {
    const rampProgress = (elapsed - MEDIUM_PHASE_END_SECONDS) /
      (RAMP_PHASE_END_SECONDS - MEDIUM_PHASE_END_SECONDS);

    const rampTickDuration = MEDIUM_TICK_SECONDS -
      (MEDIUM_TICK_SECONDS - MAX_SPEED_TICK_SECONDS) * rampProgress;

    return applySlowdown(rampTickDuration);
  }

  return applySlowdown(MAX_SPEED_TICK_SECONDS);
};
