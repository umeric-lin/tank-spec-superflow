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
