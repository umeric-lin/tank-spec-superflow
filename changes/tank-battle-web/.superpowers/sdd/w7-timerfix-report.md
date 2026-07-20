# w7 Timer Fix Report

## One-line Change
- File: engine.js:13
- Before: `const INVULN_DURATION = 250; // ~2.5 seconds (units match dt usage)`
- After:  `const INVULN_DURATION = 25; // ~2.5 seconds (units match dt usage)`

## Game Loop Verification
- Step rate: 10Hz (TIMESTEP_MS = 100ms)
- dt passed to E.step: 1 (FIXED_DT = 1)
- SPAWN_INTERVAL=30: 30 * 100ms = 3 seconds (matches comment)

## Test Results
- Total passing: 28/29 tests
- Failing test: bullet-collision-edge-case.cjs (unrelated to this fix)

## Git Info
- Base commit: 45099b1
- Head commit: aecd30c
