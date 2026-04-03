# RPS Lane Battler MVP - Implementation Plan

## Purpose
Translate the locked MVP GDD into an execution-ready engineering plan with concrete file-by-file targets.

Related design spec:
- `docs/plans/rps-lane-battler-mvp-gdd.md`

## Implementation Strategy

1. Build a deterministic, headless rules engine first.
2. Add AI decision logic on top of the same engine APIs.
3. Build feature UI against engine state/output.
4. Finish with integration tests, pacing validation, and polish.

## Milestones

1. M1: Rules engine complete and fully unit-tested.
2. M2: AI placement policy complete and deterministic under seed.
3. M3: Playable UI loop with queue, placement, combat feedback, and HUD.
4. M4: Final balancing pass and regression tests.

## File-by-File Targets

### M1 - Domain + Rules Engine

| File | Action | Scope |
| --- | --- | --- |
| `src/types/game.ts` | Create | Add all game domain types: `Side`, `UnitType`, `Piece`, `DoublePiece`, `Orientation`, `Unit`, `BoardState`, `MatchState`, `TickResult`, `LaneWinSummary`. |
| `src/types/index.ts` | Update | Export public game types. |
| `src/utils/game/constants.ts` | Create | Board dimensions, HP defaults, queue size, combo thresholds, and phase timing constants. |
| `src/utils/game/rps.ts` | Create | Pure resolver for RPS outcomes and tie behavior. |
| `src/utils/game/time.ts` | Create | Tick duration lookup for 0-20s, 20-50s, 50-80s ramp, 80s+ clamp. |
| `src/utils/game/queue.ts` | Create | Queue initialization, draw/advance, append earned double pieces to back. |
| `src/utils/game/placement.ts` | Create | Legal placement checks in home zone + nearest-valid auto-shift with tie-break ordering. |
| `src/utils/game/movement.ts` | Create | Simultaneous 1-cell unit movement for both sides. |
| `src/utils/game/collision.ts` | Create | Same-cell collision resolution and lane-win counting per tick. |
| `src/utils/game/scoring.ts` | Create | Home-zone scoring detection, HP decrement, scoring-unit removal, win-state checks. |
| `src/utils/game/jam.ts` | Create | Jam stack apply/consume logic and blocked spawn handling. |
| `src/utils/game/engine.ts` | Create | Authoritative tick pipeline orchestration in locked order. |
| `src/utils/game/index.ts` | Create | Barrel exports for engine modules. |
| `src/utils/game/rps.test.ts` | Create | Verify all 9 matchups and tie elimination. |
| `src/utils/game/time.test.ts` | Create | Verify phase timings and linear ramp math. |
| `src/utils/game/placement.test.ts` | Create | Validate zone constraints, shift behavior, and deterministic tie-breakers. |
| `src/utils/game/collision.test.ts` | Create | Validate simultaneous battles, survivors, and lane-win counts. |
| `src/utils/game/scoring.test.ts` | Create | Validate scoring-zone HP loss and removal. |
| `src/utils/game/jam.test.ts` | Create | Validate stacked jams consume exactly one per blocked spawn. |
| `src/utils/game/engine.test.ts` | Create | End-to-end tick order tests for reward/jam/scoring interactions. |

### M2 - AI Policy

| File | Action | Scope |
| --- | --- | --- |
| `src/utils/game/aiPolicy.ts` | Create | Heuristic placement selector prioritizing defense, favorable counters, then multi-lane setup. |
| `src/utils/game/aiPolicy.test.ts` | Create | Scenario tests for threat blocking, counter selection, and double-piece orientation choices. |
| `src/utils/game/engine.ts` | Update | Integrate AI move selection into placement phase without special rules. |

### M3 - Feature UI + Match Loop

| File | Action | Scope |
| --- | --- | --- |
| `src/components/features/RpsMatch/RpsMatch.tsx` | Create | Stateful match container: owns `MatchState`, advances ticks, handles player input, and applies engine transitions. |
| `src/components/features/RpsMatch/RpsBoard.tsx` | Create | Render 7x9 board grid, lane lines, units, and simple combat/move feedback hooks. |
| `src/components/features/RpsMatch/RpsHud.tsx` | Create | HP, timer, phase label, jam stack indicators. |
| `src/components/features/RpsMatch/RpsQueue.tsx` | Create | Render 3-piece queue and distinguish single vs double pieces. |
| `src/components/features/RpsMatch/RpsPlacementControls.tsx` | Create | Orientation toggle and placement targeting input affordances. |
| `src/components/features/RpsMatch/index.ts` | Create | Feature exports. |
| `src/components/features/RpsMatch/RpsMatch.test.tsx` | Create | Integration-level render and loop smoke tests with fake timers. |
| `src/components/features/RpsMatch/RpsQueue.test.tsx` | Create | Queue rendering and double-piece display tests. |
| `src/components/features/RpsMatch/RpsHud.test.tsx` | Create | HP/timer/phase/jam indicator display tests. |
| `src/pages/Home.tsx` | Update | Replace starter counter UI with `RpsMatch` scene wrapper. |
| `src/App.test.tsx` | Update | Replace starter assertions with MVP game-screen assertions. |

### M4 - UX Feedback + Regression Coverage

| File | Action | Scope |
| --- | --- | --- |
| `src/components/features/RpsMatch/RpsBoard.tsx` | Update | Add tie/win feedback states and lane-win combo callouts. |
| `src/components/features/RpsMatch/RpsMatch.tsx` | Update | Add non-blocking event toasts: "Double Piece Earned" and "Jam Applied". |
| `src/components/features/RpsMatch/RpsBoard.test.tsx` | Create | Validate board renders unit positions and collision outcomes visually. |
| `src/components/features/RpsMatch/RpsPlacementControls.test.tsx` | Create | Validate orientation toggle and legal-target interactions. |
| `src/pages/Home.test.tsx` | Create | Page-level confidence test for full scene composition. |

## Build Order Checklist

1. Add `src/types/game.ts` and constants first.
2. Implement and test pure utility modules (`rps`, `time`, `queue`, `placement`, `movement`, `collision`, `scoring`, `jam`).
3. Implement `engine.ts` orchestration and lock deterministic tick order via tests.
4. Implement `aiPolicy.ts` and integrate into engine placement phase.
5. Build `RpsMatch` feature UI and connect to engine loop.
6. Replace starter `Home` content with playable board + controls.
7. Add UI component tests and update `App` tests.
8. Run lint/tests/build and do one balancing pass.

## Definition of Done (MVP)

1. Match is fully playable vs AI from launch screen.
2. Combat, scoring, combo, double-piece reward, and jam behavior match GDD.
3. Tick pacing follows phase rules exactly.
4. AI can earn doubles and apply jams under same rules as player.
5. Test suite covers critical engine behavior and UI happy path.
6. `npm run test -- --run`, `npm run biome:fix`, and `npm run build` all pass.

## Risk Notes and Mitigations

1. Risk: Non-deterministic bugs from timing/render loop.
- Mitigation: Keep engine pure and tick-driven, with deterministic inputs and test fixtures.

2. Risk: Placement auto-shift ambiguity.
- Mitigation: Centralize nearest-valid search in one utility and lock tie-breakers in tests.

3. Risk: Combo counting mismatch in simultaneous events.
- Mitigation: Compute lane wins from a single post-collision snapshot and test multi-lane collisions.

4. Risk: AI feels unfair or random.
- Mitigation: Keep AI transparent and heuristic-based; no hidden stat cheats.

## Suggested Initial Task Tickets

1. Ticket A: Domain types + constants + exports.
2. Ticket B: Core combat/movement/scoring/jam utilities with tests.
3. Ticket C: Engine tick orchestration with integration tests.
4. Ticket D: AI placement policy + tests.
5. Ticket E: `RpsMatch` UI scaffold and board rendering.
6. Ticket F: Queue/controls/HUD components.
7. Ticket G: End-to-end polish, feedback cues, and regression sweep.
