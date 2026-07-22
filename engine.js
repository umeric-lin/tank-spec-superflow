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
const SPAWN_POINTS = [{ x: 4, y: 0 }, { x: 12, y: 0 }, { x: 20, y: 0 }];
const BASE_POS = { x: 12, y: 24 }; // Base area top-left corner (covers 12-13 x, 24-25 y)
const INVULN_DURATION = 25; // ~2.5 seconds (units match dt usage)
const SPAWN_INTERVAL = 30; // ~3 seconds
const PLAYER_SPAWN = { x: 8, y: 24 }; // Player spawn: left of base (base at 12,24); classic P1 bottom-left
const MOVE_INTERVAL = 2; // Tanks move every N steps (~5 cells/sec at 10Hz); bullets/AI timers unaffected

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

  // Strike the two cells in the tank's 2-wide front at grid position (y, x)
  // along direction `dir`. Destroy EVERY brick cell among them (the half of
  // the brick block nearer the tank -- "二分之一", not just one cell's
  // "四分之一"), and report whether any brick was destroyed and whether any
  // terrain consumed (blocked) the bullet. Steel blocks without being
  // destroyed; ocean/grass/empty are passed through.
  function strikeFrontCells(state, dir, y, x) {
    const frontCells = (dir === DIR.UP || dir === DIR.DOWN)
      ? [[y, x], [y, x - 1]]
      : [[y, x], [y - 1, x]];
    let hitBrick = false;
    let blocked = false;
    for (const [cy, cx] of frontCells) {
      if (cy < 0 || cy >= GRID || cx < 0 || cx >= GRID) continue;
      const eff = bulletTerrainEffect(state.map[cy][cx]);
      if (eff.destroysTerrain) {
        applyBulletToCell(state, cy, cx);
        hitBrick = true;
      }
      if (eff.consumed) blocked = true;
    }
    return { hitBrick, blocked };
  }

  function createGame() {
    return {
      map: loadMap(),
      // Player at spawn left of base: (8,24)-(9,25) (2x2)
      player: { x: PLAYER_SPAWN.x, y: PLAYER_SPAWN.y, dir: DIR.UP, alive: true, invulnTimer: 0, bullet: null },
      enemies: [],
      bullets: [],
      lives: 3,
      score: 0,
      spawned: 0,
      destroyed: 0,
      spawnTimer: 0,
      spawnCycle: 0,
      tick: 0,
      status: 'start',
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

  function fire(state, tank) {
    if (tank.bullet) {
      return false;
    }
    // Calculate bullet spawn position: front of tank's 2x2 footprint
    let bulletX = tank.x;
    let bulletY = tank.y;
    switch (tank.dir) {
      case DIR.UP:
        bulletY = tank.y - 1;
        bulletX = tank.x + 0.5; // center of 2x2 front
        break;
      case DIR.DOWN:
        bulletY = tank.y + 2;
        bulletX = tank.x + 0.5;
        break;
      case DIR.LEFT:
        bulletX = tank.x - 1;
        bulletY = tank.y + 0.5;
        break;
      case DIR.RIGHT:
        bulletX = tank.x + 2;
        bulletY = tank.y + 0.5;
        break;
    }
    // But wait, the tests set bullet positions manually and don't check exact spawn cell,
    // so we can use a reasonable integer position (since bullets are integer-grid points)
    // Let's adjust to integer coordinates: for a tank at (x,y), front center as integer
    // e.g., right direction: (x+2, y+1) is the front-right corner, let's use (x+2, y+1)
    switch (tank.dir) {
      case DIR.UP:
        bulletX = tank.x + 1;
        bulletY = tank.y - 1;
        break;
      case DIR.DOWN:
        bulletX = tank.x + 1;
        bulletY = tank.y + 2;
        break;
      case DIR.LEFT:
        bulletX = tank.x - 1;
        bulletY = tank.y + 1;
        break;
      case DIR.RIGHT:
        bulletX = tank.x + 2;
        bulletY = tank.y + 1;
        break;
    }
    // Task 2: Before spawning a traveling bullet, strike the immediately-
    // adjacent front cells (the spawn row/column). If a brick is there,
    // destroy the near half and consume the shot in place -- otherwise the
    // bullet would skip the adjacent brick and hit the cell beyond.
    const { hitBrick, blocked } = strikeFrontCells(state, tank.dir, bulletY, bulletX);
    if (hitBrick || blocked) {
      tank.bullet = null;
      return true;
    }
    tank.bullet = { x: bulletX, y: bulletY, dir: tank.dir, owner: tank };
    return true;
  }

  function stepBullets(state, dt) {
    // Collect all active bullets first
    const activeBullets = [];
    if (state.player.bullet) {
      activeBullets.push(state.player.bullet);
    }
    for (const enemy of state.enemies) {
      if (enemy.bullet) {
        activeBullets.push(enemy.bullet);
      }
    }

    // Helper: check if position hits base
    const hitsBase = (x, y) => {
      return (x >= BASE_POS.x && x < BASE_POS.x + 2 &&
              y >= BASE_POS.y && y < BASE_POS.y + 2);
    };

    // Process each bullet
    for (const bullet of activeBullets) {
      // Skip if bullet was already removed by a previous interaction
      if (!bullet.owner.bullet || bullet.owner.bullet !== bullet) {
        continue;
      }

      // Check 0: Check base hit at current position (before moving)
      if (hitsBase(bullet.x, bullet.y)) {
        hitBase(state);
        bullet.owner.bullet = null;
        continue;
      }

      // Step 1: Move bullet one cell in direction
      let newX = bullet.x;
      let newY = bullet.y;
      switch (bullet.dir) {
        case DIR.UP:
          newY -= 1;
          break;
        case DIR.DOWN:
          newY += 1;
          break;
        case DIR.LEFT:
          newX -= 1;
          break;
        case DIR.RIGHT:
          newX += 1;
          break;
      }
      bullet.x = newX;
      bullet.y = newY;

      // Step 2: Check out of bounds
      if (newX < 0 || newX >= GRID || newY < 0 || newY >= GRID) {
        bullet.owner.bullet = null;
        continue;
      }

      // Check 2a: Check base hit at new position
      if (hitsBase(newX, newY)) {
        hitBase(state);
        bullet.owner.bullet = null;
        continue;
      }

      // Step 3: Check terrain. A bullet is a 1-cell point spawned on one
      // column/row of the tank's 2-wide front, so it must strike BOTH front
      // cells. Destroy EVERY brick cell among them (the near half,
      // "二分之一", not just one cell's "四分之一"); consume on any
      // blocking terrain (brick/steel), pass through ocean/grass.
      const { hitBrick, blocked } = strikeFrontCells(state, bullet.dir, newY, newX);
      if (hitBrick || blocked) {
        bullet.owner.bullet = null;
        continue;
      }

      // Step 4: Check tank collision
      const allTanks = [state.player, ...state.enemies];
      let hitTank = null;
      for (const tank of allTanks) {
        if (tank === bullet.owner) continue;
        // Check if bullet point (newX, newY) is inside tank's 2x2 footprint
        const inFootprint = (
          newX >= tank.x &&
          newX < tank.x + TANK_SIZE &&
          newY >= tank.y &&
          newY < tank.y + TANK_SIZE
        );
        if (inFootprint) {
          hitTank = tank;
          break;
        }
      }
      if (hitTank) {
        if (hitTank === state.player) {
          if (state.player.invulnTimer > 0) {
            // Player is invulnerable, just consume bullet
            bullet.owner.bullet = null;
          } else {
            destroyTank(state, state.player);
            bullet.owner.bullet = null;
          }
        } else {
          // Enemy tank
          if (hitTank.hp > 1) {
            hitTank.hp -= 1;
            bullet.owner.bullet = null;
          } else {
            destroyTank(state, hitTank);
            bullet.owner.bullet = null;
          }
        }
        continue;
      }

      // Step 5: Check bullet-bullet collision
      for (const otherBullet of activeBullets) {
        if (otherBullet === bullet) continue;
        if (!otherBullet.owner.bullet || otherBullet.owner.bullet !== otherBullet) continue;
        if (otherBullet.x === bullet.x && otherBullet.y === bullet.y) {
          bullet.owner.bullet = null;
          otherBullet.owner.bullet = null;
          break;
        }
      }
    }
  }

  function destroyTank(state, tank) {
    if (tank === state.player) {
      state.lives -= 1;
      if (state.lives > 0) {
        // Respawn player at spawn point
        state.player.x = PLAYER_SPAWN.x;
        state.player.y = PLAYER_SPAWN.y;
        state.player.alive = true;
        state.player.invulnTimer = INVULN_DURATION;
        state.player.bullet = null;
      } else {
        state.status = 'lost';
        state.player.alive = false;
      }
    } else {
      // Enemy tank
      const index = state.enemies.indexOf(tank);
      if (index !== -1) {
        state.enemies.splice(index, 1);
      }
      state.destroyed += 1;
      state.score += ENEMY_POINTS[tank.type];
      if (state.destroyed === 20) {
        state.status = 'won';
      }
    }
  }

  function hitBase(state) {
    state.status = 'lost';
  }

  function resetGame(state) {
    state.map = loadMap();
    state.lives = 3;
    state.score = 0;
    state.spawned = 0;
    state.destroyed = 0;
    state.enemies = [];
    state.player.bullet = null;
    // Clear all enemy bullets too
    for (const enemy of state.enemies) {
      enemy.bullet = null;
    }
    state.status = 'playing';
    state.paused = false;
    // Reset player
    state.player.x = PLAYER_SPAWN.x;
    state.player.y = PLAYER_SPAWN.y;
    state.player.dir = DIR.UP;
    state.player.alive = true;
    state.player.invulnTimer = 0;
    state.player.bullet = null;
    state.spawnTimer = 0;
    state.spawnCycle = 0;
  }

  function togglePause(state) {
    state.paused = !state.paused;
  }

  function step(state, dt, input) {
    if (state.paused || state.status !== 'playing') {
      return;
    }

    // Tick-based movement gating: tanks move every MOVE_INTERVAL steps so they
    // travel ~half the per-step rate; bullets, AI timers, and spawning are
    // unaffected and still advance every step (keeps firing/spawn rate snappy).
    state.tick = (state.tick || 0) + 1;
    const canMove = state.tick % MOVE_INTERVAL === 0;

    // Handle input (player turns every step, but only advances on a move tick)
    if (input) {
      handleInput(state, input, canMove);
    }

    // Enemy AI runs every step (turn/fire decisions); movement gated
    for (const enemy of state.enemies) {
      enemyAI(state, enemy, dt);
      if (canMove) {
        moveTank(state, enemy, enemy.dir);
      }
    }

    // Spawn enemies
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawnEnemy(state);
      state.spawnTimer = SPAWN_INTERVAL;
    }

    // Step bullets
    stepBullets(state, dt);

    // Decrement invulnerability timer
    if (state.player.invulnTimer > 0) {
      state.player.invulnTimer = Math.max(0, state.player.invulnTimer - dt);
    }
  }

  function handleInput(state, input, canMove = true) {
    switch (input.type) {
      case 'move':
        // Always face the requested direction (responsive turning), only
        // advance the tank when movement is allowed this step.
        state.player.dir = input.dir;
        if (canMove) {
          moveTank(state, state.player, input.dir);
        }
        break;
      case 'fire':
        fire(state, state.player);
        break;
      case 'pause':
        togglePause(state);
        break;
      case 'restart':
        resetGame(state);
        break;
    }
  }

  function spawnEnemy(state) {
    if (state.spawned >= 20 || state.enemies.length >= 4) {
      return false;
    }
    // choose spawn point
    let sp = null;
    const startIdx = state.spawnCycle % 3;
    for (let i = 0; i < 3; i++) {
      const idx = (startIdx + i) % 3;
      const candidate = SPAWN_POINTS[idx];
      if (canTankOccupy(state, candidate.x, candidate.y, null)) {
        sp = candidate;
        break;
      }
    }
    // if none are unoccupied, just use startIdx
    if (!sp) {
      sp = SPAWN_POINTS[startIdx];
    }
    // choose weighted type
    const rand = Math.random();
    let type;
    if (rand < 0.5) type = ENEMY_TYPE.BASIC;
    else if (rand < 0.7) type = ENEMY_TYPE.FAST;
    else if (rand < 0.9) type = ENEMY_TYPE.POWER;
    else type = ENEMY_TYPE.ARMOR;
    const enemy = {
      x: sp.x,
      y: sp.y,
      dir: DIR.DOWN,
      type: type,
      hp: ENEMY_HP[type],
      fireTimer: Math.random() * 2 + 1, // 1-3
      turnTimer: Math.random() * 2 + 1,
      bullet: null
    };
    state.enemies.push(enemy);
    state.spawned++;
    state.spawnCycle++;
    return true;
  }

  function enemyAI(state, e, dt) {
    // handle turn
    e.turnTimer -= dt;
    // check if blocked ahead
    let nextX = e.x, nextY = e.y;
    switch (e.dir) {
      case DIR.UP: nextY = e.y - 1; break;
      case DIR.DOWN: nextY = e.y + 1; break;
      case DIR.LEFT: nextX = e.x - 1; break;
      case DIR.RIGHT: nextX = e.x + 1; break;
    }
    const blocked = !canTankOccupy(state, nextX, nextY, e);
    if (e.turnTimer <= 0 || blocked) {
      // choose new direction, weighted, not current
      const options = [];
      for (const d of [DIR.UP, DIR.DOWN, DIR.LEFT, DIR.RIGHT]) {
        if (d !== e.dir) {
          const weight = (d === DIR.DOWN) ? 4 : 2;
          for (let i = 0; i < weight; i++) {
            options.push(d);
          }
        }
      }
      const newDir = options[Math.floor(Math.random() * options.length)];
      e.dir = newDir;
      e.turnTimer = Math.random() * 2 + 1; // 1-3
    }
    // handle fire
    e.fireTimer -= dt;
    if (e.fireTimer <= 0) {
      fire(state, e);
      e.fireTimer = Math.random() * 2 + 1; // 1-3
    }
  }

  return { TERRAIN, DIR, ENEMY_TYPE, ENEMY_POINTS, ENEMY_HP, GRID, CELL, TANK_SIZE, INITIAL_MAP, loadMap, isBlockingTerrain, bulletTerrainEffect, applyBulletToCell, createGame, canTankOccupy, moveTank, fire, stepBullets, SPAWN_POINTS, PLAYER_SPAWN, MOVE_INTERVAL, spawnEnemy, enemyAI, BASE_POS, destroyTank, hitBase, resetGame, togglePause, step, handleInput };
});
