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

  // INITIAL_MAP: 26×26, all terrain types, base at bottom-center, 3 spawns at top
  // Note: BASE_POS and SPAWN_POINTS will be defined in later waves; just placing them here as comments
  const INITIAL_MAP = (() => {
    const map = Array.from({ length: GRID }, () => Array(GRID).fill(TERRAIN.EMPTY));
    // Top spawn points: (4,0), (12,0), (20,0) (y first, x second)
    // Base at (12,24)-(13,25) (2x2), surrounded by bricks
    // Add brick clusters
    for (let y = 4; y < 8; y++) {
      for (let x = 4; x < 8; x++) map[y][x] = TERRAIN.BRICK;
      for (let x = 18; x < 22; x++) map[y][x] = TERRAIN.BRICK;
    }
    for (let y = 12; y < 16; y++) {
      for (let x = 8; x < 12; x++) map[y][x] = TERRAIN.BRICK;
      for (let x = 14; x < 18; x++) map[y][x] = TERRAIN.BRICK;
    }
    for (let y = 18; y < 22; y++) {
      for (let x = 4; x < 8; x++) map[y][x] = TERRAIN.BRICK;
      for (let x = 18; x < 22; x++) map[y][x] = TERRAIN.BRICK;
    }
    // Steel blocks
    map[8][12] = TERRAIN.STEEL;
    map[8][13] = TERRAIN.STEEL;
    map[17][12] = TERRAIN.STEEL;
    map[17][13] = TERRAIN.STEEL;
    // Ocean patch
    for (let y = 10; y < 13; y++) {
      for (let x = 2; x < 5; x++) map[y][x] = TERRAIN.OCEAN;
      for (let x = 21; x < 24; x++) map[y][x] = TERRAIN.OCEAN;
    }
    // Grass patch
    for (let y = 14; y < 17; y++) {
      for (let x = 1; x < 4; x++) map[y][x] = TERRAIN.GRASS;
      for (let x = 22; x < 25; x++) map[y][x] = TERRAIN.GRASS;
    }
    // Base area: base at (12,24)-(13,25) (surrounded by bricks)
    map[23][11] = TERRAIN.BRICK;
    map[23][12] = TERRAIN.BRICK;
    map[23][13] = TERRAIN.BRICK;
    map[23][14] = TERRAIN.BRICK;
    map[24][11] = TERRAIN.BRICK;
    map[24][14] = TERRAIN.BRICK;
    map[25][11] = TERRAIN.BRICK;
    map[25][14] = TERRAIN.BRICK;
    // Player spawn near bottom: (11,22)-(12,23)
    return map;
  })();

  function loadMap() {
    // Deep copy INITIAL_MAP so mutations during play don't affect the original
    return INITIAL_MAP.map(row => [...row]);
  }

  function isBlockingTerrain(cell) {
    return cell === TERRAIN.BRICK || cell === TERRAIN.OCEAN || cell === TERRAIN.STEEL;
  }

  function bulletTerrainEffect(cell) {
    if (cell === TERRAIN.BRICK) return { consumed: true, destroysTerrain: true };
    if (cell === TERRAIN.STEEL) return { consumed: true, destroysTerrain: false };
    return { consumed: false, destroysTerrain: false };
  }

  function applyBulletToCell(state, cy, cx) {
    const cell = state.map[cy][cx];
    const effect = bulletTerrainEffect(cell);
    if (effect.destroysTerrain) {
      state.map[cy][cx] = TERRAIN.EMPTY;
    }
  }

  function createGame() {
    return {
      map: loadMap(),
      // Player at spawn (11,22)-(12,23) (2x2)
      player: { x: 11, y: 22, dir: DIR.UP, alive: true, invulnTimer: 0, bullet: null },
      enemies: [],
      bullets: [],
      lives: 3,
      score: 0,
      spawned: 0,
      destroyed: 0,
      spawnTimer: 0,
      spawnCycle: 0,
      status: 'playing',
      paused: false
    };
  }

  function canTankOccupy(state, x, y, ignoreTank) {
    // Check if 2x2 footprint is out of bounds
    if (x < 0 || y < 0 || x + TANK_SIZE > GRID || y + TANK_SIZE > GRID) {
      return false;
    }
    // Check blocking terrain in any of the 2x2 cells
    for (let dy = 0; dy < TANK_SIZE; dy++) {
      for (let dx = 0; dx < TANK_SIZE; dx++) {
        if (isBlockingTerrain(state.map[y + dy][x + dx])) {
          return false;
        }
      }
    }
    // Check overlap with other tanks
    const tanksToCheck = [state.player, ...state.enemies].filter(t => t && t !== ignoreTank);
    for (const tank of tanksToCheck) {
      // AABB overlap check: [x, x+1] intersects [tank.x, tank.x+1] AND [y, y+1] intersects [tank.y, tank.y+1]
      const xOverlap = !(x + 1 < tank.x || x > tank.x + 1);
      const yOverlap = !(y + 1 < tank.y || y > tank.y + 1);
      if (xOverlap && yOverlap) {
        return false;
      }
    }
    return true;
  }

  function moveTank(state, tank, dir) {
    tank.dir = dir;
    let nextX = tank.x;
    let nextY = tank.y;
    switch (dir) {
      case DIR.UP:
        nextY = tank.y - 1;
        break;
      case DIR.DOWN:
        nextY = tank.y + 1;
        break;
      case DIR.LEFT:
        nextX = tank.x - 1;
        break;
      case DIR.RIGHT:
        nextX = tank.x + 1;
        break;
    }
    if (canTankOccupy(state, nextX, nextY, tank)) {
      tank.x = nextX;
      tank.y = nextY;
      return true;
    }
    return false;
  }

  return { TERRAIN, DIR, ENEMY_TYPE, ENEMY_POINTS, ENEMY_HP, GRID, CELL, TANK_SIZE, INITIAL_MAP, loadMap, isBlockingTerrain, bulletTerrainEffect, applyBulletToCell, createGame, canTankOccupy, moveTank };
});
