# SDD Progress Ledger — tank-battle-web

Plan: sdd, revision 1, 7 serial waves (w1..w7).

## Base SHAs
w1 base: 30b9dc09d2806ad6a512ed810f0d6bce022d6014

## Wave w1: complete
- Task: Batch 1 - 项目脚手架与模块加载 (engine.js UMD constants + test runner)
- Commits: 30b9dc0..82a7c2b
- Test: 1/1 passing, output pristine
- Review: pass (reviews/w1-review-report.md)
- Receipt: recorded

## Wave w2: complete
- Task: Batch 2 - 地形与地图 (INITIAL_MAP, loadMap, isBlockingTerrain, bulletTerrainEffect, applyBulletToCell, createGame)
- Commits: 82a7c2b..35076f3 (25ecf52 feat + 35076f3 fix)
- Test: 5/5 passing, output pristine
- Review: first pass=fail (INITIAL_MAP not exported + test template typo) -> fix 35076f3 -> re-review pass (reviews/w2-review-report.md)
- Receipt: pass (replacement)

## Wave w3: complete
- Task: Batch 3 - 坦克移动与碰撞 (canTankOccupy, moveTank, 2×2 AABB)
- Commits: 35076f3..714062a
- Test: 9/9 passing, output pristine
- Review: pass (reviews/w3-review-report.md)
- Receipt: pass

## Wave w4: complete
- Task: Batch 4 - 子弹与战斗 (fire, stepBullets; bullet×terrain/tank/bullet, armor HP, single-shot)
- Commits: 714062a..150c23a
- Test: 16/16 passing, output pristine
- Review: pass (reviews/w4-review-report.md); player-death deferred to w6 via TODO
- Receipt: pass

## Wave w5: complete
- Task: Batch 5 - 敌方刷新与 AI (SPAWN_POINTS, spawnEnemy, enemyAI; ≤4 concurrent, 20 total, DOWN-biased AI)
- Commits: 150c23a..2b76e58
- Test: 20/20 passing, output pristine
- Review: pass (reviews/w5-review-report.md)
- Receipt: pass

## Wave w6: complete
- Task: Batch 6 - 游戏流程 (BASE_POS, destroyTank, hitBase, resetGame, togglePause, step, handleInput; stepBullets refactored for scoring/win/player-death/base-hit)
- Commits: 2b76e58..0ace68b
- Test: 27/27 passing, output pristine
- Review: pass (reviews/w6-review-report.md)
- Receipt: pass

## Wave w7: complete
- Task: Batch 7 - 渲染与输入 (index.html: 3-layer Canvas render + keyboard input + 10Hz fixed-timestep rAF loop + HUD/overlays/flicker; test 7.1 handleInput)
- Commits: 0ace68b..aecd30c (45099b1 feat + aecd30c fix: INVULN_DURATION 250->25 unit bug)
- Test: 28/28 passing (test/engine.test.cjs); 2 stray exploratory test files removed (not in plan/git)
- Review: pass (reviews/w7-review-report.md); browser playtest deferred to user
- Receipt: pass

## ALL 7 WAVES COMPLETE - every wave has a current pass receipt.
