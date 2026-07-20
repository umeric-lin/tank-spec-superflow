# Wave 3 Implementation Report: Tank Movement and Collision

## What Was Implemented
- Added `canTankOccupy(state, x, y, ignoreTank)`: Checks if a 2×2 tank can occupy position (x,y) considering
  - Grid boundaries
  - Blocking terrain (brick/ocean/steel)
  - Overlap with other tanks (player/enemies), excluding `ignoreTank`
- Added `moveTank(state, tank, dir)`:
  - Always updates `tank.dir`
  - Computes next position based on direction (only changes one axis, no diagonals)
  - Moves the tank if `canTankOccupy` allows it, returns boolean indicating if movement occurred

## TDD Evidence
### RED State
Before implementing the functions, the 4 new tests failed with:
```
TypeError: E.canTankOccupy is not a function
TypeError: E.moveTank is not a function
```
All previous 5 tests still passed.

### GREEN State
All 9 tests now pass.

## Files Changed
- `engine.js`: Added `canTankOccupy` and `moveTank` functions, exported them
- `test/engine.test.cjs`: Added 4 test cases
- No other files were modified.

## Commit Info
- Base commit: (not shown in git log output, but let's get head commit)
- Head commit: 714062a ("feat: tank movement and AABB collision")

## Self-Review
- ✅ Completeness: Both functions implemented, all 4 test cases pass
- ✅ AABB overlap check: Correctly checks for intersection of 2×2 footprints
- ✅ Boundary check: Correctly ensures x and y + TANK_SIZE ≤ GRID
- ✅ Direction handling: Always sets tank.dir, only changes one coordinate per move
- ✅ No scope creep: No fire/bullets/AI/spawn implemented
- ✅ Testing: Real behavior is tested
