# Tasks - tank-battle-web-bugfix (hotfix)

All 5 fixes implemented in `engine.js` and `index.html`; verified by `test/engine.test.cjs` (35 passing).

- [x] 1. 己方出生点改到基地左侧 — 新增 `PLAYER_SPAWN={x:8,y:24}`，`createGame`/`destroyTank`(重生)/`resetGame` 三处统一引用。
- [x] 2. 降低坦克行驶速度 — 新增 `MOVE_INTERVAL=2`，`step` 按 `tick % MOVE_INTERVAL` 分频玩家与敌方 `moveTank`；子弹/AI 计时/刷新/无敌仍每步执行。
- [x] 3. 子弹居中命中正前方砖块 — `stepBullets` 地形判定扩展为正前方两格（子弹格 + 朝车身中线的邻格），消灭首块砖；`index.html` `drawBullet` 沿炮筒中线视觉居中。
- [x] 4. 增加开始界面 — `createGame` 初始 `status:'start'`；`drawOverlay` 增加 `start` 分支（标题 + 开始提示 + 操作说明）；Enter/R 进入对局。
- [x] 5. 炮筒收缩进车身 — `drawTank` 四方向炮筒矩形改绘于车身 `[x,x+size]×[y,y+size]` 内部（朝向侧半车身中线条），不外扩。
