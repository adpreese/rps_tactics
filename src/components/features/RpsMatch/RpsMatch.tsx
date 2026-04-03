import { useCallback, useEffect, useState } from 'react';
import type { Orientation, Piece, PlacementCommand, TickResult } from '../../../types';
import {
  BOARD_LANES,
  PLAYER_BACK_COLUMN,
  PLAYER_FRONT_COLUMN,
  createInitialMatchState,
  runMatchTick,
} from '../../../utils/game';
import { getTickDurationSeconds } from '../../../utils/game/time';
import { RpsBoard } from './RpsBoard';

export interface RpsMatchProps {
  seed?: number;
  autoStart?: boolean;
}

interface MatchViewState {
  matchState: ReturnType<typeof createInitialMatchState>;
  lastTickResult: TickResult | null;
}

const isEditableTarget = (target: EventTarget | null): boolean => {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  const tagName = target.tagName.toLowerCase();
  return target.isContentEditable || tagName === 'input' || tagName === 'textarea' || tagName === 'select';
};

const wrapLane = (lane: number): number => {
  return (lane + BOARD_LANES) % BOARD_LANES;
};

const buildPlayerPlacementCommand = (
  currentPiece: Piece | undefined,
  lane: number,
  orientation: Orientation,
  columnPreference: 'Front' | 'Back',
): PlacementCommand => {
  const command: PlacementCommand = {
    lane,
    col: columnPreference === 'Front' ? PLAYER_FRONT_COLUMN : PLAYER_BACK_COLUMN,
  };

  if (currentPiece?.kind === 'Double') {
    command.orientation = orientation;
  }

  return command;
};

export const RpsMatch = ({ seed = 1, autoStart = true }: RpsMatchProps) => {
  const [viewState, setViewState] = useState<MatchViewState>(() => ({
    matchState: createInitialMatchState(seed),
    lastTickResult: null,
  }));
  const [isRunning, setIsRunning] = useState(autoStart);
  const [selectedLane, setSelectedLane] = useState(3);
  const [selectedOrientation, setSelectedOrientation] = useState<Orientation>('Horizontal');
  const [columnPreference, setColumnPreference] = useState<'Front' | 'Back'>('Front');

  const { matchState, lastTickResult } = viewState;

  const handleRestart = useCallback(() => {
    setViewState({
      matchState: createInitialMatchState(seed),
      lastTickResult: null,
    });
    setIsRunning(autoStart);
    setSelectedLane(3);
    setSelectedOrientation('Horizontal');
    setColumnPreference('Front');
  }, [autoStart, seed]);

  const applyTick = useCallback(() => {
    setViewState((previousViewState) => {
      if (previousViewState.matchState.winner) {
        return previousViewState;
      }

      const playerPlacement = buildPlayerPlacementCommand(
        previousViewState.matchState.queues.Player[0],
        selectedLane,
        selectedOrientation,
        columnPreference,
      );

      const tickResult = runMatchTick(previousViewState.matchState, {
        placements: {
          Player: playerPlacement,
        },
      });

      return {
        matchState: tickResult.state,
        lastTickResult: tickResult,
      };
    });
  }, [columnPreference, selectedLane, selectedOrientation]);

  useEffect(() => {
    if (!isRunning || matchState.winner) {
      return;
    }

    const tickDurationMs = getTickDurationSeconds(matchState.elapsedSeconds) * 1000;
    const timeoutId = window.setTimeout(() => {
      applyTick();
    }, tickDurationMs);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [applyTick, isRunning, matchState.elapsedSeconds, matchState.winner]);

  useEffect(() => {
    const handleKeyboardInput = (event: KeyboardEvent) => {
      if (isEditableTarget(event.target)) {
        return;
      }

      const normalizedKey = event.key.toLowerCase();

      if (event.key >= '1' && event.key <= '7') {
        event.preventDefault();
        setSelectedLane(Number(event.key) - 1);
        return;
      }

      if (event.key === 'ArrowUp' || normalizedKey === 'w') {
        event.preventDefault();
        setSelectedLane((lane) => wrapLane(lane - 1));
        return;
      }

      if (event.key === 'ArrowDown' || normalizedKey === 's') {
        event.preventDefault();
        setSelectedLane((lane) => wrapLane(lane + 1));
        return;
      }

      if (event.key === 'ArrowLeft' || normalizedKey === 'a') {
        event.preventDefault();
        setColumnPreference('Back');
        return;
      }

      if (event.key === 'ArrowRight' || normalizedKey === 'd') {
        event.preventDefault();
        setColumnPreference('Front');
        return;
      }

      if (normalizedKey === 'q') {
        event.preventDefault();
        setSelectedOrientation('Horizontal');
        return;
      }

      if (normalizedKey === 'e') {
        event.preventDefault();
        setSelectedOrientation('Vertical');
        return;
      }

      if (normalizedKey === 'p' || normalizedKey === 'r') {
        if (event.repeat) {
          return;
        }

        event.preventDefault();
        setIsRunning((running) => !running);
        return;
      }

      if (event.key === ' ' || event.key === 'Enter') {
        if (event.repeat) {
          return;
        }

        event.preventDefault();
        applyTick();
      }
    };

    window.addEventListener('keydown', handleKeyboardInput);
    return () => {
      window.removeEventListener('keydown', handleKeyboardInput);
    };
  }, [applyTick]);

  return (
    <section>
      <RpsBoard
        board={matchState.board}
        playerQueue={matchState.queues.Player}
        aiQueue={matchState.queues.AI}
        playerHp={matchState.hp.Player}
        aiHp={matchState.hp.AI}
        onRestart={handleRestart}
        highlightedLane={selectedLane}
        playerWinningLanes={lastTickResult?.laneWins.playerWinningLanes}
        aiWinningLanes={lastTickResult?.laneWins.aiWinningLanes}
        combatEvents={lastTickResult?.combatEvents}
      />
    </section>
  );
};
