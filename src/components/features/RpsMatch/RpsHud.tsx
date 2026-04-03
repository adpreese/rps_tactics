import { getTickPhaseLabel } from '../../../utils/game';

export interface RpsHudProps {
  playerHp: number;
  aiHp: number;
  playerJam: number;
  aiJam: number;
  elapsedSeconds: number;
  tick: number;
}

export const RpsHud = ({
  playerHp,
  aiHp,
  playerJam,
  aiJam,
  elapsedSeconds,
  tick,
}: RpsHudProps) => {
  const phase = getTickPhaseLabel(elapsedSeconds);

  return (
    <section
      className="space-y-3 rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--bg-surface)] p-4 shadow-[0_20px_45px_-38px_rgba(15,23,42,0.65)]"
      aria-label="Match HUD"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-[color:var(--border-subtle)] bg-[linear-gradient(145deg,#f8fbff,#edf3ff)] px-4 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[color:var(--text-muted)]">
            Time
          </p>
          <p
            className="mt-1 text-3xl font-bold tracking-tight text-[color:var(--text-primary)] sm:text-[2.15rem]"
            data-testid="hud-time"
          >
            {elapsedSeconds.toFixed(1)}s
          </p>
        </div>

        <div className="rounded-lg border border-[color:var(--border-subtle)] bg-[linear-gradient(145deg,#fff8eb,#fff2d7)] px-4 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[color:var(--text-muted)]">
            Phase
          </p>
          <p className="mt-2 inline-flex items-center rounded-full bg-[color:var(--accent-soft)] px-3 py-1 text-sm font-bold text-[color:var(--accent-strong)]" data-testid="hud-phase">
            {phase}
          </p>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-lg border border-[color:var(--border-subtle)] bg-[color:var(--player-soft)]/70 px-3 py-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[color:var(--text-muted)]">
            Player HP
          </p>
          <p className="text-xl font-bold text-[color:var(--player-strong)]" data-testid="hud-player-hp">
            {playerHp}
          </p>
        </div>

        <div className="rounded-lg border border-[color:var(--border-subtle)] bg-[color:var(--enemy-soft)]/70 px-3 py-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[color:var(--text-muted)]">
            Enemy HP
          </p>
          <p className="text-xl font-bold text-[color:var(--enemy-strong)]" data-testid="hud-enemy-hp">
            {aiHp}
          </p>
        </div>

        <div className="rounded-lg border border-[color:var(--border-subtle)] bg-[color:var(--bg-surface-soft)] px-3 py-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[color:var(--text-muted)]">
            Player Jam
          </p>
          <p className="text-xl font-bold text-[color:var(--text-primary)]" data-testid="hud-player-jam">
            {playerJam}
          </p>
        </div>

        <div className="rounded-lg border border-[color:var(--border-subtle)] bg-[color:var(--bg-surface-soft)] px-3 py-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[color:var(--text-muted)]">
            Enemy Jam
          </p>
          <p className="text-xl font-bold text-[color:var(--text-primary)]" data-testid="hud-enemy-jam">
            {aiJam}
          </p>
        </div>

        <div className="rounded-lg border border-[color:var(--border-subtle)] bg-[color:var(--bg-surface-soft)] px-3 py-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[color:var(--text-muted)]">
            Tick
          </p>
          <p className="text-xl font-bold text-[color:var(--text-primary)]" data-testid="hud-tick">
            {tick}
          </p>
        </div>
      </div>
    </section>
  );
};
