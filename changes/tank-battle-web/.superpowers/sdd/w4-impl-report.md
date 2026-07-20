# Wave 4 Implementation Report

## What was implemented
- `fire(state, tank)`: Creates a bullet in front of the tank (if no active bullet exists), sets `tank.bullet`, returns boolean success.
- `stepBullets(state, dt)`: Processes all active bullets in order:
  1. Out of bounds check: removes bullet if outside grid
  2. Terrain check: uses `bulletTerrainEffect`; destroys brick, consumes bullet on brick/steel, passes through ocean/grass/empty
  3. Tank collision: checks if bullet point is inside 2x2 footprint; handles player invulnerability, enemy HP (armor tank damage), and enemy removal
  4. Bullet-bullet collision: removes both bullets if at same position

## TDD Evidence
- RED: Added 7 tests, all failed with "E.fire is not a function" / "E.stepBullets is not a function"
- GREEN: Implemented `fire` and `stepBullets`, all 16 tests passed

## Files Changed
- `engine.js`: Added `fire`, `stepBullets`
- `test/engine.test.cjs`: Added 7 tests for Wave 4

## Commit Info
- Base commit: (previous state)
- Head commit: 150c23a (short SHA)

## Self-Review Findings
- All 7 new tests pass
- No tunneling (integer grid stepping)
- Correct consume/destroy per terrain type
- Armor HP reduces properly
- Bullet-bullet collision works
- No scope creep: no scoring/destroyed/win/destroyTank/spawn/AI/step
- Left TODO w6 comment for player death handling

## TODO for w6
- Player death flow to be wired via `destroyTank(state, player)`
- Enemy destruction to be refactored to call `destroyTank`
