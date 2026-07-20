# w2 Fix Report

## Changes Made

### 1. Critical - Missing export INITIAL_MAP (engine.js:100)
Before:
```javascript
return { TERRAIN, DIR, ENEMY_TYPE, ENEMY_POINTS, ENEMY_HP, GRID, CELL, TANK_SIZE, loadMap, isBlockingTerrain, bulletTerrainEffect, applyBulletToCell, createGame };
```
After:
```javascript
return { TERRAIN, DIR, ENEMY_TYPE, ENEMY_POINTS, ENEMY_HP, GRID, CELL, TANK_SIZE, INITIAL_MAP, loadMap, isBlockingTerrain, bulletTerrainEffect, applyBulletToCell, createGame };
```

### 2. Minor - Test template-literal typo (test/engine.test.cjs:18)
Before:
```javascript
assert.ok(types.has(t), '缺少地形 ${t}');
```
After:
```javascript
assert.ok(types.has(t), `缺少地形 ${t}`);
```

## Test Results
Command: `node --test test/engine.test.cjs`
Output:
```
✔ Engine 模块可加载并导出常量 (0.401512ms)
✔ loadMap 返回 26×26 网格且含五种地形 (0.133816ms)
✔ isBlockingTerrain: brick/ocean/steel 阻挡, empty/grass 不阻挡 (0.07733ms)
✔ bulletTerrainEffect: 砖块消耗并破坏, 钢铁消耗不破坏, 海洋/草地/空白穿过 (0.79749ms)
✔ 子弹击中砖块仅破坏该格, 邻格完好 (0.174926ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 56.840516
```

## Commit Information
- Base Commit: 25ecf52
- Head Commit: 35076f3
