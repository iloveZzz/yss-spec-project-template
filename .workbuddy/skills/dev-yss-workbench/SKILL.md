---
name: dev-yss-workbench
description: 在开发模式下启动并实时调试 YSS 可视化工作台（yss-cli），覆盖 Vue 页面热更新、Node.js/Electron 工作台服务热重启及 AI Bot 实时追踪与一键验证；打包桌面候选请改用 package-yss-desktop。
---

# 调试 YSS 工作台开发模式

进入用户指定的 `yss-cli` 检出（未指定时默认核对 `~/Projects/yss-cli`），先读该检出的 `AGENTS.md`、检查实际分支与工作树状态，保留无关未提交改动。

## 硬性边界

- **隔离数据与配置**：开发态服务默认使用位于 Git 工作树之外的独立 `--data-dir`（`workbench-node` 与编排器均拒绝 Git 工作树内目录）；启动未打包 Electron 时同时传 `--user-data-dir <独立目录>` 隔离桌面配置与单实例锁。未经用户明确授权，绝不直接连接、改写或清理用户正式工作台数据目录（macOS 默认 `~/Library/Application Support/com.ysstech.yss-workbench`）；需用真实数据复现时，通过 `--seed-from` 从已停机目录或一致备份克隆隔离副本。
- **仅限回环与未打包态**：开发代理 `YSS_WORKBENCH_DEV_BACKEND`、Electron `--ui-origin` / `--devtools`、Vite 服务与 Node `--inspect` 均限定 `127.0.0.1`；严禁外发或持久化 `workbench-node.session.json` 中的令牌或 `#connect=<grant>` 链接。
- **不污染正式构建**：不把临时数据目录、状态文件或调试日志写入仓库；改动收尾按实际修改范围跑对应静态检查与实时冒烟，交付时说明实际启动、验证结果及仍运行中的后台进程。

## 按调试目标加载参考

| 调试目标 | 加载参考 |
|---|---|
| 一键启动三层热部署栈（`workbench-dev-runner.mjs`、种子副本隔离、手工拆终端、Electron 热重启或静默 CSP 验证模式） | [开发栈启动与热部署](references/dev-stack.md) |
| 快速验证与排查页面 DOM、网络、WebSocket、A2UI/OpenUI 卡片、Electron 窗口/IPC 或 Node.js 服务断点 | [页面与工作台实时调试](references/ui-and-workbench-debug.md) |
| 调试 AI Bot（Pi/DSH 宿主探测、生效上下文与扩展预检、`bot-run --stream` 一键闭环、消息/Trace 诊断与 CUA） | [AI Bot 实时调试](references/ai-bot-debug.md) |

## 内置零依赖开发工具

- **`scripts/workbench-dev-runner.mjs`**：一键拉起并托管三层热部署栈（`ui/src/**` Vite HMR、`workbench-node/src/**` `tsc --watch` 零错误后锁安全热重启并自动打印新链接、Electron 桌面壳独立热重启），支持 `--seed-from` 安全隔离克隆、TTY 单键热键（`r`/`u`/`e`/`s`/`q`）与无令牌 `dev-state.json`。
- **`scripts/workbench-dev-inspect.mjs`**：默认强制 `--data-dir` 并核验 `realpath` 与 HMAC 挑战，提供 `smoke`（一键全链路快检）、`url`、`health`、`models`、`jobs`、`bots`、`context`、`pi-preview`、`trace`、`messages`、`cua`、`tail-job`、`tail-changes`、`bot-run --stream` 与 `bot-stop`。运行 `--help` 查看全部参数。

验证完成后按顺序停止临时进程（编排器按 `q` 或发 `SIGTERM` 自动清理全部子进程并释放锁）；如需保留实例继续手工调试，向用户明确报告数据目录、监听地址、状态文件路径与停止方式。
