# 实现任务

## 文件结构

- `Create: engine.js` - 纯游戏逻辑（状态、地形规则、坦克/子弹、碰撞、AI、刷新、胜负、计分），UMD 包装，无 DOM/Canvas 依赖，可被浏览器 `<script>` 与 Node `require` 同时加载
- `Create: index.html` - 入口：HTML/CSS + Canvas 三层渲染 + 键盘输入 + `requestAnimationFrame` 游戏循环，通过 `<script src="engine.js">` 加载逻辑
- `Create: test/engine.test.cjs` - 使用 Node 内置 `node:test` 与 `node:assert` 的零依赖单测，覆盖 engine.js 全部纯逻辑
- `Create: .gitignore` - 忽略 node 调试产物（如有）
- 说明：本项目用 git 跟踪 review SHA；Batch 1 执行 `git init`。实现文件置于仓库根目录（打开 `index.html` 即玩）。

## 接口

engine.js 导出（UMD，挂载到 `module.exports` 或 `window.Engine`）：

- 常量：`TERRAIN{EMPTY:0,BRICK:1,OCEAN:2,STEEL:3,GRASS:4}`、`DIR{UP:0,DOWN:1,LEFT:2,RIGHT:3}`、`ENEMY_TYPE{BASIC:0,FAST:1,POWER:2,ARMOR:3}`、`ENEMY_POINTS{0:100,1:200,2:300,3:400}`、`ENEMY_HP{0:1,1:1,2:1,3:4}`
- `GRID=26`、`CELL=24`、`TANK_SIZE=2`（2×2 子格）
- `createGame() -> state`：`{map, player, enemies[], bullets[], lives, score, spawned, destroyed, spawnTimer, spawnCycle, status, paused}`
- `loadMap() -> Grid`：深拷贝 `INITIAL_MAP`（26×26）
- `isBlockingTerrain(cell) -> bool`：brick/ocean/steel 阻挡坦克
- `bulletTerrainEffect(cell) -> {consumed, destroysTerrain}`：brick->{true,true}、steel->{true,false}、ocean/grass/empty->{false,false}
- `canTankOccupy(state, x, y, ignoreTank) -> bool`：2×2 占位 vs 地形/边界/他坦
- `moveTank(state, tank, dir) -> bool`、`fire(state, tank) -> bool`
- `step(state, dt, input)`：主仿真步（移动/子弹/AI/刷新/碰撞/胜负）
- `spawnEnemy(state) -> bool`、`enemyAI(state, enemy, dt)`
- `destroyTank(state, tank)`、`hitBase(state)`、`resetGame(state)`、`togglePause(state)`
- `handleInput(state, input)`：处理玩家移动/开火/暂停/重启

### 跨批次产出
- **Batch 1 -> 全部**：`createGame`、UMD 加载、测试运行器
- **Batch 2 -> 3,4,5**：`map`、`isBlockingTerrain`、`bulletTerrainEffect`、`canTankOccupy`
- **Batch 3 -> 4,5**：坦克实体、`moveTank`、`fire`
- **Batch 4 -> 5,6**：`bullets`、`stepBullets`、碰撞判定
- **Batch 5 -> 6**：`spawnEnemy`、`enemyAI`、`enemies`
- **Batch 6 -> 7**：`step`、`destroyTank`、`hitBase`、`resetGame`、`togglePause`、胜负/计分
- **Batch 7**：`index.html` 消费 engine.js 全部 API

---

## 1. Batch 1: 项目脚手架与模块加载

- [ ] **1.1 编写失败的测试**

```js
// test/engine.test.cjs
const { test } = require('node:test');
const assert = require('node:assert');
const Engine = require('../engine.js');

test('Engine 模块可加载并导出常量', () => {
  assert.strictEqual(Engine.TERRAIN.BRICK, 1);
  assert.strictEqual(Engine.DIR.UP, 0);
  assert.strictEqual(Engine.ENEMY_TYPE.ARMOR, 3);
  assert.strictEqual(Engine.GRID, 26);
});
```

**Files**: `Create: test/engine.test.cjs`

- [ ] **1.2 运行测试并确认失败**

Run: `node --test test/`
Expected: FAIL - "Cannot find module '../engine.js'"

- [ ] **1.3 实现最小化代码**

```js
// engine.js
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Engine = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const TERRAIN = { EMPTY: 0, BRICK: 1, OCEAN: 2, STEEL: 3, GRASS: 4 };
  const DIR = { UP: 0, DOWN: 1, LEFT: 2, RIGHT: 3 };
  const ENEMY_TYPE = { BASIC: 0, FAST: 1, POWER: 2, ARMOR: 3 };
  const ENEMY_POINTS = { 0: 100, 1: 200, 2: 300, 3: 400 };
  const ENEMY_HP = { 0: 1, 1: 1, 2: 1, 3: 4 };
  const GRID = 26, CELL = 24, TANK_SIZE = 2;
  return { TERRAIN, DIR, ENEMY_TYPE, ENEMY_POINTS, ENEMY_HP, GRID, CELL, TANK_SIZE };
});
```

**Files**: `Create: engine.js`
**Interfaces**: Produces `Engine` 模块 - 被 Batch 2-7 消费

- [ ] **1.4 运行测试并确认通过**

Run: `node --test test/`
Expected: PASS

- [ ] **1.5 初始化 git 并提交**

```bash
git init
printf 'node_modules/\n.DS_Store\n' > .gitignore
git add .gitignore engine.js test/engine.test.cjs changes/tank-battle-web
git commit -m "feat: scaffold engine.js module and test runner"
```

---

## 2. Batch 2: 地形与地图

- [ ] **2.1 编写失败的测试**

```js
test('loadMap 返回 26x26 网格且含五种地形', () => {
  const E = Engine; const m = E.loadMap();
  assert.strictEqual(m.length, 26);
  assert.strictEqual(m[0].length, 26);
  const types = new Set([].concat(...m));
  for (const t of [E.TERRAIN.EMPTY, E.TERRAIN.BRICK, E.TERRAIN.OCEAN, E.TERRAIN.STEEL, E.TERRAIN.GRASS]) {
    assert.ok(types.has(t), `缺少地形 ${t}`);
  }
});

test('isBlockingTerrain: brick/ocean/steel 阻挡，empty/grass 不阻挡', () => {
  const T = Engine.TERRAIN;
  assert.strictEqual(Engine.isBlockingTerrain(T.EMPTY), false);
  assert.strictEqual(Engine.isBlockingTerrain(T.GRASS), false);
  assert.strictEqual(Engine.isBlockingTerrain(T.BRICK), true);
  assert.strictEqual(Engine.isBlockingTerrain(T.OCEAN), true);
  assert.strictEqual(Engine.isBlockingTerrain(T.STEEL), true);
});

test('bulletTerrainEffect: 砖块消耗并破坏, 钢铁消耗不破坏, 海洋/草地/空白穿过', () => {
  const T = Engine.TERRAIN;
  assert.deepStrictEqual(Engine.bulletTerrainEffect(T.BRICK), { consumed: true, destroysTerrain: true });
  assert.deepStrictEqual(Engine.bulletTerrainEffect(T.STEEL), { consumed: true, destroysTerrain: false });
  assert.deepStrictEqual(Engine.bulletTerrainEffect(T.OCEAN), { consumed: false, destroysTerrain: false });
  assert.deepStrictEqual(Engine.bulletTerrainEffect(T.GRASS), { consumed: false, destroysTerrain: false });
  assert.deepStrictEqual(Engine.bulletTerrainEffect(T.EMPTY), { consumed: false, destroysTerrain: false });
});

test('子弹击中砖块仅破坏该格, 邻格完好', () => {
  const s = Engine.createGame();
  const T = Engine.TERRAIN;
  s.map[5][5] = T.BRICK; s.map[5][6] = T.BRICK;
  Engine.applyBulletToCell(s, 5, 5);
  assert.strictEqual(s.map[5][5], T.EMPTY);
  assert.strictEqual(s.map[5][6], T.BRICK);
});
```

**Files**: `Modify: test/engine.test.cjs`

- [ ] **2.2 运行测试并确认失败**

Run: `node --test test/`
Expected: FAIL - "Engine.loadMap is not a function"

- [ ] **2.3 实现最小化代码**

在 engine.js factory 内增加：`INITIAL_MAP`（26×26 手设计布局，含五地形、底部大本营+砖墙、3 顶部刷新点、玩家出生点）、`loadMap()`（深拷贝）、`isBlockingTerrain(cell)`、`bulletTerrainEffect(cell)`、`applyBulletToCell(state, cy, cx)`（按 effect 改 map）、`createGame()`（初始化 state，map=loadMap()，lives=3，score=0，spawned=0，destroyed=0，status='playing'）。

**Files**: `Modify: engine.js`
**Interfaces**: Produces `loadMap/isBlockingTerrain/bulletTerrainEffect/applyBulletToCell/createGame` - 被 Batch 3-6 消费

- [ ] **2.4 运行测试并确认通过**

Run: `node --test test/`
Expected: PASS

- [ ] **2.5 提交**

```bash
git add engine.js test/engine.test.cjs
git commit -m "feat: terrain grid, map, and terrain rules"
```

---

## 3. Batch 3: 坦克移动与碰撞

- [ ] **3.1 编写失败的测试**

```js
test('canTankOccupy: 越界/阻挡地形/他坦均不可占据', () => {
  const E = Engine; const s = E.createGame(); const T = E.TERRAIN;
  // 越界
  assert.strictEqual(E.canTankOccupy(s, -1, 0, null), false);
  assert.strictEqual(E.canTankOccupy(s, 25, 25, null), false); // 2x2 越界
  // 阻挡地形
  s.map[10][10] = T.STEEL;
  assert.strictEqual(E.canTankOccupy(s, 9, 9, null), false);
  // 空地可占据
  assert.strictEqual(E.canTankOccupy(s, 13, 13, null), true);
  // 他坦阻挡
  s.enemies.push({ x: 0, y: 0, dir: E.DIR.DOWN, type: 0, hp: 1 });
  assert.strictEqual(E.canTankOccupy(s, 0, 0, null), false);
});

test('moveTank: 沿方向移动并改朝向; 被阻挡则不动', () => {
  const E = Engine; const s = E.createGame();
  s.player = { x: 13, y: 20, dir: E.DIR.UP, alive: true, invulnTimer: 0, bullet: null };
  const moved = E.moveTank(s, s.player, E.DIR.LEFT);
  assert.strictEqual(s.player.dir, E.DIR.LEFT);
  assert.strictEqual(moved, true);
  assert.strictEqual(s.player.x, 12);
});

test('moveTank: 边界处被阻挡', () => {
  const E = Engine; const s = E.createGame();
  s.player = { x: 0, y: 20, dir: E.DIR.RIGHT, alive: true, invulnTimer: 0, bullet: null };
  assert.strictEqual(E.moveTank(s, s.player, E.DIR.LEFT), false);
  assert.strictEqual(s.player.x, 0);
});

test('无对角移动: 一次只改一个轴', () => {
  const E = Engine; const s = E.createGame();
  s.player = { x: 13, y: 20, dir: E.DIR.UP, alive: true, invulnTimer: 0, bullet: null };
  E.moveTank(s, s.player, E.DIR.UP);
  assert.strictEqual(s.player.y, 19); // 仅 y 变
  assert.strictEqual(s.player.x, 13);
});
```

**Files**: `Modify: test/engine.test.cjs`

- [ ] **3.2 运行测试并确认失败**

Run: `node --test test/`
Expected: FAIL - "Engine.canTankOccupy is not a function"

- [ ] **3.3 实现最小化代码**

实现 `canTankOccupy(state, x, y, ignoreTank)`（检查 2×2 占位 [x..x+1, y..y+1] 是否越界或含 isBlockingTerrain 或与其他坦克重叠，ignoreTank 可排除自身）、`moveTank(state, tank, dir)`（设 dir；计算下一格 (x±1/y±1)；canTankOccupy 通过则更新位置，否则不动；返回是否移动）。

**Files**: `Modify: engine.js`
**Interfaces**: Produces `canTankOccupy/moveTank` - 被 Batch 4,5 消费

- [ ] **3.4 运行测试并确认通过**

Run: `node --test test/`
Expected: PASS

- [ ] **3.5 提交**

```bash
git add engine.js test/engine.test.cjs
git commit -m "feat: tank movement and AABB collision"
```

---

## 4. Batch 4: 子弹与战斗

- [ ] **4.1 编写失败的测试**

```js
test('fire: 生成朝向方向的子弹; 单坦单发', () => {
  const E = Engine; const s = E.createGame();
  s.player = { x: 13, y: 20, dir: E.DIR.RIGHT, alive: true, invulnTimer: 0, bullet: null };
  assert.strictEqual(E.fire(s, s.player), true);
  assert.ok(s.player.bullet);
  assert.strictEqual(s.player.bullet.dir, E.DIR.RIGHT);
  assert.strictEqual(E.fire(s, s.player), false); // 已有子弹不能再射
});

test('子弹直线移动直到越界被移除', () => {
  const E = Engine; const s = E.createGame();
  s.player.bullet = { x: 25, y: 20, dir: E.DIR.RIGHT, owner: s.player };
  for (let i = 0; i < 5; i++) E.stepBullets(s, 1);
  assert.strictEqual(s.player.bullet, null); // 越界移除
});

test('子弹击中砖块: 破坏该格并消耗', () => {
  const E = Engine; const s = E.createGame(); const T = E.TERRAIN;
  s.map[20][14] = T.BRICK;
  s.player.bullet = { x: 13, y: 20, dir: E.DIR.RIGHT, owner: s.player };
  E.stepBullets(s, 1);
  assert.strictEqual(s.player.bullet, null);
});

test('子弹击中钢铁: 消耗但钢铁完好', () => {
  const E = Engine; const s = E.createGame(); const T = E.TERRAIN;
  s.map[20][14] = T.STEEL;
  s.player.bullet = { x: 13, y: 20, dir: E.DIR.RIGHT, owner: s.player };
  E.stepBullets(s, 1);
  assert.strictEqual(s.player.bullet, null);
  assert.strictEqual(s.map[20][14], T.STEEL);
});

test('子弹穿过海洋不消耗', () => {
  const E = Engine; const s = E.createGame(); const T = E.TERRAIN;
  s.map[20][14] = T.OCEAN;
  s.player.bullet = { x: 13, y: 20, dir: E.DIR.RIGHT, owner: s.player };
  E.stepBullets(s, 1);
  assert.ok(s.player.bullet); // 仍存在
});

test('子弹击毁一血坦克并消耗; 装甲需多击', () => {
  const E = Engine; const s = E.createGame();
  const e = { x: 15, y: 20, dir: E.DIR.LEFT, type: E.ENEMY_TYPE.BASIC, hp: 1, bullet: null };
  s.enemies.push(e);
  s.player.bullet = { x: 14, y: 20, dir: E.DIR.RIGHT, owner: s.player };
  E.stepBullets(s, 1);
  assert.strictEqual(s.enemies.length, 0);
  const armor = { x: 15, y: 20, dir: E.DIR.LEFT, type: E.ENEMY_TYPE.ARMOR, hp: 4, bullet: null };
  s.enemies.push(armor);
  s.player.bullet = { x: 14, y: 20, dir: E.DIR.RIGHT, owner: s.player };
  E.stepBullets(s, 1);
  assert.strictEqual(s.enemies.length, 1);
  assert.strictEqual(s.enemies[0].hp, 3);
});

test('两子弹相撞均消', () => {
  const E = Engine; const s = E.createGame();
  s.player.bullet = { x: 14, y: 20, dir: E.DIR.RIGHT, owner: s.player };
  const e = { x: 16, y: 20, dir: E.DIR.LEFT, type: 0, hp: 1, bullet: { x: 16, y: 20, dir: E.DIR.LEFT, owner: null } };
  s.enemies.push(e);
  E.stepBullets(s, 1);
  assert.strictEqual(s.player.bullet, null);
  assert.strictEqual(e.bullet, null);
});
```

**Files**: `Modify: test/engine.test.cjs`

- [ ] **4.2 运行测试并确认失败**

Run: `node --test test/`
Expected: FAIL - "Engine.fire is not a function"

- [ ] **4.3 实现最小化代码**

实现 `fire(state, tank)`（tank.bullet 为空时按朝向生成子弹，返回 bool）、`stepBullets(state, dt)`（每子弹按 dir/speed 前进；越界移除；进格调用 bulletTerrainEffect 处理砖/钢/海洋草地；与坦克 AABB 判定击毁（玩家无敌期不毁；装甲 hp--）；子弹-子弹 AABB 对消）。子弹位置用子格整数步进（每步 1 格）避免穿墙。

**Files**: `Modify: engine.js`
**Interfaces**: Produces `fire/stepBullets` - 被 Batch 5,6 消费

- [ ] **4.4 运行测试并确认通过**

Run: `node --test test/`
Expected: PASS

- [ ] **4.5 提交**

```bash
git add engine.js test/engine.test.cjs
git commit -m "feat: bullets and combat collisions"
```

---

## 5. Batch 5: 敌方刷新与 AI

- [ ] **5.1 编写失败的测试**

```js
test('spawnEnemy: 仅在 spawned<20 且同屏<4 时刷新; 从顶部三点之一出生', () => {
  const E = Engine; const s = E.createGame();
  const SPY = [Engine.SPAWN_POINTS[0], Engine.SPAWN_POINTS[1], Engine.SPAWN_POINTS[2]];
  assert.strictEqual(E.spawnEnemy(s), true);
  assert.strictEqual(s.spawned, 1);
  assert.strictEqual(s.enemies.length, 1);
  const sp = s.enemies[0];
  assert.ok(sp.y < 2, '敌方应在顶部');
  // 填满 4 个
  E.spawnEnemy(s); E.spawnEnemy(s); E.spawnEnemy(s);
  assert.strictEqual(s.enemies.length, 4);
  assert.strictEqual(E.spawnEnemy(s), false); // 同屏已满
});

test('刷新满 20 后停止', () => {
  const E = Engine; const s = E.createGame();
  s.spawned = 20;
  assert.strictEqual(E.spawnEnemy(s), false);
});

test('AI: 遇阻挡改向; 周期开火; 向下偏置', () => {
  const E = Engine; const s = E.createGame();
  const e = { x: 0, y: 0, dir: E.DIR.LEFT, type: 0, hp: 1, fireTimer: 0, turnTimer: 1, bullet: null };
  s.enemies.push(e);
  // 朝左但已在 x=0 边界 -> 应改向
  E.enemyAI(s, e, 1);
  assert.notStrictEqual(e.dir, E.DIR.LEFT);
  // 开火计时器到 0 -> 开火
  e.fireTimer = 0;
  E.enemyAI(s, e, 1);
  assert.ok(e.bullet, '应已开火');
});

test('刷新点被占用时改选或延迟', () => {
  const E = Engine; const s = E.createGame();
  // 在第一刷新点放一辆坦克
  s.enemies.push({ x: E.SPAWN_POINTS[0].x, y: E.SPAWN_POINTS[0].y, dir: 1, type: 0, hp: 1, fireTimer: 0, turnTimer: 1, bullet: null });
  const before = s.enemies.length;
  E.spawnEnemy(s); // 应改选其他点
  assert.ok(s.enemies.length === before + 1 || s.enemies.length === before, '改选或延迟, 不重叠');
});
```

**Files**: `Modify: test/engine.test.cjs`

- [ ] **5.2 运行测试并确认失败**

Run: `node --test test/`
Expected: FAIL - "Engine.SPAWN_POINTS is undefined"

- [ ] **5.3 实现最小化代码**

实现 `SPAWN_POINTS`（3 个顶部坐标常量）、`spawnEnemy(state)`（spawned<20 且 enemies.length<4 时，按 spawnCycle 选点，被占则尝试下一空点，都占则返回 false 不刷；类型加权随机；spawned++；返回 bool）、`enemyAI(state, e, dt)`（turnTimer 倒计时或遇障 -> 加权随机选新方向，DOWN 权重更高；fireTimer 倒计时到 0 -> fire；移动由 step 统一调用 moveTank）。

**Files**: `Modify: engine.js`
**Interfaces**: Produces `SPAWN_POINTS/spawnEnemy/enemyAI` - 被 Batch 6 消费

- [ ] **5.4 运行测试并确认通过**

Run: `node --test test/`
Expected: PASS

- [ ] **5.5 提交**

```bash
git add engine.js test/engine.test.cjs
git commit -m "feat: enemy spawning and semi-random AI"
```

---

## 6. Batch 6: 游戏流程（命/胜负/计分/暂停/重启）

- [ ] **6.1 编写失败的测试**

```js
test('玩家被击毁消耗 1 命; 仍有命则复活+无敌', () => {
  const E = Engine; const s = E.createGame();
  s.lives = 3;
  E.destroyTank(s, s.player);
  assert.strictEqual(s.lives, 2);
  assert.ok(s.player.alive);
  assert.ok(s.player.invulnTimer > 0);
});

test('第三命耗尽即失败', () => {
  const E = Engine; const s = E.createGame();
  s.lives = 1;
  E.destroyTank(s, s.player);
  assert.strictEqual(s.status, 'lost');
});

test('消灭第 20 个敌方获胜', () => {
  const E = Engine; const s = E.createGame();
  s.destroyed = 19;
  const e = { x: 15, y: 20, dir: 1, type: E.ENEMY_TYPE.BASIC, hp: 1, bullet: null };
  s.enemies.push(e);
  s.player.bullet = { x: 14, y: 20, dir: E.DIR.RIGHT, owner: s.player };
  E.stepBullets(s, 1); // 击毁第20个
  assert.strictEqual(s.destroyed, 20);
  assert.strictEqual(s.status, 'won');
});

test('击毁敌方加分: basic=100', () => {
  const E = Engine; const s = E.createGame();
  const e = { x: 15, y: 20, dir: 1, type: E.ENEMY_TYPE.BASIC, hp: 1, bullet: null };
  s.enemies.push(e);
  s.player.bullet = { x: 14, y: 20, dir: E.DIR.RIGHT, owner: s.player };
  E.stepBullets(s, 1);
  assert.strictEqual(s.score, 100);
  assert.strictEqual(s.destroyed, 1);
});

test('大本营被任意子弹击中即失败', () => {
  const E = Engine; const s = E.createGame();
  s.player.bullet = { x: E.BASE_POS.x, y: E.BASE_POS.y, dir: E.DIR.RIGHT, owner: s.player };
  E.stepBullets(s, 1);
  assert.strictEqual(s.status, 'lost');
});

test('resetGame 恢复初始: 3命/0敌/0分/地图复原', () => {
  const E = Engine; const s = E.createGame();
  s.lives = 1; s.score = 500; s.destroyed = 5; s.spawned = 5; s.status = 'lost';
  E.resetGame(s);
  assert.strictEqual(s.lives, 3);
  assert.strictEqual(s.score, 0);
  assert.strictEqual(s.destroyed, 0);
  assert.strictEqual(s.spawned, 0);
  assert.strictEqual(s.status, 'playing');
});

test('togglePause 冻结/恢复', () => {
  const E = Engine; const s = E.createGame();
  E.togglePause(s);
  assert.strictEqual(s.paused, true);
  E.togglePause(s);
  assert.strictEqual(s.paused, false);
});
```

**Files**: `Modify: test/engine.test.cjs`

- [ ] **6.2 运行测试并确认失败**

Run: `node --test test/`
Expected: FAIL - "Engine.destroyTank is not a function"

- [ ] **6.3 实现最小化代码**

实现 `BASE_POS`（大本营坐标常量）、`destroyTank(state, tank)`（玩家：lives--，>0 则复活到出生点+invulnTimer=无敌时长，==0 则 status='lost'；敌方：从 enemies 移除，destroyed++，score+=ENEMY_POINTS[type]，destroyed==20 则 status='won'）、`hitBase(state)`（status='lost'，在 stepBullets 检测子弹击中 BASE_POS 时调用）、`resetGame(state)`（map=loadMap()，lives=3，score=0，spawned=0，destroyed=0，enemies=[]，bullets 清空，status='playing'，paused=false，重置 player）、`togglePause(state)`、`step(state, dt, input)`（paused 或 status!='playing' 时直接返回；否则处理输入、moveTank、enemyAI+moveTank、spawnEnemy(spawnTimer)、stepBullets、无敌计时器递减）、`handleInput(state, input)`（move/fire/pause/restart）。

**Files**: `Modify: engine.js`
**Interfaces**: Produces `step/destroyTank/hitBase/resetGame/togglePause/handleInput/BASE_POS` - 被 Batch 7 消费

- [ ] **6.4 运行测试并确认通过**

Run: `node --test test/`
Expected: PASS

- [ ] **6.5 提交**

```bash
git add engine.js test/engine.test.cjs
git commit -m "feat: game flow, lives, win/lose, scoring, pause, reset"
```

---

## 7. Batch 7: 渲染与输入（index.html）

- [ ] **7.1 编写输入映射的失败测试**

```js
test('handleInput: move 设置玩家朝向并尝试移动; fire 开火; pause 切换; restart 重置', () => {
  const E = Engine; const s = E.createGame();
  s.player = { x: 13, y: 20, dir: E.DIR.UP, alive: true, invulnTimer: 0, bullet: null };
  E.handleInput(s, { type: 'move', dir: E.DIR.LEFT });
  assert.strictEqual(s.player.dir, E.DIR.LEFT);
  E.handleInput(s, { type: 'fire' });
  assert.ok(s.player.bullet);
  E.handleInput(s, { type: 'pause' });
  assert.strictEqual(s.paused, true);
  s.status = 'lost';
  E.handleInput(s, { type: 'restart' });
  assert.strictEqual(s.status, 'playing');
});
```

**Files**: `Modify: test/engine.test.cjs`

- [ ] **7.2 运行测试并确认失败**

Run: `node --test test/`
Expected: FAIL - "Engine.handleInput is not a function"（如 Batch 6 已实现则 PASS，跳至 7.3）

- [ ] **7.3 实现 index.html：Canvas 三层渲染 + 键盘输入 + 游戏循环**

```html
<!-- index.html 关键结构 -->
<canvas id="c" width="720" height="624"></canvas>
<script src="engine.js"></script>
<script>
  const E = Engine, ctx = document.getElementById('c').getContext('2d');
  let state = E.createGame();
  const keys = {};
  // 渲染：1)地形底层(空/砖/海/钢) 2)坦克+子弹+大本营 3)草地覆盖层 4)HUD侧栏
  function render() { /* 按 E.TERRAIN/E.ENEMY_TYPE 着色; 草地最后画; 炮管指示朝向 */ }
  // 输入：方向键+WASD move, Space+J fire, P+Esc pause, Enter/R restart
  document.addEventListener('keydown', e => { keys[e.key] = true; /* 派发 fire/pause/restart */ });
  document.addEventListener('keyup', e => { keys[e.key] = false; });
  // 循环：固定步长更新 + rAF 渲染
  function loop(t) { E.step(state, dt, currentInput()); render(); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);
</script>
```

实现要点：三层绘制顺序（草地最后以遮盖坦克）；坦克炮管按 `dir` 指示；HUD 侧栏显示 `lives/score/(20-destroyed)`；按住方向键持续移动（每步调用 `handleInput({type:'move',dir})`）；无敌期坦克闪烁；胜负/暂停时叠加半透明结算层与提示。

**Files**: `Create: index.html`
**Interfaces**: 消费 engine.js 全部 API

- [ ] **7.4 运行测试并人工核验渲染/输入**

Run: `node --test test/`（逻辑测试 PASS）+ 浏览器打开 `index.html` 人工核验：
- 五地形外观可区分；草地遮盖坦克；炮管指示朝向
- 方向键/WASD 移动、Space/J 开火、P/Esc 暂停、Enter/R 重启均生效
- 敌方从顶部 3 点定时刷新、同屏 ≤4、累计 20
- 胜利（消灭20）/失败（3命耗尽或大本营被击中）触发结算界面
Expected: 逻辑测试 PASS；人工核验全部通过

- [ ] **7.5 提交**

```bash
git add index.html engine.js test/engine.test.cjs
git commit -m "feat: canvas rendering, keyboard input, and game loop"
```
