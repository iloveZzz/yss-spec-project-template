# L1 多宿主非阻断 Review Hooks 启用与排障指南

Review Hooks 属于**可选启用、非阻断、fail-open 的 Agent 宿主事件钩子**（非 Git 提交钩子），支持 Claude Code、Codex、Antigravity 与 Pi 四个宿主。

## 一、隔离与安全不变量

- **不纳入受管分发**：`.claude/settings.json`、`.codex/hooks.json`、`.agents/hooks.json`、`.pi/settings.json` 归用户工程所有，`yss sync` 不覆盖它们。
- **与 `yss-spec-progress` Hooks 完全隔离**：使用独立受管标识（`code-review/scripts/review-hook.mjs` / `pi-review-hook.js` / `yss-code-review`）与独立开关 `YSS_REVIEW_HOOK=off`（不影响 `YSS_SPEC_HOOK`）；启用与卸载均不触碰用户其他 Hooks，损坏 JSON 拒绝覆写。
- **零 LLM 成本与 fail-open**：仅在编码回合结束时运行只读 `ocr delegate preview --format json`（未装 `ocr` 时退回只读 `git status --porcelain`），命中敏感路径（如权限、安全、资金、迁移、`*Mapper.xml`、OpenAPI/`-client`）或待审文件数达阈值（默认 `YSS_REVIEW_HOOK_MIN_FILES=4`）时输出一条非阻断提醒；未命中不输出，任何异常或超时均静默放行，绝不阻断提交、绝不调付费模型、绝不写文件。

## 二、预览、启用与卸载命令

```sh
# 预览增量改动（零写入）
node .agents/skills/code-review/scripts/configure-review-hooks.mjs --host all --root "<工程根目录>" --dry-run

# 按需启用指定宿主（claude | codex | antigravity | pi | all）
node .agents/skills/code-review/scripts/configure-review-hooks.mjs --host claude --root "<工程根目录>"

# 幂等卸载（仅移除 Review Hooks 受管项，保留 yss-spec-progress 及其他配置）
node .agents/skills/code-review/scripts/configure-review-hooks.mjs --host claude --root "<工程根目录>" --uninstall
```

## 三、常用环境变量

| 环境变量 | 默认值 | 说明 |
| --- | --- | --- |
| `YSS_REVIEW_HOOK` | 启用 | 设为 `off` / `0` / `false` / `disabled` 即可临时静默关闭全部 Review Hooks |
| `YSS_REVIEW_HOOK_MIN_FILES` | `4` | 触发非敏感变更提醒的最小待审文件数阈值 |
| `YSS_REVIEW_HOOK_TIMEOUT_MS` | `3000` | 单次钩子只读探测超时上限（500–8000 毫秒），超时直接 fail-open 放行 |
