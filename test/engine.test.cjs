const { test } = require('node:test');
const assert = require('node:assert');
const Engine = require('../engine.js');

test('Engine 模块可加载并导出常量', () => {
  assert.strictEqual(Engine.TERRAIN.BRICK, 1);
  assert.strictEqual(Engine.DIR.UP, 0);
  assert.strictEqual(Engine.ENEMY_TYPE.ARMOR, 3);
  assert.strictEqual(Engine.GRID, 26);
});

test('loadMap 返回 26×26 网格且含五种地形', () => {
  const E = Engine; const m = E.loadMap();
  assert.strictEqual(m.length, 26);
  assert.strictEqual(m[0].length, 26);
  const types = new Set([].concat(...m));
  for (const t of [E.TERRAIN.EMPTY, E.TERRAIN.BRICK, E.TERRAIN.OCEAN, E.TERRAIN.STEEL, E.TERRAIN.GRASS]) {
    assert.ok(types.has(t), `缺少地形 ${t}`);
  }
});

test('isBlockingTerrain: brick/ocean/steel 阻挡, empty/grass 不阻挡', () => {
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

test('canTankOccupy: 越界/阻挡地形/他坦均不可占据', () => {
  const E = Engine; const s = E.createGame(); const T = E.TERRAIN;
  // 越界
  assert.strictEqual(E.canTankOccupy(s, -1, 0, null), false);
  assert.strictEqual(E.canTankOccupy(s, 25, 25, null), false); // 2x2 越界
  // 阻挡地形
  s.map[10][10] = T.STEEL;
  assert.strictEqual(E.canTankOccupy(s, 9, 9, null), false);
  // 空地可占据: first clear some empty space (since initial map has bricks at 13,13-14 area)
  for (let dy = 0; dy < E.TANK_SIZE; dy++) {
    for (let dx = 0; dx < E.TANK_SIZE; dx++) {
      s.map[13 + dy][13 + dx] = T.EMPTY;
    }
  }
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
  e.bullet.owner = e;
  E.stepBullets(s, 1);
  assert.strictEqual(s.player.bullet, null);
  assert.strictEqual(e.bullet, null);
});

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

// ---- bugfix: tank-battle-web-bugfix (5 fixes) ----

test('玩家出生点在基地左侧 {8,24}', () => {
  const E = Engine; const s = E.createGame();
  assert.strictEqual(E.PLAYER_SPAWN.x, 8);
  assert.strictEqual(E.PLAYER_SPAWN.y, 24);
  assert.strictEqual(s.player.x, E.PLAYER_SPAWN.x);
  assert.strictEqual(s.player.y, E.PLAYER_SPAWN.y);
});

test('createGame 初始状态为 start; step 在 start 时不推进', () => {
  const E = Engine; const s = E.createGame();
  assert.strictEqual(s.status, 'start');
  const startY = s.player.y;
  E.step(s, 1, { type: 'move', dir: E.DIR.UP });
  assert.strictEqual(s.player.y, startY); // 开始界面冻结
});

test('step 移动节流: 每 MOVE_INTERVAL 步移动一次 (降速)', () => {
  const E = Engine; const s = E.createGame();
  s.status = 'playing';
  s.spawnTimer = 999; // 避免敌人刷新干扰
  s.player = { x: 13, y: 20, dir: E.DIR.UP, alive: true, invulnTimer: 0, bullet: null };
  // 第 1 步: tick=1, canMove=false -> 转向但不前进
  E.step(s, 1, { type: 'move', dir: E.DIR.UP });
  assert.strictEqual(s.player.dir, E.DIR.UP);
  assert.strictEqual(s.player.y, 20);
  // 第 2 步: tick=2, canMove=true -> 前进一格
  E.step(s, 1, { type: 'move', dir: E.DIR.UP });
  assert.strictEqual(s.player.y, 19);
});

test('玩家被击毁后在出生点复活', () => {
  const E = Engine; const s = E.createGame();
  s.status = 'playing';
  s.player.x = 13; s.player.y = 20; // 偏离出生点
  s.lives = 3;
  E.destroyTank(s, s.player);
  assert.strictEqual(s.player.x, E.PLAYER_SPAWN.x);
  assert.strictEqual(s.player.y, E.PLAYER_SPAWN.y);
  assert.ok(s.player.invulnTimer > 0);
});

test('resetGame 将玩家重置到出生点', () => {
  const E = Engine; const s = E.createGame();
  s.player.x = 0; s.player.y = 0;
  E.resetGame(s);
  assert.strictEqual(s.player.x, E.PLAYER_SPAWN.x);
  assert.strictEqual(s.player.y, E.PLAYER_SPAWN.y);
});

test('子弹命中正前方两格: 向上开火破坏邻列砖块 (修复只消右半)', () => {
  const E = Engine; const s = E.createGame(); const T = E.TERRAIN;
  // UP 子弹在右列 (x=14) 上移至 (14,9)。正前方两格为 (9,14) 与邻格 (9,13)。
  // 仅在邻格放砖块, 模拟此前打不到的"左半"墙。
  s.map[9][14] = T.EMPTY;
  s.map[9][13] = T.BRICK;
  s.player.bullet = { x: 14, y: 10, dir: E.DIR.UP, owner: s.player };
  E.stepBullets(s, 1);
  assert.strictEqual(s.map[9][13], T.EMPTY); // 邻列砖块被破坏
  assert.strictEqual(s.player.bullet, null);
});

test('子弹命中正前方两格: 向右开火破坏邻行砖块', () => {
  const E = Engine; const s = E.createGame(); const T = E.TERRAIN;
  // RIGHT 子弹 (13,10) 右移至 (14,10)。正前方两格为 (10,14) 与邻格 (9,14)。
  s.map[10][14] = T.EMPTY;
  s.map[9][14] = T.BRICK;
  s.player.bullet = { x: 13, y: 10, dir: E.DIR.RIGHT, owner: s.player };
  E.stepBullets(s, 1);
  assert.strictEqual(s.map[9][14], T.EMPTY);
  assert.strictEqual(s.player.bullet, null);
});

// ---- bugfix: tank-battle-bullet-brick-fix (2 fixes) ----

test('Task1: 子弹命中正面双砖块一并摧毁(近坦克方二分之一), 非仅一格(四分之一)', () => {
  const E = Engine; const s = E.createGame(); const T = E.TERRAIN;
  // UP 子弹 (14,10) 上移至 (14,9); 正前方两格 (9,14) 与 (9,13) 均为砖块。
  s.map[9][14] = T.BRICK; s.map[9][13] = T.BRICK;
  s.player.bullet = { x: 14, y: 10, dir: E.DIR.UP, owner: s.player };
  E.stepBullets(s, 1);
  assert.strictEqual(s.map[9][14], T.EMPTY, '正面右列砖块应被摧毁');
  assert.strictEqual(s.map[9][13], T.EMPTY, '正面左列砖块应一并摧毁(二分之一, 非四分之一)');
  assert.strictEqual(s.player.bullet, null);
});

test('Task1: 向右开火命中正面双砖块一并摧毁', () => {
  const E = Engine; const s = E.createGame(); const T = E.TERRAIN;
  // RIGHT 子弹 (13,10) 右移至 (14,10); 正前方两格 (10,14) 与 (9,14) 均为砖块。
  s.map[10][14] = T.BRICK; s.map[9][14] = T.BRICK;
  s.player.bullet = { x: 13, y: 10, dir: E.DIR.RIGHT, owner: s.player };
  E.stepBullets(s, 1);
  assert.strictEqual(s.map[10][14], T.EMPTY);
  assert.strictEqual(s.map[9][14], T.EMPTY);
  assert.strictEqual(s.player.bullet, null);
});

test('Task2: 坦克紧靠砖块开火命中紧邻砖块并消耗(非跳到更远一块)', () => {
  const E = Engine; const s = E.createGame(); const T = E.TERRAIN;
  // 玩家 (13,20) 朝上; 紧邻前排 (19,13)/(19,14) 与更远排 (18,13)/(18,14) 均放砖块。
  s.player = { x: 13, y: 20, dir: E.DIR.UP, alive: true, invulnTimer: 0, bullet: null };
  s.map[19][13] = T.BRICK; s.map[19][14] = T.BRICK; // 紧邻前排
  s.map[18][13] = T.BRICK; s.map[18][14] = T.BRICK; // 更远排
  E.fire(s, s.player);
  assert.strictEqual(s.map[19][13], T.EMPTY, '紧邻左列砖块应被摧毁');
  assert.strictEqual(s.map[19][14], T.EMPTY, '紧邻右列砖块应被摧毁');
  assert.strictEqual(s.map[18][13], T.BRICK, '更远排不应被波及');
  assert.strictEqual(s.map[18][14], T.BRICK, '更远排不应被波及');
  assert.strictEqual(s.player.bullet, null, '子弹应于紧邻排消耗, 不再前行');
});
