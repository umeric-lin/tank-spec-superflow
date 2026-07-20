
# Wave 3 Review Report: Tank Movement and Collision

## Spec Compliance: ✅

## Strengths
- ✅ Both required functions (`canTankOccupy`, `moveTank`) are implemented and exported correctly
- ✅ `canTankOccupy` properly checks grid boundaries, blocking terrain, and AABB overlap with other tanks (excluding `ignoreTank`)
- ✅ `moveTank` always updates `tank.dir`, only moves one axis at a time (no diagonals), and uses `canTankOccupy` to validate movement
- ✅ No scope creep (no fire/bullets/AI/spawn/step implemented yet)
- ✅ All 4 new test cases (and previous 5) pass
- ✅ Tests validate real behavior (movement, blocking, direction changes)
- ✅ w1/w2 exports remain intact

## Issues
### Minor: Test code clears terrain to match test scenario
- **File**: test/engine.test.cjs
- **What**: The test for `canTankOccupy` at (13,13) clears 2x2 terrain first because the initial map has bricks at (13,14) and (14,14)
- **Why minor**: This is a reasonable adaptation to the initial map layout to make the test pass; doesn't affect the actual engine logic

## Assessment
Task quality: **Approved**
All requirements are met; no critical or important issues found.

