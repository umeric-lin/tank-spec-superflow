# 执行合同 / Execution Contract: tank-battle-web

## Intent Lock

- **变更名称**：tank-battle-web
- **要解决的问题**：提供一个零依赖、浏览器双击 `index.html` 即可运行的网页版坦克大战，复刻经典玩法（固定战场、5 地形、消灭 20 辆定时刷新敌方坦克、守卫大本营、己方 3 命）。
- **范围内**：单入口 `index.html`（Canvas 渲染 + 键盘输入）+ `engine.js`（纯逻辑 UMD 模块）+ `test/engine.test.cjs`（Node `--test` 单测）；5 地形完整规则；己方 4 向移动/开火/3 命/复活无敌；敌方 4 类型/3 点定时刷新/累计 20/同屏 ≤4/半随机 AI；大本营守卫；胜负结算/重启/暂停/计分；草地遮盖分层渲染。
- **范围外**：音效/音乐、多关卡/难度递增、移动端触屏、道具系统、多人联机、存档/排行榜。

## Approved Behavior

- **已批准需求摘要**：7 个 capability 共 ~45 条 SHALL 需求，均带 WHEN/THEN 场景：
  - `battlefield`（9）：固定地图、按格粒度、2×2 占位阻挡、空白/砖块/海洋/钢铁/草地各自通行与子弹规则、大本营放置。
  - `player-tank`（6）：4 向移动+朝向、阻挡/边界/他坦、单发子弹、3 命复活、复活无敌、被击毁耗命。
  - `enemy-tanks`（7）：4 类型、3 顶部刷新点、定时刷新累计 20、同屏 ≤4、半随机向下偏置 AI、互不重叠、可击毁玩家与基地。
  - `combat`（6）：子弹直线匀速、子弹-地形规则、子弹-坦克击毁、子弹-子弹对消、每坦单发、越界移除。
  - `game-flow`（6）：消灭 20 胜、3 命耗尽败、大本营被任意子弹击中败、结算+重启、暂停/恢复、计分+剩余敌数。
  - `rendering`（5）：Canvas 2D、地形/类型视觉可分、炮管指示朝向、草地最后绘制遮盖坦克、HUD 显示命/分/剩余。
  - `controls`（6）：方向键+WASD 移动、Space+J 开火、P+Esc 暂停、Enter/R 重启、按住持续移动、移动与开火独立。
- **关键场景**：砖块单格破坏而邻格存活；海洋挡坦克不挡子弹；钢铁全挡且不可破坏；草地遮盖其下坦克但不遮盖邻格空地坦克；装甲坦克多击不即毁；同屏 4 辆时不再刷新；消灭第 20 辆即胜；大本营被任意（含己方）子弹击中即败；3 命耗尽即败。
- **验收检查**：`node --test test/` 全绿（纯逻辑）；浏览器打开 `index.html` 人工核验渲染/输入/手感；5 地形行为、刷新调度、胜负触发均符合规格。

### 需求覆盖交叉校验

所有 SHALL/MUST 需求均映射到至少一个 wave 并有对应测试义务，无未映射需求：
- battlefield -> Wave 2（地形规则/地图）+ Wave 3（2×2 占位）+ Wave 6（大本营击中）
- player-tank -> Wave 3（移动）+ Wave 4（开火）+ Wave 6（命/复活/无敌）
- enemy-tanks -> Wave 5（刷新/AI/类型）+ Wave 4（开火）
- combat -> Wave 4
- game-flow -> Wave 6（流程/计分/暂停/重启）+ Wave 7（结算界面/输入）
- rendering -> Wave 7
- controls -> Wave 7（输入映射）+ Wave 3/4/6（底层 move/fire/pause/reset 逻辑）

## Design Constraints

- **架构约束**：纯逻辑（`engine.js`，UMD，无 DOM/Canvas 依赖）与渲染/输入（`index.html`）分离；普通 `<script src="engine.js">` 加载（非 ES module，因 `file://` 下 ES module 受 CORS 阻止需服务器）；固定时间步长（60FPS）更新 + `requestAnimationFrame` 渲染解耦。
- **接口约束**：`engine.js` 导出常量与函数（`createGame/loadMap/isBlockingTerrain/bulletTerrainEffect/canTankOccupy/moveTank/fire/stepBullets/spawnEnemy/enemyAI/step/destroyTank/hitBase/resetGame/togglePause/handleInput` 等，详见 tasks.md 接口节）；`index.html` 仅消费这些 API，不重复实现逻辑。
- **依赖约束**：零运行时依赖、零构建步骤；测试仅用 Node 内置 `node:test`+`node:assert`；git 用于 review SHA 跟踪（Wave 1 执行 `git init`）。
- **数据约束**：26×26 子格网格、每格 24px、坦克 2×2 子格；位置以子格整数表示；子弹每步进 1 格以避免穿墙；4 种敌方 HP/速度/分值见 design.md Decision 6。

## Execution Plan

full 模式。DP-4（build-executor）将运行 `ssf execution recommend` 列出 `inline`/`batch-inline`/`sdd` 方式并推荐其一，用户 `--confirm` 选定后运行 `ssf execution plan` 持久化计划至 `<change>/.superpowers/sdd/execution-plan.json`。本合同定义 7 个 wave（见下），均为 `serial`（线性依赖，无可并行）。具体执行模式与 revision 在 DP-4 记录。

## Execution Waves

### Wave 1: w1 - 项目脚手架与模块加载

- **Wave ID**：w1
- **任务**：tasks 1.1–1.5（写失败测试 -> 跑测失败 -> 实现 engine.js UMD 骨架 -> 跑测通过 -> `git init`+提交）
- **依赖 wave**：无
- **策略**：`serial`
- **目标**：建立 engine.js UMD 模块与 Node 测试运行器
- **输入**：-
- **输出**：`Engine` 模块可被浏览器与 Node 加载
- **完成标准**：`node --test test/` 中模块加载测试 PASS
- **Review gate**：`ssf execution review <dir> --wave w1 --base <sha> --head <sha> --report <path> --verdict pass|fail`

### Wave 2: w2 - 地形与地图

- **Wave ID**：w2
- **任务**：tasks 2.1–2.5
- **依赖 wave**：w1
- **策略**：`serial`
- **目标**：26×26 地图 + 5 地形规则（阻挡/子弹交互/砖块单格破坏）
- **输入**：`Engine` 模块
- **输出**：`loadMap/isBlockingTerrain/bulletTerrainEffect/applyBulletToCell/createGame`
- **完成标准**：地形规则测试 PASS（含邻格存活、海洋挡坦不挡弹、钢铁全挡）
- **Review gate**：`ssf execution review <dir> --wave w2 --base <sha> --head <sha> --report <path> --verdict pass|fail`

### Wave 3: w3 - 坦克移动与碰撞

- **Wave ID**：w3
- **任务**：tasks 3.1–3.5
- **依赖 wave**：w2
- **策略**：`serial`
- **目标**：2×2 占位、4 向移动、AABB 阻挡
- **输入**：地图与地形规则
- **输出**：`canTankOccupy/moveTank`
- **完成标准**：移动/阻挡/边界/无对角测试 PASS
- **Review gate**：`ssf execution review <dir> --wave w3 --base <sha> --head <sha> --report <path> --verdict pass|fail`

### Wave 4: w4 - 子弹与战斗

- **Wave ID**：w4
- **任务**：tasks 4.1–4.5
- **依赖 wave**：w3
- **策略**：`serial`
- **目标**：子弹直线、单发、子弹-地形/坦克/子弹碰撞、装甲多血
- **输入**：坦克实体与移动
- **输出**：`fire/stepBullets`
- **完成标准**：战斗规则测试 PASS（含砖破坏消耗、钢铁止、海洋穿过、装甲多击、子弹对消）
- **Review gate**：`ssf execution review <dir> --wave w4 --base <sha> --head <sha> --report <path> --verdict pass|fail`

### Wave 5: w5 - 敌方刷新与 AI

- **Wave ID**：w5
- **任务**：tasks 5.1–5.5
- **依赖 wave**：w4
- **策略**：`serial`
- **目标**：3 点定时刷新、≤4 同屏、累计 20、4 类型、半随机向下偏置 AI
- **输入**：坦克与战斗
- **输出**：`SPAWN_POINTS/spawnEnemy/enemyAI`
- **完成标准**：刷新调度与 AI 测试 PASS（含同屏上限、满 20 停止、占位改选、遇障改向、周期开火）
- **Review gate**：`ssf execution review <dir> --wave w5 --base <sha> --head <sha> --report <path> --verdict pass|fail`

### Wave 6: w6 - 游戏流程

- **Wave ID**：w6
- **任务**：tasks 6.1–6.5
- **依赖 wave**：w5
- **策略**：`serial`
- **目标**：3 命复活无敌、胜负（20杀/命尽/基地毁）、计分、暂停、重启
- **输入**：刷新/AI 与战斗
- **输出**：`step/destroyTank/hitBase/resetGame/togglePause/handleInput/BASE_POS`
- **完成标准**：流程测试 PASS（含耗命复活、第三命败、20杀胜、base 击中败、计分、重置复原、暂停）
- **Review gate**：`ssf execution review <dir> --wave w6 --base <sha> --head <sha> --report <path> --verdict pass|fail`

### Wave 7: w7 - 渲染与输入

- **Wave ID**：w7
- **任务**：tasks 7.1–7.5
- **依赖 wave**：w6
- **策略**：`serial`
- **目标**：`index.html` Canvas 三层渲染（草地遮盖）+ 键盘控制 + 游戏循环
- **输入**：engine.js 全部 API
- **输出**：`index.html`（可双击运行）
- **完成标准**：输入映射测试 PASS + 浏览器人工核验（五地形外观、草地遮盖、炮管朝向、键位、刷新、胜负结算）
- **Review gate**：`ssf execution review <dir> --wave w7 --base <sha> --head <sha> --report <path> --verdict pass|fail`

## Test Obligations

- **必须先从失败测试开始的行为**：全部纯逻辑（地形规则、坦克移动碰撞、子弹战斗、刷新调度、AI 决策、命/胜负/计分/暂停/重置、输入映射）均按 TDD 先写失败测试再实现。
- **必需的边界情况**：坦克越界/被他坦阻挡、子弹越界移除、刷新点被占用改选、同屏满 4 不刷新、满 20 停止、装甲多击不即毁、子弹-子弹对消、草地遮盖但不遮邻格、大本营被己方/敌方子弹击中均败、第三命耗尽即败。
- **回归敏感区域**：地形子弹规则（海洋穿过/钢铁止/砖破坏消耗）、草地渲染顺序（最后绘制）、单发子弹规则、刷新上限与累计计数、无敌期不被击毁。

## Execution Mode

- **可用方式与推荐**：待 DP-4 由 build-executor 运行 `ssf execution recommend /mnt/d/codes/ai/practice/spec-power/changes/tank-battle-web --wave w1:serial:1.1,1.2,1.3,1.4,1.5 --wave w2:serial:2.1,2.2,2.3,2.4,2.5:w1 --wave w3:serial:3.1,3.2,3.3,3.4,3.5:w2 --wave w4:serial:4.1,4.2,4.3,4.4,4.5:w3 --wave w5:serial:5.1,5.2,5.3,5.4,5.5:w4 --wave w6:serial:6.1,6.2,6.3,6.4,6.5:w5 --wave w7:serial:7.1,7.2,7.3,7.4,7.5:w6` 确定。
- **用户确认的模式**：待 DP-4（`sdd` | `inline` | `batch-inline`）
- **推荐理由 / 项目事实**：7 个 wave 线性依赖、均 serial、纯逻辑可单测、渲染需人工核验。
- **非推荐选择的风险确认**：`--acknowledge-recommendation`（若 DP-4 选择与推荐不同时适用）
- **执行计划命令**：`ssf execution plan <dir> --mode <mode> --confirm --reason <text> --wave ...`（DP-4）
- **允许的修订**：保留/升级为 `sdd`，先重新 recommend 再 `--confirm` 生成新 revision 并清除旧 receipt；不允许降级。
- **计划 revision / artifact hash**：待 DP-4 记录。

## Verification Dimensions

| 维度 | 状态 | 发现 |
|------|------|------|
| Completeness | Pending | 待 release-archivist 验证：每条 SHALL 需求是否有对应实现与测试 |
| Correctness | Pending | 待 release-archivist 验证：`node --test` 全绿、无 TODO/FIXME 占位 |
| Coherence | Pending | 待 release-archivist 验证：design 决策命名与实现一致 |

**总体结论**：Pending

## Review Gates

- **强制审查点**：每个 wave（w1–w7）完成后记录 `ssf execution review <dir> --wave <id> --base <sha> --head <sha> --report <path> --verdict pass|fail` 的 review receipt。
- **阻塞类别**：依赖 wave 的 receipt 非 `pass`、receipt 为 `fail`/缺失/过期。
- **收口条件**：所有 7 个 wave 均有当前 `pass` review receipt 后方可进入 closing。

## Escalation Rules

- **何时回退到 `specifying`**：proposal 范围变化、specs 出现新需求、关键设计假设被证伪、当前工件不再定义预期行为。
- **何时回退到 `bridging`**：proposal 范围超出合同 scope fence、batches 发生实质变化、合同 intent lock 与 proposal 不匹配（合同漂移）。
- **何时不得继续实现**：DP-3 未批准、存在未解决歧义、依赖 wave review receipt 为 `fail`、测试失败未修复、合同过期未刷新。
- **未映射需求**：无（见需求覆盖交叉校验，全部 ~45 条 SHALL 均已映射）。
