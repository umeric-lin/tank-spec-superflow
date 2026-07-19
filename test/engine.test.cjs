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
