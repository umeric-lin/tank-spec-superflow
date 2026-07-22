# Progress Ledger - tank-battle-bullet-brick-fix (hotfix, batch-inline)

## Wave `fixes` (serial, tasks 1+2) — base 1bf82bb..head 1663b4e

- Task 1: complete — 近坦克方二分之一：`stepBullets` 经 `strikeFrontCells` 摧毁正面全部砖格（非仅首格四分之一）。commits 1bf82bb..1663b4e, review clean (pass)
- Task 2: complete — 紧靠砖块命中紧邻：`fire()` 生成行进子弹前先 `strikeFrontCells` 判定紧邻前排，有砖就地消耗不跳到更远格。commits 1bf82bb..1663b4e, review clean (pass)

Wave `fixes` review receipt: **pass** (1bf82bb..1663b4e, report `.superpowers/sdd/reviews/fixes-review.md`, recorded 2026-07-22T15:04:10Z).
Tests: 38/38 pass (3 new TDD tests for both behaviors; 35 existing green, no regression).
