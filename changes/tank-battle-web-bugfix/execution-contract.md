# Execution Contract — tank-battle-web-bugfix (hotfix)

## Intent Lock

修复 tank-battle-web 的 5 个玩法/渲染缺陷：己方出生点不在基地左侧、坦克速度过快、向上开火只消除砖块右半、无开始界面、炮筒贴建筑时重合。仅改 `engine.js` 与 `index.html`，沿用原生 HTML/CSS/JS + Canvas 零依赖栈。

## Task List

### 1. 己方出生点改到基地左侧
- 根因：`createGame`/`destroyTank`(重生)/`resetGame` 三处硬编码玩家 `{x:11,y:22}`（位于基地上方，非左侧）。
- 修复：新增常量 `PLAYER_SPAWN = {x:8, y:24}`（基地 BASE_POS={12,24} 的左下，经典 P1 出生位；2×2 占位 8-9/24-25，无地形冲突），三处统一引用。
- 验证：`createGame().player` 坐标 = {8,24}；`canTankOccupy` 对该位返回 true。

### 2. 降低坦克行驶速度
- 根因：固定步长 10Hz、每步 `moveTank` 移动 1 格 → 10 格/秒，过快。
- 修复：引入 `MOVE_INTERVAL`（取 2，约 5 格/秒，可调），在 `step` 中按 `tick % MOVE_INTERVAL` 分频坦克移动（玩家与敌方均分频）；子弹步进、敌方 AI 开火/转向计时、刷新、无敌计时仍每步执行（不受影响）。
- 验证：持续按住方向键，坦克每 200ms 移动 1 格；子弹仍每 100ms 1 格。

### 3. 子弹居中：向上开火能消除正前方砖块
- 根因：`fire()` 中 UP/DOWN 子弹生成于 `tank.x+1`（车身右列），LEFT/RIGHT 生成于 `tank.y+1`（底行），而炮筒在 `index.html` 居中绘制 → 子弹永远走右列/底行，正前方另一列砖块无法命中（向上开火只消右半、左半残留）。
- 修复：子弹沿车身中线行进；命中地形时判定正前方两格（车身两列对应的前排格），消灭其中第一块砖/被钢墙阻挡（每次仍只消 1 格，不增强威力）；炮筒与子弹视觉居中对齐。敌方子弹对称处理。
- 验证：玩家贴 2 格宽砖墙下方向上开火，两发可分别清除左右两列；炮筒中线与子弹轨迹一致。

### 4. 增加开始界面
- 根因：`createGame` 初始 `status:'playing'`，加载即开局，无标题画面。
- 修复：`createGame` 初始 `status:'start'`；`step` 已在 `status!=='playing'` 时早返回（不跑 AI/刷新）；`index.html` 的 `drawOverlay` 增加 `start` 分支绘制标题（“坦克大战 / 按 Enter 开始”）；Enter/R 在 `start` 态触发 `resetGame` 进入 `playing`（现有 keydown 分支已覆盖 `status!=='playing'`）。
- 验证：加载后显示标题画面且无坦克/子弹活动；按 Enter 进入对局。

### 5. 炮筒收缩进车身，不再与建筑重合
- 根因：`drawTank` 炮筒 `fillRect(centerX-3, y - barrelLength + 4, 6, barrelLength)` 等向外延伸约半格超出 2×2 车身，贴建筑时叠到建筑上。
- 修复：四个方向的炮筒矩形改为绘制在车身 `[x, x+size]×[y, y+size]` 内部（朝向侧的半车身中线条），不外扩。
- 验证：坦克紧贴砖墙/钢墙停靠时，炮筒不越出车身像素框。

## Approval Gate (DP-3)

本合同为 hotfix 最小合同（Intent Lock + Task List + DP-3）。批准后方进入 build-executor（recommend → plan → 实现 → 轻量收尾）。无歧义遗留；5 个任务均映射到 `engine.js`/`index.html` 的具体修复点。
