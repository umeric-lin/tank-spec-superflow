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
    assert.ok(types.has(t), '缺少地形 ${t}');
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
