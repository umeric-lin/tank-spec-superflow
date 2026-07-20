# Wave 6 Implementation Report

## Summary
This wave implements the full game flow for tank-battle-web, including lives, win/lose conditions, scoring, pause, reset, and integration with the existing bullet system.

## What Was Implemented

### New Constants
- `BASE_POS`: `{x: 12, y: 24}` (top-left corner of the 2x2 base area at bottom-center of map)
- `INVULN_DURATION`: 250 (invulnerability time units)
- `SPAWN_INTERVAL`: 30 (enemy spawn interval in time units)

### New Functions
1. **`destroyTank(state, tank)`**:
   - Handles player death: decrements lives, respawns with invulnerability if lives > 0, sets status to 'lost' if lives == 0
   - Handles enemy death: removes from enemies array, increments destroyed count, adds score based on enemy type, sets status to 'won' if destroyed == 20

2. **`hitBase(state)`**: Immediately sets game status to 'lost'

3. **`resetGame(state)`**: Fully resets the game state to initial conditions:
   - Reloads map via `loadMap()`
   - Resets lives, score, spawned, destroyed to initial values
   - Clears enemies and bullets
   - Resets player position and status
   - Resets spawn timers
   - Sets status to 'playing' and paused to false

4. **`togglePause(state)`**: Toggles the paused state

5. **`step(state, dt, input)`**: Main integration function:
   - No-op if paused or not in 'playing' status
   - Handles player input
   - Runs enemy AI and moves enemies
   - Spawns enemies on timer
   - Steps bullets
   - Decrements player invulnerability timer

6. **`handleInput(state, input)`**: Processes input commands:
   - 'move' → calls `moveTank`
   - 'fire' → calls `fire`
   - 'pause' → calls `togglePause`
   - 'restart' → calls `resetGame`

### Refactored `stepBullets`
- **Enemy hit**: Replaced direct splicing with call to `destroyTank` for proper scoring and win condition
- **Player hit**: Replaced TODO with check for invulnerability and call to `destroyTank`
- **Base hit check**: Added checks both before and after moving the bullet for collision with the 2x2 base area; calls `hitBase` if detected

## BASE_POS Verification
The INITIAL_MAP defines the base area as (12,24)-(13,25) (2x2), so BASE_POS is correctly set to `{x:12, y:24}` as the top-left corner, and the hit detection covers both cells.

## TDD Evidence
- **RED phase**: 20/27 tests passed (all previous waves), 7 new tests failed as expected (missing functions)
- **GREEN phase**: 27/27 tests passed after implementation
- All existing w1-w5 behavior preserved

## Files Changed
- `engine.js`: Added new constants, new functions, refactored `stepBullets`, updated exports
- `test/engine.test.cjs`: Added 7 new tests for w6 features

## Git
- Base commit: (prior to changes)
- Head commit: 0ace68b (feat: game flow, lives, win/lose, scoring, pause, reset)

## Self-Review
- ✅ All 27 tests pass
- ✅ stepBullets correctly refactored to use destroyTank
- ✅ Base hit detection works (before and after bullet move)
- ✅ Player invulnerability works
- ✅ Reset properly deep copies map
- ✅ Step function correctly guards for paused/lost/won states
- ✅ No rendering/index.html changes (saved for w7)
- ✅ Code quality is good
