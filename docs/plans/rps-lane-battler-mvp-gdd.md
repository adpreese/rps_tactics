# RPS Lane Battler MVP - Game Design Document

## 1. Overview

### 1.1 Working Title
- RPS Lane Battler (MVP)

### 1.2 Genre
- Real-time lane tactics + light puzzle/queue management

### 1.3 Core Fantasy
- Outmaneuver an advancing enemy force by placing Rock, Paper, and Scissors units into seven lanes.
- Create synchronized wins across multiple lanes to earn stronger tactical tempo (double pieces and jams).

### 1.4 MVP Goal
- Deliver a complete, replayable PvE match loop with clear rules, readable combat, and accelerating intensity.

## 2. Design Pillars

1. Readable at a glance.
- Players should quickly parse lane state, upcoming pieces, and immediate threats.

2. Tactical pressure with simple inputs.
- One placement per tick creates meaningful decisions without overwhelming APM.

3. Synchronized moments matter.
- Winning multiple fights in the same tick is the key mastery axis.

4. Fast escalation.
- Tick acceleration forces stronger planning and prioritization over time.

## 3. Match Structure

### 3.1 Board
- Grid: 7 lanes x 9 columns.
- Each side owns the first 2 columns nearest their base.
- The middle 5 columns form the neutral battle area.

### 3.2 Win/Loss
- Each side starts at 5 HP.
- If a unit reaches enemy home/scoring zone (their first 2 columns), it scores immediately:
  - Enemy HP -1.
  - Scoring unit is removed from play.
- Match continues until one side reaches 0 HP.
- If both sides reach 0 HP on the same tick, result is a draw for MVP.

### 3.3 Mode
- MVP is PvE (player vs AI).
- AI follows the same combat, combo, jam, and placement rules as player.

## 4. Units and Combat

### 4.1 Unit Types
- Rock
- Paper
- Scissors

### 4.2 Movement
- All units move 1 cell toward enemy side per tick.
- Movement is simultaneous across both sides.

### 4.3 Collision and Combat Timing
- If opposing units occupy the same cell after movement, combat resolves immediately in that tick.
- All lane combats resolve simultaneously.

### 4.4 RPS Resolution
- Rock beats Scissors.
- Scissors beats Paper.
- Paper beats Rock.
- Tie (same type vs same type): both units are removed.
- Non-tie winner survives and remains in the cell.

## 5. Placement and Piece System

### 5.1 Placement Cadence
- Each side may place exactly one piece per tick.

### 5.2 Placement Zone
- Pieces can be placed only in the side's first 2 columns (home zone).

### 5.3 Queue
- Queue length: 3 visible upcoming pieces.
- On successful placement attempt (or skipped by jam), queue advances.

### 5.4 Piece Types
- Single piece:
  - One random unit (Rock/Paper/Scissors).
- Double piece (earned reward only):
  - Contains two units, each independently random (mixed symbols allowed).
  - Player chooses orientation at placement:
    - Horizontal: both units placed in adjacent lanes at same rank.
    - Vertical: both units placed in same lane, back-to-back ranks.
      - Front unit is always closer to board center.

### 5.5 Occupancy and Auto-Shift
- If selected placement cell(s) are occupied by defender-owned units, game auto-shifts placement to nearest valid legal spot.
- Tie-break priority for nearest valid selection:
  1. Minimum lane distance from originally targeted lane.
  2. Front rank priority (cell closer to board center first).
  3. Lower lane index.
- If no valid placement exists in home zone, placement fails for that tick.

## 6. Combo and Jam Mechanics

### 6.1 Simultaneous Win Counting
- At end of combat resolution in a tick, count how many lanes each side won in that same tick.
- A lane win means one side won that lane's combat during the tick (not ties).

### 6.2 Double Piece Reward
- If a side gets 2 or more lane wins in the same tick:
  - Gain one double piece.
  - Double piece is added to the back of that side's queue.

### 6.3 Jam Reward
- If a side gets 3 or more lane wins in the same tick:
  - Opponent receives +1 jam stack.

### 6.4 Jam Behavior
- Each jam stack delays opponent's next spawn attempt by exactly 1 tick.
- Jam stacks are cumulative and consumed one per blocked spawn attempt.

## 7. Time and Tick Pacing

### 7.1 Tick Duration by Phase
- 0s to 20s: 1.2s per tick (slow phase).
- 20s to 50s: 0.9s per tick (medium phase).
- 50s to 80s: linearly decrease from 0.9s to 0.5s.
- 80s onward: fixed at 0.5s per tick.

### 7.2 Match End
- No hard round timer.
- Match continues at 0.5s ticks until one base dies.

## 8. Deterministic Tick Order (Authoritative Rules)

For each tick, process in this exact order:

1. Determine current tick duration from elapsed match time.
2. Placement phase:
- Each side attempts one placement from queue.
- If side has jam stacks, consume one jam and cancel that side's spawn this tick.
3. Resolve occupancy auto-shift for placements.
4. Move all units one step simultaneously.
5. Resolve all collisions/combat simultaneously.
6. Count simultaneous lane wins for each side.
7. Apply rewards:
- 2+ wins: add one double piece to back of queue.
- 3+ wins: add one jam stack to opponent.
8. Apply scoring-zone checks and base damage/removal.
9. Check win condition.

## 9. AI Design (MVP)

### 9.1 AI Constraints
- Uses identical queue, piece, jam, and placement rules.
- No hidden information or stat cheats.

### 9.2 AI Policy (Heuristic)
Primary objective order each tick:
1. Prevent immediate scoring threats in own home zone-adjacent cells.
2. Create favorable RPS intercepts in lanes with nearest incoming enemy.
3. Seek synchronized wins (set up 2-lane and 3-lane combats this tick/next tick).
4. If no tactical need, distribute pressure across center lanes.

### 9.3 Double Piece Usage
- Horizontal preferred when two adjacent lanes are both contestable.
- Vertical preferred to reinforce one critical lane or set up two-tick defense.

## 10. UI/UX Requirements (MVP)

### 10.1 Core HUD
- Player HP and Enemy HP (5 hearts or numeric).
- Match timer.
- Current phase indicator (Slow, Medium, Fast Ramp, Max Speed).
- Jam stack indicators for both sides.

### 10.2 Queue and Placement UX
- Show 3 upcoming player pieces.
- Clear visual distinction between single and double piece.
- For doubles:
  - Orientation toggle input.
  - Placement preview ghost with legal target highlight.
- If auto-shift occurs, briefly animate from intended target to final location.

### 10.3 Combat Readability
- Short hit flash on collision.
- Distinct win/lose/tie animations:
  - Tie should visually emphasize both removed.
- Lane win indicators for combo feedback each tick.

### 10.4 Combo Feedback
- 2+ wins notification: "Double Piece Earned".
- 3+ wins notification: "Jam Applied".

## 11. Data Model (Implementation-Oriented)

### 11.1 Enums
- UnitType: `Rock | Paper | Scissors`
- PieceType: `Single | Double`
- Orientation: `Horizontal | Vertical`
- Side: `Player | AI`

### 11.2 Core State
- `board[7][9]`: optional unit occupant per cell.
- Unit fields: `id`, `side`, `type`, `lane`, `col`.
- Queue per side: array of pieces (visible first 3).
- Jam stacks per side: integer >= 0.
- HP per side: integer 0..5.
- Elapsed time (seconds).
- Tick index.

### 11.3 Piece Shape
- Single piece: one `UnitType`.
- Double piece: two `UnitType` values (`a`, `b`), random independently.

## 12. Content and Balancing Knobs

- Opening queue seed (deterministic per match seed).
- AI aggressiveness weights by phase.
- Visual/audio intensity by phase.
- Potential future tunables (post-MVP):
  - Combo thresholds.
  - Jam strength.
  - Board size variants (5/7/9 lanes).

## 13. Out of Scope for MVP

- Additional unit types or stats.
- Energy system.
- Meta progression.
- Multiplayer.
- Terrain, blockers, or permanent lane effects.

## 14. QA and Acceptance Criteria

### 14.1 Core Rule Validation
1. RPS interactions always resolve correctly, including ties.
2. Movement always advances exactly one cell per tick.
3. Placement limited to home-zone 2 columns.
4. Enemy entering home zone always damages base and gets removed.
5. 2+ simultaneous lane wins grants exactly one double piece.
6. 3+ simultaneous lane wins applies exactly one jam stack.
7. Jam stacks block and consume one spawn each, and stack correctly.
8. AI receives and uses combo/jam effects identically to player.

### 14.2 Timing Validation
1. Tick duration follows phase schedule exactly.
2. Ramp phase decreases linearly from 0.9 to 0.5 between 50s and 80s.
3. Match persists indefinitely after 80s until base death.

### 14.3 Placement Validation
1. Occupied target cells trigger nearest-valid auto-shift.
2. Auto-shift tie-breakers are deterministic and match priority order.
3. If no valid legal placement exists, placement cleanly fails without crash.

## 15. Future Expansion Hooks (Post-MVP)

- Boss waves or scripted AI personalities.
- Alternate combo rewards (temporary buffs, lane locks).
- Puzzle campaign scenarios with pre-seeded boards/queues.
- Additional modes: score attack, mirrored PvP, draft queues.

## 16. Build Checklist for MVP Vertical Slice

1. Implement deterministic tick loop with authoritative order.
2. Implement board, units, movement, collision, and scoring.
3. Implement queue with single and earned double pieces.
4. Implement jam stack system and spawn blocking.
5. Implement AI heuristic placement policy.
6. Implement basic UI/HUD and placement preview.
7. Add visual feedback for combat, combo, jam, and scoring.
8. Add test coverage for rules engine and edge cases.
9. Playtest and tune AI weights and pacing feel.
