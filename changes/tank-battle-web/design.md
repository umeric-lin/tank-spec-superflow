# 技术设计 / Design: tank-battle-web

## Context

- **当前状态**：全新项目（greenfield）。仓库根目录仅有 spec-superflow 配置，无任何游戏代码。本变更从零构建网页版坦克大战。
- **约束条件**：
  - 零依赖、无构建步骤、双击 `index.html`（`file://` 协议）即可运行——不得要求本地服务器。
  - 原生 HTML/CSS/JS + Canvas 2D，不引入框架/引擎。
  - 复刻经典坦克大战（Battle City）玩法与手感。
  - spec-superflow 工作流要求实现可测试并通过（tests-passing 门），纯逻辑需可被自动测试。
- **利益相关者**：用户（玩家 + 规格审阅者）；spec-superflow 工作流（要求 TDD 与测试通过证据）。

## Goals

- 交付一局可完整游玩的经典坦克大战，5 种地形行为完全符合规格。
- 将**纯游戏逻辑**（状态、规则、碰撞、AI、刷新、胜负判定）与**渲染/输入**分离，使逻辑可被 Node 无头自动化测试。
- 保持“双击即玩、零依赖、无构建”的运行体验。

## Non-Goals (设计层面)

- 多人联机、存档/排行榜、音效、多关卡、触屏、道具（已在 proposal 非目标中）。
- 高级寻路 AI、物理引擎、像素级美术资源。

## Decisions

### Decision 1: 逻辑抽离为 engine.js（UMD），index.html 作为唯一入口

- **Choice**: 抽离纯逻辑到 `engine.js`（UMD 包装，无 DOM/Canvas 依赖）；`index.html` 通过普通 `<script src="engine.js">` 加载并负责渲染与输入；测试 `test/engine.test.cjs` 用 Node 内置 `node --test` 对 engine.js 做单测。
- **Rationale**: spec-superflow 要求 tests-passing，需在无头环境验证；纯逻辑抽离后可用 Node 零依赖测试。UMD 普通脚本在 `file://` 下无 CORS 问题（ES module 在 `file://` 会被浏览器阻止，需本地服务器，违背“双击即玩”）。
- **Alternatives**:
  - (A) 严格单文件 `index.html`，内置浏览器自测模式（`#test` 触发断言）：真正 1 文件，但测试仅能在浏览器跑，本 CLI 环境难以无头验证 tests-passing。
  - (B) ES module：语法更现代，但 `file://` 下无法加载，必须起本地服务器，违反零服务器约束。
- **影响**：交付物为 `index.html`（入口）+ `engine.js`（逻辑）两个文件；“打开即玩”的入口仍是单个 `index.html`。**需用户确认是否接受此微调**（见 Open Questions）。

### Decision 2: 固定时间步长游戏循环

- **Choice**: 固定时间步长（fixed timestep，60 FPS）更新逻辑，`requestAnimationFrame` 负责渲染，二者解耦；渲染可插值但逻辑步长恒定。
- **Rationale**: 固定步长使物理/碰撞确定性可测（同一输入→同一结果），便于单测；渲染与更新解耦避免帧率波动影响玩法。
- **Alternatives**: 可变时间步长（实现更简单，但非确定性，碰撞与 AI 难以稳定测试）。

### Decision 3: 26×26 子格网格 + AABB 碰撞

- **Choice**: 战场为 26×26 子格网格，每格 24px（战场 624×624）；地形按 1×1 子格存储；坦克占位 2×2 子格（48px）；位置以像素表示，碰撞用 AABB 对网格子格与实体列表判定。
- **Rationale**: 还原经典比例（13×13 大格 × 2×2 子格）；按子格存储砖块支持单格破坏；AABB 简单且可测。
- **Alternatives**: 整格锁定移动（坦克只能停在格中心，实现更简但手感生硬，偏离经典）。

### Decision 4: 三层渲染，草地最后绘制以遮盖

- **Choice**: 单 Canvas 分三遍绘制：(1) 地形底层（空白/砖块/海洋/钢铁），(2) 坦克+子弹+大本营，(3) 草地覆盖层；HUD（命/分/剩余）绘制在 Canvas 侧栏。
- **Rationale**: 草地遮盖坦克要求草地绘制顺序在坦克之后；分层清晰、易测（可断言绘制顺序）。
- **Alternatives**: HUD 用 HTML 覆盖层（文字更清晰，但增加 DOM 依赖，且与“Canvas 渲染”规格偏离）。

### Decision 5: 半随机敌方 AI（带向下偏置）

- **Choice**: 每个敌方坦克持有 direction、转向计时器、开火计时器；遇障碍或计时器到期时按加权随机选择新方向（向下权重更高），开火计时器到期则射击。
- **Rationale**: 还原经典“憨憨但会压家”的敌方手感；加权随机可用种子 RNG 测试。
- **Alternatives**: A* 寻路（更聪明但超出聚焦范围，且复杂难测）。

### Decision 6: 敌方类型参数与计分

- **Choice**:
  - 普通 basic：1 HP，移动慢，子弹普通，100 分
  - 快速 fast：1 HP，移动快，子弹普通，200 分
  - 强火力 power：1 HP，移动慢，子弹快，300 分
  - 装甲 armor：4 HP，移动普通，子弹普通，400 分（受击显示损伤态）
  - 玩家：3 命，每命 1 HP，复活后无敌约 2.5 秒（闪烁）
- **Rationale**: 对齐经典坦克大战数值与分值；装甲 4 HP 提供差异化威胁。
- **Alternatives**: 统一 1 HP（更简但单调）；不同分值。

### Decision 7: 刷新调度

- **Choice**: 刷新间隔约 3 秒；同屏 ≤4；累计 20 后停止；3 个顶部刷新点循环；类型按加权随机选取；刷新点被占用时改选其他点或延迟。
- **Rationale**: 满足“定时从 3 点刷新、非开局全出、累计 20、同屏 ≤4”。
- **Alternatives**: 固定类型序列（可预测但少了随机性）。

### Decision 8: 输入为按键状态表，移动与开火独立

- **Choice**: 维护 keydown/keyup 按键状态表；方向键+WASD 移动，Space+J 开火，P+Esc 暂停，Enter/R 重启；按住持续移动；开火受单发规则限制但不打断移动。
- **Rationale**: 常见且舒适的键位；状态表便于测试移动/开火独立性。
- **Alternatives**: 仅方向键（更少键位但不支持 WASD）。

### Decision 9: 重置基于常量初始地图深拷贝

- **Choice**: 保留 `INITIAL_MAP` 常量；`reset()` 深拷贝地图并清零所有状态（命=3、已刷新=0、分=0、大本营完好）。
- **Rationale**: 干净的原地重启，不依赖刷新页面。
- **Alternatives**: `location.reload()`（更简但非原地、状态不优雅）。

### Decision 10: 测试策略——纯逻辑 Node 单测 + 渲染/输入人工核验

- **Choice**: engine.js 中所有纯逻辑（地形规则、碰撞、刷新调度、AI 决策、胜负判定、计分）用 `node --test` 零依赖单测；Canvas 渲染与输入手感通过人工游玩核验，并以通过的单测作为 tests-passing 证据。
- **Rationale**: 逻辑层是 bug 高发区且可确定性测试；渲染/输入难以无头自动化，人工核验务实。
- **Alternatives**: Playwright/Puppeteer 浏览器自动化（重依赖，违背零依赖）。

## Risks And Trade-Offs

- **file:// + ES module CORS** -> 采用 UMD 普通脚本（Decision 1），避免起服务器。
- **子弹高速穿墙（tunneling）** -> 固定步长 + 子弹每步位移小于一格；碰撞按路径采样判定。
- **坦克卡死/重叠** -> 移动前预检目标占位的所有子格；被阻挡则不移动；测试覆盖阻挡场景。
- **草地渲染顺序错误（未遮盖）** -> Decision 4 强制草地最后绘制；单测可断言绘制顺序。
- **单文件 vs 可测试性张力** -> Decision 1 抽离 engine.js，需用户确认接受两文件入口。
- **刷新点被占用** -> Decision 7 改选或延迟，避免刷新即重叠。
- **装甲坦克 HP/损伤态显示** -> 用颜色或图标区分剩余 HP，测试受击不即毁。

## Migration Plan

- **上线步骤**：greenfield，无迁移。在仓库根目录创建 `index.html`、`engine.js`、`test/engine.test.cjs`；运行 `node --test test/` 验证逻辑；浏览器打开 `index.html` 游玩核验。
- **回滚步骤**：删除上述新增文件即可（不影响任何既有内容）。

## Open Questions

- **问题 1**：是否接受 Decision 1 的“入口单文件 + 逻辑抽离 engine.js（共 2 个交付文件）”以换取可无头测试？还是坚持严格单 `index.html`（改用浏览器自测模式）？
  - **决策负责人**：用户（design 审阅时确认）。
- **问题 2**：固定地图的具体布局（砖墙/钢块/海洋/草地的摆放）将在 tasks/实现阶段给出一张手设计布局图。
  - **决策负责人**：实现时定稿（符合规格即可）。
