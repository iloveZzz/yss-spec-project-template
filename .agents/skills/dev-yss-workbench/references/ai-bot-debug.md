# AI Bot 实时调试

所有以下命令均通过 `scripts/workbench-dev-inspect.mjs` 读取已核验 `realpath` 与 HMAC 挑战的本机 `workbench-node.session.json`，不暴露会话令牌。

## 1. 宿主与模型实时探测（Pi / DSH）

先确认工作台实际探测到的可执行路径、版本、鉴权状态与可用模型，避免“本机终端能跑但工作台报不可用”：

```bash
# 一次汇总工作台健康、Pi 与 DSH 宿主状态（加 --refresh 强制重新探测）
node <技能目录>/scripts/workbench-dev-inspect.mjs health --data-dir <dir> --refresh

# 查看指定宿主可用模型列表
node <技能目录>/scripts/workbench-dev-inspect.mjs models --data-dir <dir> --host pi --refresh
node <技能目录>/scripts/workbench-dev-inspect.mjs models --data-dir <dir> --host dsh --refresh
```

若需要指向自定义或候选宿主，在启动编排器或 `serve` 前设置：
- Pi：`YSS_PI_EXECUTABLE=/abs/path/to/pi`、`PI_CODING_AGENT_DIR=<dir>`
- DSH：`DSH_HOME=<dir>`、`YSS_DSH_ACP_LOOPBACK_PORT=<port>`
- OpenUI 视图编排：`YSS_WORKBENCH_PROGRESS_PILOT=1`、`YSS_WORKBENCH_PROGRESS_PILOT_MODEL=<provider/model>`

## 2. 派发前预检：生效上下文、记忆预算与 Pi 扩展计划

排查“为什么 Bot 没读到某个技能/记忆/项目事实”或“为什么某个扩展没加载”时，直接读取服务端真实编译结果：

```bash
# 列出当前开发工作台里的助手、频道、会话与近期概览
node <技能目录>/scripts/workbench-dev-inspect.mjs bots --data-dir <dir>

# 预览指定助手的实际注入上下文、常驻/主题记忆预算、项目事实与技能指针索引
node <技能目录>/scripts/workbench-dev-inspect.mjs context \
  --data-dir <dir> --assistant <assistantId>

# 预览单轮 Pi 扩展加载/跳过决策与内置 MCP 开关
node <技能目录>/scripts/workbench-dev-inspect.mjs pi-preview \
  --data-dir <dir> --sandbox off --policy readonly_only
```

## 3. 一键触发 → 实时事件流 → 自动 Trace 摘要闭环

1. **通过 owner 通道一键回归（推荐快速调试与复测）**：`/api/bot-cli/run` 载荷严格支持两种结构：
   - 新建会话：`{"requestId":"<稳定ID>","assistant":"<助手ID或唯一名>","project":"<工程ID/名称/绝对路径>","task":"<任务正文>"}`
   - 续接已有会话：`{"requestId":"<稳定ID>","conversation":"<32位hex会话ID>","task":"<任务正文>"}`

```bash
# 一条命令完成：提交 → 实时流式打印作业事件 → 结束后自动输出 traceSummary 与 result
node <技能目录>/scripts/workbench-dev-inspect.mjs bot-run \
  --data-dir <dir> --payload-file /tmp/bot-debug-req.json --stream --timeout 180

# 仅轮询状态（遇到 waitingInput 待人工答复/接管时会自动提示并返回）
node <技能目录>/scripts/workbench-dev-inspect.mjs bot-run \
  --data-dir <dir> --payload-file /tmp/bot-debug-req.json --follow --timeout 180

# 中止失控或卡住的调试请求
node <技能目录>/scripts/workbench-dev-inspect.mjs bot-stop \
  --data-dir <dir> --request-id <requestId>
```

2. **在页面 `#/bots` 触发并在终端跟踪**：

```bash
# 快速列出近期 Bot 轮次拿到 jobId 与 conversationId
node <技能目录>/scripts/workbench-dev-inspect.mjs jobs --data-dir <dir> --kind botRound --limit 10

# 实时跟踪该轮作业事件流
node <技能目录>/scripts/workbench-dev-inspect.mjs tail-job --data-dir <dir> --job <jobId>
```

3. **前端流式渲染与阶段耗时**：在浏览器/Electron DevTools 控制台设置 `window.__YSS_PI_TIMINGS__ = true`，对比 `verifyScope` → `checkRuntime` → `prepareWorkspace` → `promptAccepted` → `finalizeArtifacts` 耗时。

## 4. 逐轮 Trace、原始消息与智能诊断

每轮 Bot 执行（无论成功、失败或中止）都可以直接拉取完整追踪、模型收发消息、证据和诊断事实：

```bash
# 拉取逐轮 Trace（步骤、工具调用、策略拒绝码、用量、错误摘要）与诊断事实
node <技能目录>/scripts/workbench-dev-inspect.mjs trace \
  --data-dir <dir> --conversation <conversationId> --job <jobId> --diagnosis

# 查看该轮实际发送与接收的原始消息
node <技能目录>/scripts/workbench-dev-inspect.mjs messages \
  --data-dir <dir> --conversation <conversationId> --job <jobId>
```

排查重点：
- **策略拒绝码（`POLICY_DENIAL_CODES`）**：区分“模型报错”还是“工作台安全护栏拦截”，常见拒绝码包括 `path_outside_scope`、`project_read_only`、`gui_disabled`、`out_of_whitelist_origin`、`redirect_or_cross_origin_blocked`、`mid_turn_widening_blocked`、`level_insufficient`。
- **宿主能力差异**：Pi 上报 `tokenUsage` / `cacheUsage` / `costUsage` / `perCallModelSteps`；DSH 宿主当前不提供按步 token/cost 明细，属于能力边界而非丢数据。
- **只读会话脱敏**：若在 DSH 只读会话复现 Trace/截图缺失，确认是否命中只读脱敏策略；调试原始路径与完整追踪请使用本机开发工作台（`owner`/`local`）。
- **子进程标准错误**：Pi/DSH 子进程 stderr 由 `StderrRingBuffer` 截尾保留（最近 100 行 / 64 KiB）并写入失败诊断；如需实时原始输出，配合编排器 `--inspect-port` 或 `serve` 终端日志排查。

## 5. GUI 控制、内置浏览器与工程交付专项排查

- **CUA / GUI 权限**：运行 `workbench-dev-inspect.mjs cua --data-dir <dir> --refresh` 检查 `standalone` vs `embedded` 模式、辅助功能/录屏权限及白名单状态。本地未签名或 `adhoc` 签名的开发态默认使用 `standalone`，避免每次重编导致 macOS TCC 授权失效。
- **内置浏览器（Electron）**：在未打包 Electron 中配合 `--devtools` 核查 `window.yssDesktopBrowser.getState(conversationId)` 与后端 `/api/bots/:id/embedded-browser/projection` 是否一致。
- **Spec 驱动工程交付（Deliveries / Mandates / Triage）**：配合 `workbench-node/dist/cli.js queue|delivery|mandates|triage --data-dir <dir>` 实时检查隔离 Git worktree、冻结补丁与校验凭证。
