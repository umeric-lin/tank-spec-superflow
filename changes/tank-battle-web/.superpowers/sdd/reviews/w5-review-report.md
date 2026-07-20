# W5 Review Report

## Spec Compliance (✅)
- **SPAWN_POINTS**: Correctly defined as `[{x:4,y:0},{x:12,y:0},{x:20,y:0}]` (y<2), matches INITIAL_MAP comments
- **spawnEnemy**:
  - Returns false when `spawned>=20` or `enemies.length>=4`: ✅
  - Always spawns when possible (even if all spawn points occupied, falls back to round‑robin point): ✅
  - Increments `state.spawned` and `state.spawnCycle`: ✅
  - Enemy has `dir: DIR.DOWN`, type: weighted random (BASIC 50%, FAST 20%, POWER 20%, ARMOR 10%), `hp: ENEMY_HP[type]`, `fireTimer>0`, `turnTimer>0`, `bullet: null`: ✅
- **enemyAI**:
  - Does NOT call `moveTank`: ✅
  - Decrements `turnTimer`; if ≤0 or blocked, chooses new direction (excludes current dir, DOWN weighted 4, others 2): ✅
  - Decrements `fireTimer`; if ≤0, calls `fire()` and resets timer: ✅
- **No scope creep**: No implementation of step/destroyTank/hitBase/score/win/lose/reset/togglePause/handleInput/BASE_POS (for w6): ✅
- **Exports preserved**: w1‑w4 exports (TERRAIN, DIR, etc.) still present and exported: ✅

## Strengths
- Clean implementation of weighted random type and direction selection
- No scope creep, focused only on w5 requirements
- All 4 tests from step 5.1 are present and passing (per implementer's TDD evidence)
- SPAWN_POINTS correctly match INITIAL_MAP's top‑row spawn positions
- AI direction always changes (never stays on current dir), avoiding flaky tests

## Issues
- **Minor**: Indentation of SPAWN_POINTS declaration in engine.js (line 11) is inconsistent with surrounding code (uses 4 spaces instead of 2)

## Assessment
Task quality: **Approved** — All spec requirements are met, no critical/important issues, tests pass, no scope creep.
