import type { Piece, Side } from '../../../types';

export interface RpsQueueProps {
  queue: Piece[];
  side: Side;
  visibleCount?: number;
}

const renderPieceLabel = (piece: Piece): string => {
  if (piece.kind === 'Single') {
    return `Single: ${piece.unit}`;
  }

  return `Double: ${piece.a} + ${piece.b}`;
};

export const RpsQueue = ({ queue, side, visibleCount = 3 }: RpsQueueProps) => {
  const visibleQueue = queue.slice(0, visibleCount);
  const toneClass = side === 'Player'
    ? 'border-[color:var(--player-strong)]/18 bg-[linear-gradient(150deg,#ffffff,#edf3ff)]'
    : 'border-[color:var(--enemy-strong)]/18 bg-[linear-gradient(150deg,#ffffff,#fff1f5)]';
  const badgeClass = side === 'Player'
    ? 'bg-[color:var(--player-soft)] text-[color:var(--player-strong)]'
    : 'bg-[color:var(--enemy-soft)] text-[color:var(--enemy-strong)]';

  return (
    <section
      className={`rounded-xl border p-4 shadow-[0_16px_30px_-24px_rgba(15,23,42,0.6)] ${toneClass}`}
      aria-label={`${side} Queue`}
    >
      <h3 className="text-sm font-bold tracking-tight text-[color:var(--text-primary)]">{side} Queue</h3>
      <ol className="mt-3 space-y-2">
        {visibleQueue.map((piece, index) => (
          <li
            key={`${piece.kind}-${index}`}
            className="flex items-center justify-between rounded-lg border border-[color:var(--border-subtle)] bg-[color:var(--bg-surface)] px-3 py-2.5"
          >
            <span
              className={`inline-flex min-w-8 items-center justify-center rounded-full px-2 py-0.5 text-[11px] font-bold ${badgeClass}`}
            >
              #{index + 1}
            </span>
            <span className="text-sm font-semibold text-[color:var(--text-primary)]">{renderPieceLabel(piece)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
};
