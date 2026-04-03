import type { BoardState, CombatEventSummary, Piece, Unit, UnitType } from '../../../types';
import { AI_HOME_COLUMNS, BOARD_COLUMNS, BOARD_LANES, INITIAL_HP, PLAYER_HOME_COLUMNS } from '../../../utils/game';

export interface RpsBoardProps {
  board: BoardState;
  playerQueue?: Piece[];
  aiQueue?: Piece[];
  playerHp?: number;
  aiHp?: number;
  onRestart?: () => void;
  highlightedLane?: number;
  playerWinningLanes?: number[];
  aiWinningLanes?: number[];
  combatEvents?: CombatEventSummary[];
}

type CombatTone = 'draw' | 'win' | 'loss';

const unitIconPath: Record<UnitType, string> = {
  Rock: `${import.meta.env.BASE_URL}rock-svgrepo-com.svg`,
  Paper: `${import.meta.env.BASE_URL}paper-svgrepo-com.svg`,
  Scissors: `${import.meta.env.BASE_URL}scissor-svgrepo-com.svg`,
};

const getCellBackground = (col: number): string => {
  if (col >= PLAYER_HOME_COLUMNS[0] && col <= PLAYER_HOME_COLUMNS[1]) {
    return 'bg-[color:var(--player-soft)]/65';
  }

  if (col >= AI_HOME_COLUMNS[0] && col <= AI_HOME_COLUMNS[1]) {
    return 'bg-[color:var(--enemy-soft)]/65';
  }

  return 'bg-[color:var(--bg-surface-soft)]';
};

const getCombatTone = (winner: CombatEventSummary['winner']): CombatTone => {
  if (winner === null) {
    return 'draw';
  }

  return winner === 'Player' ? 'win' : 'loss';
};

const getUnitClassName = (unit: Unit): string => {
  return unit.side === 'Player'
    ? 'border-[color:var(--player-strong)] bg-[linear-gradient(145deg,#3364f0,#2450d8)] text-white shadow-[0_8px_14px_-8px_rgba(36,80,216,0.9)]'
    : 'border-[color:var(--enemy-strong)] bg-[linear-gradient(145deg,#f24676,#df2f5b)] text-white shadow-[0_8px_14px_-8px_rgba(223,47,91,0.9)]';
};

const getPieceUnits = (piece: Piece | undefined): UnitType[] => {
  if (!piece) {
    return [];
  }

  if (piece.kind === 'Single') {
    return [piece.unit];
  }

  return [piece.a, piece.b];
};

interface UnitGlyphProps {
  type: UnitType;
  className?: string;
  testId?: string;
}

const UnitGlyph = ({ type, className = 'h-4 w-4', testId }: UnitGlyphProps) => {
  return (
    <img
      src={unitIconPath[type]}
      alt={`${type} icon`}
      data-testid={testId}
      className={`object-contain ${className}`}
      loading="lazy"
      decoding="async"
    />
  );
};

interface QueueSlotProps {
  piece: Piece | undefined;
  side: 'Player' | 'AI';
  sideId: string;
  slotIndex: number;
  size: 'large' | 'small';
}

const QueueSlot = ({ piece, side, sideId, slotIndex, size }: QueueSlotProps) => {
  const units = getPieceUnits(piece);
  const toneClass = side === 'Player'
    ? 'border-[color:var(--player-strong)]/35 bg-[color:var(--player-soft)]/55'
    : 'border-[color:var(--enemy-strong)]/35 bg-[color:var(--enemy-soft)]/55';
  const sizeClass = size === 'large' ? 'h-20 w-20 sm:h-24 sm:w-24' : 'h-12 w-12 sm:h-14 sm:w-14';
  const glyphClass = size === 'large' ? 'h-8 w-8 sm:h-10 sm:w-10' : 'h-4 w-4';
  const plusClass = size === 'large' ? 'text-xs' : 'text-[10px]';

  return (
    <div
      data-testid={`${sideId}-queue-slot-${slotIndex}`}
      className={`flex items-center justify-center rounded-lg border-2 ${sizeClass} ${toneClass}`}
    >
      {units.length === 0 ? null : units.length === 1 ? (
        <UnitGlyph
          type={units[0]}
          className={glyphClass}
          testId={`${sideId}-queue-glyph-${slotIndex}-0`}
        />
      ) : (
        <span className="inline-flex items-center gap-0.5">
          <UnitGlyph
            type={units[0]}
            className={glyphClass}
            testId={`${sideId}-queue-glyph-${slotIndex}-0`}
          />
          <span className={`font-bold text-[color:var(--text-muted)] ${plusClass}`}>+</span>
          <UnitGlyph
            type={units[1]}
            className={glyphClass}
            testId={`${sideId}-queue-glyph-${slotIndex}-1`}
          />
        </span>
      )}
    </div>
  );
};

const SideQueue = ({ side, queue }: { side: 'Player' | 'AI'; queue: Piece[] }) => {
  const sideId = side.toLowerCase();
  const first = queue[0];
  const second = queue[1];
  const third = queue[2];

  return (
    <aside
      aria-label={`${side} piece queue`}
      className="flex flex-col items-center gap-3 pt-1"
    >
      <QueueSlot piece={first} side={side} sideId={sideId} slotIndex={0} size="large" />
      <QueueSlot piece={second} side={side} sideId={sideId} slotIndex={1} size="small" />
      <QueueSlot piece={third} side={side} sideId={sideId} slotIndex={2} size="small" />
    </aside>
  );
};

const clampHp = (hp: number): number => {
  return Math.max(0, Math.min(INITIAL_HP, hp));
};

const HpIndicator = ({ side, hp }: { side: 'Player' | 'AI'; hp: number }) => {
  const sideId = side.toLowerCase();
  const filled = clampHp(hp);
  const filledClass = side === 'Player'
    ? 'border-[color:var(--player-strong)] bg-[color:var(--player-strong)]'
    : 'border-[color:var(--enemy-strong)] bg-[color:var(--enemy-strong)]';
  const emptyClass = side === 'Player'
    ? 'border-[color:var(--player-strong)]/35 bg-[color:var(--player-soft)]/55'
    : 'border-[color:var(--enemy-strong)]/35 bg-[color:var(--enemy-soft)]/55';
  const textClass = side === 'Player' ? 'text-[color:var(--player-strong)]' : 'text-[color:var(--enemy-strong)]';

  return (
    <div data-testid={`${sideId}-hp-indicator`} className="flex items-center gap-1.5">
      <span className={`text-[10px] font-bold uppercase tracking-[0.14em] ${textClass}`}>{side} HP</span>
      <span className="flex items-center gap-1">
        {Array.from({ length: INITIAL_HP }).map((_, index) => {
          const isFilled = index < filled;

          return (
            <span
              key={`${side}-${index}`}
              data-testid={`${sideId}-hp-pip-${index}`}
              className={`h-3.5 w-3.5 rounded-sm border ${isFilled ? filledClass : emptyClass}`}
            />
          );
        })}
      </span>
    </div>
  );
};

export const RpsBoard = ({
  board,
  playerQueue = [],
  aiQueue = [],
  playerHp = INITIAL_HP,
  aiHp = INITIAL_HP,
  onRestart,
  highlightedLane,
  playerWinningLanes = [],
  aiWinningLanes = [],
  combatEvents = [],
}: RpsBoardProps) => {
  const occupancy = new Map<string, Unit>();
  for (const unit of board.units) {
    occupancy.set(`${unit.lane}:${unit.col}`, unit);
  }

  const playerWinLaneSet = new Set(playerWinningLanes);
  const aiWinLaneSet = new Set(aiWinningLanes);
  const combatToneMap = new Map<string, CombatTone>();
  for (const event of combatEvents) {
    combatToneMap.set(`${event.lane}:${event.col}`, getCombatTone(event.winner));
  }

  return (
    <section
      className="rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--bg-surface)] p-3 shadow-[0_20px_45px_-38px_rgba(15,23,42,0.65)] sm:p-4"
      aria-label="RPS Board"
    >
      <div className="grid grid-cols-[56px_minmax(0,1fr)_56px] gap-2 sm:grid-cols-[72px_minmax(0,1fr)_72px] sm:gap-3">
        <SideQueue side="Player" queue={playerQueue} />

        <div className="overflow-x-auto rounded-lg border border-[color:var(--border-subtle)] bg-[color:var(--bg-surface-soft)] p-2">
          <div className="mb-2 grid min-w-[560px] grid-cols-[auto_1fr_auto] items-center gap-2 px-1">
            <HpIndicator side="Player" hp={playerHp} />
            {onRestart ? (
              <div className="justify-self-center">
                <button
                  type="button"
                  onClick={onRestart}
                  className="rounded-md border border-[color:var(--border-subtle)] bg-white px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] text-[color:var(--text-muted)] shadow-[0_8px_16px_-14px_rgba(15,23,42,0.7)] transition-colors hover:border-[color:var(--accent-strong)] hover:text-[color:var(--accent-strong)]"
                >
                  Restart
                </button>
              </div>
            ) : null}
            <HpIndicator side="AI" hp={aiHp} />
          </div>
          <div className="space-y-1">
            {Array.from({ length: BOARD_LANES }).map((_, lane) => {
              const isHighlightedLane = lane === highlightedLane;
              const isPlayerWinLane = playerWinLaneSet.has(lane);
              const isAiWinLane = aiWinLaneSet.has(lane);
              const laneStateClass = isPlayerWinLane
                ? 'bg-[color:var(--player-soft)]/50'
                : isAiWinLane
                  ? 'bg-[color:var(--enemy-soft)]/50'
                  : isHighlightedLane
                    ? 'bg-[rgba(14,165,233,0.12)]'
                    : 'bg-transparent';
              const laneBorderClass = isPlayerWinLane
                ? 'border-[color:var(--player-strong)]/35'
                : isAiWinLane
                  ? 'border-[color:var(--enemy-strong)]/35'
                  : isHighlightedLane
                    ? 'border-[rgba(14,165,233,0.45)]'
                    : 'border-transparent';

              return (
                <div
                  key={lane}
                  className={`grid min-w-[560px] gap-1 rounded-md border p-1 transition-colors ${laneStateClass} ${laneBorderClass}`}
                  style={{ gridTemplateColumns: `repeat(${BOARD_COLUMNS}, minmax(0, 1fr))` }}
                >
                  {Array.from({ length: BOARD_COLUMNS }).map((__, col) => {
                    const cellKey = `${lane}:${col}`;
                    const unit = occupancy.get(cellKey);
                    const combatTone = combatToneMap.get(cellKey);
                    const fightCellClass = combatTone ? `rps-fight-cell rps-fight-cell--${combatTone}` : '';
                    const fightUnitClass = combatTone ? `rps-fight-unit rps-fight-unit--${combatTone}` : '';

                    return (
                      <div
                        key={`${lane}-${col}`}
                        data-testid={`cell-${lane}-${col}`}
                        className={`relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-md border border-[color:var(--border-subtle)] text-xs font-semibold transition-all duration-150 ${getCellBackground(col)} ${fightCellClass}`}
                      >
                        {unit ? (
                          <span
                            data-testid={`unit-${lane}-${col}`}
                            className={`relative inline-flex h-[68%] w-[68%] min-h-8 min-w-8 max-h-20 max-w-20 items-center justify-center rounded-md border ${getUnitClassName(unit)} ${fightUnitClass}`}
                            title={`${unit.side} ${unit.type}`}
                          >
                            <span className="rps-unit-glyph-shell" aria-hidden="true">
                              <UnitGlyph
                                type={unit.type}
                                className="rps-unit-glyph"
                                testId={`unit-glyph-${lane}-${col}`}
                              />
                            </span>
                          </span>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>

        <SideQueue side="AI" queue={aiQueue} />
      </div>
    </section>
  );
};
