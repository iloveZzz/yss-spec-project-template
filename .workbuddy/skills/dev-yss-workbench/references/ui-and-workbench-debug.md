# 页面与工作台实时调试

## 1. 一键全链路冒烟快检（改完即验）

对正在运行的开发栈（无论是编排器还是手工启动）执行 1 秒级端到端验证：

```bash
node <技能目录>/scripts/workbench-dev-inspect.mjs smoke \
  --data-dir /tmp/yss-wb-dev/default/data \
  --ui-origin http://127.0.0.1:5173
```

一次校验 6 项核心通路并给出结构化 PASS/FAIL 与耗时：
1. `node-session`：HMAC 握手、服务版本、能力列表及 `runtimeHealth !== 'stalled'`；
2. `changes-ndjson`：`/api/changes` 首条修订帧；
3. `vite-proxy-local-view-open`：Vite 代理同端口 `POST /api/local-view/open` 成功换取视图令牌，且**跨端口回环 `Origin` 必须返回 `403`**；
4. `bot-canvas-sandbox`：`/bot-canvas-sandbox` 离线渲染壳返回 `200`；
5. `changes-websocket`：直连或经 Vite 代理的 `WS /api/changes/ws` 101 升级、首帧令牌鉴权与状态帧回推；
6. `bots-and-pi-runtime`：`/api/bots`、`/api/agent/runtime?host=pi` 与 `/api/runtime/pi/extensions/preview-turn`。

## 2. 浏览器页面实时调试（DevTools / Chrome DevTools MCP）

1. 通过 `workbench-dev-inspect.mjs url --data-dir <dir> --ui-origin http://127.0.0.1:5173` 取得一次性 `#connect=<grant>` 链接打开浏览器（页面换取 `sessionStorage['workbench.token']` 后会清除 URL hash 中的 grant；随后切到 `#/bots`、`#/workbench`、`#/specs` 等目标路由）。
2. 页面修改后依靠 Vite HMR 毫秒级刷新，保留当前标签页登录态；使用浏览器 DevTools 或 Chrome DevTools MCP 核对：
   - **Console**：Vue 渲染异常、Zod 协议校验报错、A2UI/OpenUI 降级日志（目标 0 未捕获异常）。
   - **Network → WS**：定位 `ws://127.0.0.1:<port>/api/changes/ws`，核对首帧鉴权、主题订阅与 60ms 合并推送。
   - **Network → Fetch/XHR**：排查状态码与 `error.code`/`error.context`。
   - **流式性能计时**：控制台执行 `window.__YSS_PI_TIMINGS__ = true` 观察 Pi 流式渲染与阶段耗时。

## 3. Electron 桌面与主进程 / IPC 调试

仅在未打包开发态（`!app.isPackaged`）提供以下入口：

- **自动弹出 DevTools**：启动时加 `--devtools`（或 `YSS_WORKBENCH_DEVTOOLS=1`）。
- **菜单与快捷键**：菜单栏「开发」提供 `切换 DevTools`（`CmdOrCtrl+Alt+I`）、`重新加载页面`（`CmdOrCtrl+R`）、`强制重新加载`（`CmdOrCtrl+Shift+R`）、`重新连接工作台服务`（`CmdOrCtrl+Shift+L`，后端热重启后免重启 Electron 一键重签令牌）。
- **验证预加载桥**：在渲染进程控制台检查 `window.yssDesktopNavigation` 与 `window.yssDesktopBrowser`。若为 `undefined`，核对 `--ui-origin` 是否与当前页面同源且经未打包 Electron 启动。

## 4. 工作台后端服务实时调试

- **Node Inspector 断点**：编排器加 `--inspect-port 9229`（或手工 `node --inspect=127.0.0.1:9229 ...`），通过 Chrome `chrome://inspect` 或 IDE Attach 下断点。
- **实例与健康快照**：`workbench-dev-inspect.mjs health --data-dir <dir> --refresh`。
- **实时变更流**：`workbench-dev-inspect.mjs tail-changes --data-dir <dir>` 观察 `revision`、`changeSequence`、`jobsVersion`、`activityVersions`。
- **原始 CLI 对照**：`node workbench-node/dist/cli.js inspect|snapshot|queue|list-specs|project-list --data-dir <dir>`。

## 5. 常见开发态故障速查

| 现象 | 根因与核对动作 |
|---|---|
| `403 FORBIDDEN`（请求来源无法核对） | `workbench-node` 校验 `Host` 与 `Origin` 等于 `session.origin`，且 Vite 代理仅对与自身同端口的回环 `Origin` 重写。确认 `YSS_WORKBENCH_DEV_BACKEND` 指向后端端口，且未混用其他端口或 `localhost` 与 `127.0.0.1`。 |
| `401 SESSION_EXPIRED` | 直接打开了裸地址或后端刚热重启。浏览器打开编排器打印的新 `[connect]` 链接（或按 `u` 重新铸造）；Electron 按 `CmdOrCtrl+Shift+L` 一键重连。 |
| `UNSAFE_PATH`（工作台数据目录不能位于 Git 工作树内） | `--data-dir` 落在仓库目录内，改用 `/tmp/yss-wb-dev/...` 等仓外路径。 |
| `LOCKED`（目录锁被占用） | 同一 `--data-dir` 仍有旧 `serve` 或 Electron 持有锁。用 `inspect` 核对原 `pid` 后正常停止再启。 |
| Bot Canvas 预览白屏 | 跑 `smoke` 核对 `/bot-canvas-sandbox` 返回 `200`，在控制台查 `yss-canvas-ready` 握手。 |
| 静态构建后 A2UI 卡片异常 | 切回 `--mode static` 或 `pnpm --dir ui build` 验证；严禁在 `vite.config.ts` 中合并 `zod`（`@a2ui/web_core` 运行时依赖 Zod 3，共享协议使用 Zod 4）。 |

## 6. 按改动范围选择最短静态验证

- **仅改 `ui/`**：`pnpm --dir ui exec eslint <改动文件> --max-warnings 0` + `pnpm --dir ui typecheck`（提交前补全量 `pnpm --dir ui lint`）
- **仅改 `workbench-node/`**：`pnpm --dir workbench-node exec tsc` + `pnpm --dir workbench-node run check:arch`
- **改动共享 `workbench-node/src/protocol/**`**：同时运行上述两端检查，并对运行中开发栈跑一次 `smoke --ui-origin ...`
