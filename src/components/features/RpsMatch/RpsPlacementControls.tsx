import type { Orientation, Piece } from '../../../types';
import { BOARD_LANES } from '../../../utils/game';

export interface RpsPlacementControlsProps {
  currentPiece?: Piece;
  selectedLane: number;
  selectedOrientation: Orientation;
  columnPreference: 'Front' | 'Back';
  isRunning: boolean;
  onLaneSelect: (lane: number) => void;
  onOrientationSelect: (orientation: Orientation) => void;
  onColumnPreferenceChange: (preference: 'Front' | 'Back') => void;
  onToggleRunning: () => void;
  onStepTick: () => void;
}

const orientationOptions: Orientation[] = ['Horizontal', 'Vertical'];
const columnOptions: Array<'Front' | 'Back'> = ['Front', 'Back'];
const keyboardHints = [
  { action: 'Lane', keys: '1-7 or W/S (Up/Down)' },
  { action: 'Spawn Rank', keys: 'A/D (Left/Right)' },
  { action: 'Orientation', keys: 'Q/E' },
  { action: 'Pause/Resume', keys: 'P or R' },
  { action: 'Step Tick', keys: 'Space or Enter' },
] as const;

const getOptionClass = (isSelected: boolean): string => {
  return isSelected
    ? 'border-[color:var(--player-strong)] bg-[color:var(--player-soft)] text-[color:var(--player-strong)] shadow-[0_10px_18px_-14px_rgba(36,80,216,0.7)]'
    : 'border-[color:var(--border-subtle)] bg-[color:var(--bg-surface)] text-[color:var(--text-primary)] hover:bg-[color:var(--bg-surface-soft)]';
};

export const RpsPlacementControls = ({
  currentPiece,
  selectedLane,
  selectedOrientation,
  columnPreference,
  isRunning,
  onLaneSelect,
  onOrientationSelect,
  onColumnPreferenceChange,
  onToggleRunning,
  onStepTick,
}: RpsPlacementControlsProps) => {
  return (
    <section
      className="rounded-xl border border-[color:var(--border-subtle)] bg-[linear-gradient(150deg,#ffffff,#f5f8ff)] p-4 shadow-[0_16px_30px_-24px_rgba(15,23,42,0.6)]"
      aria-label="Placement Controls"
    >
      <h3 className="text-sm font-bold tracking-tight text-[color:var(--text-primary)]">Placement Controls</h3>
      {currentPiece ? (
        <p className="mt-2 text-xs font-medium text-[color:var(--text-muted)]">
          Current piece:{' '}
          <span className="font-semibold text-[color:var(--text-primary)]">
            {currentPiece.kind === 'Single'
              ? `Single ${currentPiece.unit}`
              : `Double ${currentPiece.a} + ${currentPiece.b}`}
          </span>
        </p>
      ) : null}

      <div className="mt-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[color:var(--text-muted)]">
          Target Lane
        </p>
        <div className="mt-2 grid grid-cols-7 gap-1">
          {Array.from({ length: BOARD_LANES }).map((_, lane) => (
            <button
              key={lane}
              type="button"
              className={`rounded-md border px-2 py-1.5 text-xs font-semibold transition-all duration-150 ${getOptionClass(selectedLane === lane)}`}
              onClick={() => onLaneSelect(lane)}
              aria-pressed={selectedLane === lane}
            >
              {lane + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[color:var(--text-muted)]">
          Spawn Rank
        </p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {columnOptions.map((option) => (
            <button
              key={option}
              type="button"
              className={`rounded-md border px-3 py-2 text-xs font-semibold transition-all duration-150 ${getOptionClass(columnPreference === option)}`}
              onClick={() => onColumnPreferenceChange(option)}
              aria-pressed={columnPreference === option}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {currentPiece?.kind === 'Double' ? (
        <div className="mt-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[color:var(--text-muted)]">
            Double Orientation
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {orientationOptions.map((orientation) => (
              <button
                key={orientation}
                type="button"
                className={`rounded-md border px-3 py-2 text-xs font-semibold transition-all duration-150 ${getOptionClass(selectedOrientation === orientation)}`}
                onClick={() => onOrientationSelect(orientation)}
                aria-pressed={selectedOrientation === orientation}
              >
                {orientation}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          className="rounded-md border border-[color:var(--border-subtle)] bg-[color:var(--bg-surface)] px-3 py-2 text-xs font-semibold text-[color:var(--text-primary)] transition-all duration-150 hover:bg-[color:var(--bg-surface-soft)]"
          onClick={onToggleRunning}
        >
          {isRunning ? 'Pause' : 'Resume'}
        </button>
        <button
          type="button"
          className="rounded-md border border-[color:var(--player-strong)] bg-[linear-gradient(145deg,#3364f0,#2450d8)] px-3 py-2 text-xs font-bold uppercase tracking-[0.14em] text-white shadow-[0_14px_26px_-16px_rgba(36,80,216,0.95)] transition-all duration-150 hover:translate-y-[-1px] hover:brightness-105"
          onClick={onStepTick}
        >
          Step Tick
        </button>
      </div>

      <div className="mt-4 rounded-lg border border-[color:var(--border-subtle)] bg-[color:var(--bg-surface)]/80 px-3 py-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[color:var(--text-muted)]">Keyboard</p>
        <div className="mt-2 space-y-1.5 text-xs text-[color:var(--text-primary)]">
          {keyboardHints.map((hint) => (
            <p key={hint.action} className="flex items-center justify-between gap-2">
              <span className="font-semibold">{hint.action}</span>
              <span className="rounded border border-[color:var(--border-subtle)] bg-[color:var(--bg-surface)] px-1.5 py-0.5 font-mono text-[11px] text-[color:var(--text-muted)]">
                {hint.keys}
              </span>
            </p>
          ))}
        </div>
      </div>
    </section>
  );
};
