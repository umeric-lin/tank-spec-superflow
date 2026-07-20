# Wave 2 (w2) Implementation Report

## What was implemented
- Added `INITIAL_MAP`: 26×26 grid with all 5 terrain types (EMPTY, BRICK, OCEAN, STEEL, GRASS), base at bottom-center (surrounded by bricks), 3 enemy spawn points at top, and player spawn near bottom.
- Added `loadMap()`: Deep copies `INITIAL_MAP` to prevent mutations during play from affecting the original.
- Added `isBlockingTerrain(cell)`: Returns true for BRICK/OCEAN/STEEL, false for EMPTY/GRASS.
- Added `bulletTerrainEffect(cell)`:
  - BRICK: { consumed: true, destroysTerrain: true }
  - STEEL: { consumed: true, destroysTerrain: false }
  - OCEAN/GRASS/EMPTY: { consumed: false, destroysTerrain: false }
- Added `applyBulletToCell(state, cy, cx)`: Modifies `state.map` to set cell to EMPTY if `bulletTerrainEffect` says it destroys terrain.
- Added `createGame()`: Returns initial game state with map loaded, player at spawn, lives=3, etc.

## TDD Evidence
### RED (Step 2.2)
Command: `node --test test/engine.test.cjs`
Output (failing):
```
✔ Engine 模块可加载并导出常量 (0.462222ms)
✖ loadMap 返回 26×26 网格且含五种地形 (0.177706ms)
  TypeError: E.loadMap is not a function
✖ isBlockingTerrain: brick/ocean/steel 阻挡, empty/grass 不阻挡 (0.070106ms)
  TypeError: Engine.isBlockingTerrain is not a function
✖ bulletTerrainEffect: 砖块消耗并破坏, 钢铁消耗不破坏, 海洋/草地/空白穿过 (0.068922ms)
  TypeError: Engine.bulletTerrainEffect is not a function
✖ 子弹击中砖块仅破坏该格, 邻格完好 (0.063927ms)
  TypeError: Engine.createGame is not a function
```
Why expected: None of the new functions were defined yet.

### GREEN (Step 2.4)
Command: `node --test test/engine.test.cjs`
Output (passing):
```
✔ Engine 模块可加载并导出常量 (0.497711ms)
✔ loadMap 返回 26×26 网格且含五种地形 (0.134921ms)
✔ isBlockingTerrain: brick/ocean/steel 阻挡, empty/grass 不阻挡 (0.1158ms)
✔ bulletTerrainEffect: 砖块消耗并破坏, 钢铁消耗不破坏, 海洋/草地/空白穿过 (0.574009ms)
✔ 子弹击中砖块仅破坏该格, 邻格完好 (0.127507ms)
```

## Files changed
- `engine.js`: Added all the new functions and INITIAL_MAP
- `test/engine.test.cjs`: Added the 4 new tests for Wave 2

## Commit info
- Base SHA: 82a7c2bd0127faead3027df2e7505907fafc8495 (short: 82a7c2b)
- Head SHA: 25ecf522135812bfdad104ab6ca772f74e6d4652 (short: 25ecf52)

## INITIAL_MAP layout description
- Enemy spawn points (top): (4,0), (12,0), (20,0) (y, x)
- Base area (bottom-center): (12,24)-(13,25) (2x2) surrounded by brick walls
- Player spawn (near bottom): (11,22)-(12,23)
- Terrain distribution:
  - Brick clusters at (4-7,4-7), (4-7,18-21), (12-15,8-11), (12-15,14-17), (18-21,4-7), (18-21,18-21)
  - Steel blocks at (8,12-13), (17,12-13)
  - Ocean patches at (10-12,2-4), (10-12,21-23)
  - Grass patches at (14-16,1-3), (14-16,22-24)

## Self-review findings
- ✅ All 6 required exports are present: loadMap, isBlockingTerrain, bulletTerrainEffect, applyBulletToCell, createGame
- ✅ INITIAL_MAP contains all 5 terrain types
- ✅ loadMap() correctly deep copies INITIAL_MAP
- ✅ No scope creep: didn't implement BASE_POS, SPAWN_POINTS, tank movement, bullets, or AI (those are for later waves)
- ✅ Tests verify grid dimensions, terrain set, blocking behavior, bullet effect, and single-cell destruction
