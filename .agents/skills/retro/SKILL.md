---
name: retro
description: 仅在用户明确要求复盘 Agent 会话时使用，根据当前或指定会话的记录整理发现、证据缺口和改进建议。
---

# 复盘 Agent 会话

用户明确要求复盘 Agent 会话或在 Codex 中点名 `$retro` 时，默认复盘当前会话，指定历史会话则按其范围处理。普通项目复盘沿用 `yss-write-docs`，任务中的返工仍在当前任务中处理。

先从提供本技能的同一有效工程根读取 `.agents/skills/yss-write-docs/references/pr-and-retro.md` 的「Agent 会话复盘」小节再开展取证与建议分级（参考不可读时用可归属目标会话的现有材料给出可确认发现并说明缺口）。跨仓会话复盘发现的地图过期、反向指针断链或跨仓技能误选，明确指出应回流到 Home 的 `REPOSITORIES.md` / `AGENTS.md`（交由 `yss-home-repo` 维护）还是对应子仓规则。

复盘操作限只读取证与报告。实施改进按当前任务的实际授权执行。
