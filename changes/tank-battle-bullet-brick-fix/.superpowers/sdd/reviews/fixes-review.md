# Wave Review - tank-battle-bullet-brick-fix (hotfix, wave `fixes`)

- **Wave ID**: `fixes` (serial, tasks 1+2)
- **Git range**: `1bf82bb..1663b4e` (branch `tank-battle-bullet-brick-fix`)
- **Files changed**: `engine.js`, `test/engine.test.cjs`
- **Reviewer**: Claude (build-executor reviewer role, separate from implementer)
- **Verdict**: **pass**

## Contract Compliance (execution-contract.md)

### Task 1 — 每发摧毁"近坦克方二分之一"(非四分之一) ✅
- 契约要求：命中砖块时摧毁车身 2 宽正面内**所有**砖格（最多 2 格），而非仅第一格。
- 实现：新增 `strikeFrontCells(state, dir, y, x)` 辅助，遍历正面两格，对每个 `destroysTerrain` 格调用 `applyBulletToCell`（不再 `brickCell === null` 只取首格）。`stepBullets` Step 3 改用该辅助。
- 测试：`Task1: 子弹命中正面双砖块一并摧毁`（UP）、`Task1: 向右开火命中正面双砖块一并摧毁`（RIGHT）均验证双格同被摧毁。原 35 测试中"仅破坏该格"用例（`applyBulletToCell` 单元级）仍通过——辅助内部仍逐格调用，未改其语义。

### Task 2 — 紧靠砖块命中紧邻砖块(非更远一块) ✅
- 契约要求：开火/首步先判定紧邻前排 2 格，有砖则按 Task 1 摧毁并消耗；无砖才前行。
- 实现：`fire()` 在生成行进子弹前，先 `strikeFrontCells(state, tank.dir, bulletY, bulletX)` 判定生成位（即紧邻前排）。`hitBrick || blocked` 时 `tank.bullet = null` 并 `return true`（子弹就地消耗，不跳到更远格）。
- 测试：`Task2: 坦克紧靠砖块开火命中紧邻砖块并消耗` 验证紧邻排双格被摧毁、更远排完好、`s.player.bullet === null`。

### 对称性与约束 ✅
- `strikeFrontCells` 按 UP/DOWN 与 LEFT/RIGHT 对称构造正面两格，玩家与敌方共用同一 `fire()`/`stepBullets()`，敌方子弹对称处理满足。
- 仅改 `engine.js`（+ 测试），未触 `index.html`，零依赖栈保持。

## Code Quality
- **DRY**：正面两格判定逻辑由 `strikeFrontCells` 统一，`fire()` 与 `stepBullets()` 共用，消除重复。
- **最小改动**：+75/-24，聚焦碰撞/生成逻辑，无无关重构、无作用域外溢。
- **可读性**：注释保留"二分之一/四分之一"语义与"跳过紧邻格"根因说明。
- **边界**：OOB 格在辅助内 `continue` 跳过；钢墙 `blocked` 不破坏；海洋/草地不消耗→正常生成行进子弹；基地（非地形）由 `stepBullets` 的 `hitsBase` 处理，不受 `fire()` 紧邻判定影响。

## Test Evidence
- `node test/engine.test.cjs` → **tests 38, pass 38, fail 0**。
- 新增 3 条 TDD 测试（先 RED 再 GREEN）；原 35 条全绿，无回归。

## Risks / Follow-ups
- `fire()` 现对紧邻砖/钢返回 `true` 且 `bullet=null`（就地消耗）。语义为"已开火（射出即花费）"，仅"已有子弹"时返回 `false`。现有调用方不依赖该返回值做区分，无破坏。
- 无 Critical/Important 问题。
