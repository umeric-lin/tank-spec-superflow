const { test } = require('node:test');
const assert = require('node:assert');
const Engine = require('../engine.js');

test('Engine 模块可加载并导出常量', () => {
  assert.strictEqual(Engine.TERRAIN.BRICK, 1);
  assert.strictEqual(Engine.DIR.UP, 0);
  assert.strictEqual(Engine.ENEMY_TYPE.ARMOR, 3);
  assert.strictEqual(Engine.GRID, 26);
});
