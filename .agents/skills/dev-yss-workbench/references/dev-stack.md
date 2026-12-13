# 开发栈启动与热部署

从目标 `yss-cli` 仓库根目录执行。先核对当前检出已安装依赖（`ui/node_modules`、`workbench-node/node_modules`）与锁定 Node 版本（`workbench-node/package.json` 的 `engines.node`）。

## 1. 前置检查（首次或依赖变动时）

1. 确认原生锁模块存在：`workbench-node/build/Release/workbench_lock.node`。仅在缺失或修改 `workbench-node/native/` 时运行 `MACOSX_DEPLOYMENT_TARGET=13.5 pnpm --dir workbench-node build`；日常改 TypeScript 走 `tsc --watch` 增量编译，不重复 `node-gyp rebuild`。
2. 确认 `ui/dist/index.html` 至少存在一次（`workbench-node serve` 启动时会检查 `assets/index.html`）；缺失时先跑一次 `pnpm --dir ui build`。

## 2. 一键三层热部署（推荐日常开发、调试与快速验证）

一条命令拉起全栈并自动根据改动层选择最小热更新路径：

```bash
node <技能目录>/scripts/workbench-dev-runner.mjs \
  --repo "$PWD" \
  --data-dir /tmp/yss-wb-dev/default/data \
  --backend-port 14510 \
  --ui-port 5173
```

按需附加参数：
- **带真实项目/助手配置冷启动**（安全克隆已停机源目录的隔离副本，自动剔除锁与会话文件）：
  `--seed-from /abs/path/to/stopped-data-dir`（如需覆盖旧开发目录再加 `--force-reseed`）。
- **同步拉起未打包 Electron 桌面 + DevTools**：
  `--electron --devtools`
- **挂载 Node Inspector 断点调试后端**：
  `--inspect-port 9229`
- **只改前端页面、跳过后端编译监控**：
  `--no-tsc-watch`
- **切到生产等价静态模式（验证严格 CSP、离线字体与打包分包）**：
  `--mode static`（内部改用 `vite build --watch`，`workbench-node` 下发 `Cache-Control: no-store`，构建完成后刷新页面即生效）。

### 三层热部署响应矩阵

| 修改目录 | 触发机制 | 生效方式与预期行为 |
|---|---|---|
| `ui/src/**`（Vue / TS / CSS） | Vite 原生 HMR | 毫秒级模块热替换，保留页面状态与当前标签页会话令牌 |
| `workbench-node/src/**`（路由 / 领域 / Bot） | `tsc --watch` 输出 `0 errors` 且按内容摘要判定后端 `dist/` 变化 | 先优雅 `SIGTERM` 等旧 `serve` 彻底退出释放 OS 锁，再在同端口拉起新 `serve` 并自动打印新 `#connect=<grant>` 链接；存在 TS 错误时保留旧服务不中断；仅改注释或纯类型时跳过重启 |
| `workbench-node/src/desktop.ts`、`entrypoints/desktop/**`、`*-preload.cts` | `tsc --watch` 输出 `0 errors` 且桌面壳 `dist/` 变化 | `--electron` 开启时仅热重启未打包 Electron，后端 `serve` 与 Vite 不断开 |
| `workbench-node/src/protocol/**` | Vite `@yss/protocol` 别名 + `tsc --watch` | 前端 HMR 与后端锁安全热重启同步生效 |

### 交互热键与后端重启后的秒级重连

- **TTY 热键**：`r` 手动热重启后端、`u` 立即铸造新 `#connect=<grant>` 链接、`e` 启动或重启 Electron、`s` 打印实时状态、`q` 优雅关闭全部进程并释放锁。
- **浏览器重连**：后端热重启后直接打开编排器新打印的 `[connect]` 链接（或运行 `workbench-dev-inspect.mjs url --data-dir <dir> --ui-origin http://127.0.0.1:5173`）。
- **Electron 重连**：后端热重启后无需重启桌面，直接在 Electron 按 `CmdOrCtrl+Shift+L`（菜单「开发 → 重新连接工作台服务」）即可重签令牌并刷新窗口。
- **Agent / 脚本读取状态**：查看 `<data-dir 上级>/dev-state.json`（含 `status`、`backendOrigin`、`uiOrigin`、`restartCount`、`desktopRestartCount`、`lastCompileOkAt`、`lastRestartAt`，不含任何会话令牌或授权码）。

## 3. 手工拆终端模式（需要精细接管单个子进程时）

```bash
# 1) 后端增量编译
pnpm --dir workbench-node exec tsc --watch --preserveWatchOutput

# 2) 隔离后端服务（修改后确认 tsc 无错再手工重启）
node --inspect=127.0.0.1:9229 workbench-node/dist/cli.js serve \
  --data-dir /tmp/yss-wb-dev/data --assets "$PWD/ui/dist" --port 14510 --initialize

# 3) 前端 Vite HMR 代理（注意用 exec vite，避免 pnpm 10 转发多余 --）
YSS_WORKBENCH_DEV_BACKEND=http://127.0.0.1:14510 \
  pnpm --dir ui exec vite --host 127.0.0.1 --port 5173 --strictPort

# 4) 可选未打包 Electron 附着同一后端
YSS_ELECTRON_NODE="$(which node)" YSS_WORKBENCH_DEV_STDIO=1 \
  pnpm --dir workbench-node exec electron . \
    --data-dir /tmp/yss-wb-dev/data \
    --user-data-dir /tmp/yss-wb-dev/electron-profile \
    --ui-origin http://127.0.0.1:5173 --devtools
```

## 4. 常用开发环境变量与联调入口

- `YSS_WORKBENCH_ENGINEERING_CLI=/abs/path/to/yss`：指定「工程维护」和 Bundle 技能目录所使用的候选 `yss` CLI。
- `YSS_WORKBENCH_PROGRESS_PILOT=0` / `YSS_WORKBENCH_PROGRESS_PILOT_MODEL=<provider/model>`：关闭或固定「下一步与依据」OpenUI 编排模型。
- `YSS_PI_EXECUTABLE=/abs/path/to/pi`、`PI_CODING_AGENT_DIR=<dir>`：锁定 Pi 可执行程序与配置目录。
- `DSH_HOME=<dir>`、`YSS_DSH_ACP_LOOPBACK_PORT=<port>`：覆盖 DSH 配置目录或 ACP 回环端口。
- 团队服务联调：`node workbench-node/dist/cli.js team-serve --data-dir <隔离团队目录> --team-config <0600私有JSON> --port <端口>`。
