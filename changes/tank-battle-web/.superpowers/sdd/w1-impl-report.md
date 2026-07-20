# Wave 1 Implementation Report

## What we implemented
- Created `engine.js`: UMD module exporting all required constants (TERRAIN, DIR, ENEMY_TYPE, ENEMY_POINTS, ENEMY_HP, GRID, CELL, TANK_SIZE)
- Created `test/engine.test.cjs`: Single test verifying the module loads correctly and exports the constants with the expected values

## TDD Evidence
### RED phase
- Command: `node --test test/engine.test.cjs`
- Output snippet:
  ```
  Error: Cannot find module '../engine.js'
  Require stack:
  - /mnt/d/codes/ai/practice/spec-power/test/engine.test.cjs
  ```
- Why expected: `engine.js` didn't exist yet

### GREEN phase
- Command: `node --test test/engine.test.cjs`
- Output snippet:
  ```
  ✔ Engine 模块可加载并导出常量 (0.3485ms)
  ℹ tests 1
  ℹ pass 1
  ℹ fail 0
  ```

## Files changed
- `engine.js` (new)
- `test/engine.test.cjs` (new)

## Git info
- Base SHA: 30b9dc0 (from initial state)
- Head SHA: 82a7c2b

## Self-review
- ✅ All 8 constants are exported with exact values from the Interfaces section
- ✅ UMD pattern works for both Node require and browser script loading
- ✅ No extra functions/logic added (YAGNI)
- ✅ Test verifies module loading and constant values
- ✅ Commit message is correct and only includes required files
