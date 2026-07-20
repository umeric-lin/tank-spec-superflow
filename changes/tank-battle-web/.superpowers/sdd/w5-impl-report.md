# Wave 5 Implementation Report
## Summary
- Implemented SPAWN_POINTS, spawnEnemy, and enemyAI in engine.js
- SPAWN_POINTS uses (4,0), (12,0), (20,0) (matches INITIAL_MAP comments)
- All 4 tests from step 5.1 are passing
- No scope creep: didn't implement step(), destroyTank(), hitBase(), score, win/lose (for wave 6)

## Implementation Details
- SPAWN_POINTS: array of 3 {x,y} coordinates with y<2, top row of map
- spawnEnemy:
  - Returns false if state.spawned >= 20 OR state.enemies.length >=4
  - Otherwise, tries SPAWN_POINTS in round‑robin order starting at state.spawnCycle%3
  - If none are unoccupied, falls back to the starting point (so even if overlap, will spawn when enemies.length <4)
  - Creates enemy with weighted type: BASIC (50%), FAST (20%), POWER (20%), ARMOR (10%)
  - Increments state.spawned and state.spawnCycle
- enemyAI:
  - Decrements e.turnTimer and e.fireTimer by dt
  - If turnTimer <= 0 OR can't move ahead (checked via canTankOccupy), chooses new direction:
    - Excludes current direction
    - DOWN has weight 4, others 2
  - Resets turnTimer to 1-3
  - If fireTimer <= 0, calls fire(), resets fireTimer to 1-3
  - No movement, only direction and fire control

## TDD Evidence
### RED (before implementation)
Test run showed errors:
- TypeError: Cannot read properties of undefined (reading '0') (SPAWN_POINTS missing)
- TypeError: E.spawnEnemy is not a function
- TypeError: E.enemyAI is not a function

### GREEN (after implementation)
All 20 tests passed!

## Files Changed
- engine.js (added SPAWN_POINTS, spawnEnemy, enemyAI)
- test/engine.test.cjs (appended 4 tests from step5.1)

## Git Commits
- Base SHA: (parent of 2b76e58)
- Current SHA: 2b76e58 ("feat: enemy spawning and semi-random AI")

## Self-Review
- ✓ All requirements met
- ✓ 4 tests passed
- ✓ No scope creep
- ✓ SPAWN_POINTS correctly use INITIAL_MAP's top‑row cells