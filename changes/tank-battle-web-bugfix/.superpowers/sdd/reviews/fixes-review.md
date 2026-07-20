# Review Report — wave `fixes` — tank-battle-web-bugfix (hotfix)

- **Change**: tank-battle-web-bugfix
- **Workflow / mode**: hotfix / inline
- **Wave**: `fixes` (serial; tasks 1-5)
- **Plan revision**: 1
- **Review range**: `aecd30c`..`33257f8`
  - base: `aecd30cd8c6a88bfc222dde54985dc4769f95c17`
  - head: `33257f8301dad498d6ad5d1e76668a28ca2d4d54`
- **Reviewer**: independent subagent (general-purpose) over `git diff aecd30c -- engine.js index.html test/engine.test.cjs`
- **Verdict**: **pass**

## Scope

Five user-reported gameplay/render defects in tank-battle-web, fixed in `engine.js` and `index.html` only (vanilla HTML/CSS/JS + Canvas, zero dependencies). Diff stat: engine.js +44/-22, index.html +30/-12, test/engine.test.cjs +74/-0.

## Fixes confirmed

1. **Player spawn left of base** — `PLAYER_SPAWN={x:8,y:24}` referenced in `createGame`, `destroyTank` (respawn), `resetGame`. 2×2 footprint cells `map[24][8|9]`, `map[25][8|9]` all EMPTY; base (12,24)-(13,25) is to the right; `canTankOccupy(s,8,24,s.player)` true.
2. **Halved tank speed** — `MOVE_INTERVAL=2`; `step()` gates player and enemy `moveTank` to every Nth tick (`tick % MOVE_INTERVAL === 0`). `enemyAI` (turn/fire timers), `spawnEnemy`, `stepBullets`, invuln timer still run every step. `handleInput(state, input, canMove=true)` backward-compatible; turning every step, movement gated. `state.tick` initialized to 0 in `createGame`.
3. **Bullet hits full front of brick wall** — `stepBullets` terrain check expanded to the 2 front cells (`[[newY,newX],[newY,newX-1]]` for UP/DOWN; `[[newY,newX],[newY-1,newX]]` for LEFT/RIGHT), matching `fire()` spawn offsets (UP/DOWN at `tank.x+1`; LEFT/RIGHT at `tank.y+1`). Only the first brick found is destroyed per step (no power increase); steel blocks; ocean/grass pass through. Bounds guard prevents OOB at grid edges. `drawBullet` visually centers on the barrel axis (`ox=-CELL/4` vert, `oy=-CELL/4` horiz).
4. **Start screen** — `createGame` sets `status:'start'`; `step()` early-returns when `status!=='playing'` (no movement/spawn/bullets/tick); `drawOverlay` adds a `start` branch (title "坦克大战", hint "按 Enter 或 R 开始", controls line); Enter/R triggers `resetGame` → `playing`.
5. **Barrel inside footprint** — `drawTank` UP/LEFT barrel rects no longer extend outside `[x,x+size]×[y,y+size]`; all four directions draw center→facing-edge (inside). With `size=48, barrelLength=24`: UP `[x+21,x+27]×[y,y+24]`, DOWN `[x+21,x+27]×[y+24,y+48]`, LEFT `[x,x+24]×[y+21,y+27]`, RIGHT `[x+24,x+48]×[y+21,y+27]`. No overlap with adjacent buildings.

## Test result

`node --test test/engine.test.cjs` → **35 pass, 0 fail** (28 pre-existing + 7 new tests covering spawn position, start status/freeze, move throttling, respawn-at-spawn, reset-to-spawn, and the 2-cell brick hit for both vertical and horizontal shots).

## Non-blocking observations (acknowledged, not regressions)

- `resetGame` does not reset `state.tick`; after a restart the first step's move parity depends on the prior tick count — a one-step (≤100ms) phase shift in movability only, no frequency/correctness impact.
- P/ESC keydown is not gated by `status==='playing'`, so it can toggle `state.paused` on the start screen; `drawOverlay` checks `status==='start'` first (start screen still renders) and `resetGame` clears `paused`. Cosmetic only.

## Conclusion

All 5 fixes achieve their intent with no correctness regressions; the full test suite passes. Wave `fixes` is approved for close.
