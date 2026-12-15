# 多宿主 Spec 非阻断 Hooks 启用与排障指南

本指南用于在 **Claude Code**、**Codex**、**Antigravity**、**Pi** 中按需启用 `yss-spec-progress` 提供的三点非阻断 Spec Hooks。

- **脚本分发位置**：确定性脚本位于 `.agents/skills/yss-spec-progress/scripts/spec-hook.mjs`（Pi 原生扩展适配器位于同目录 `pi-spec-hook.js`，均随 YSS 模板技能受管更新）。
- **宿主配置文件所有权**：`.claude/settings.json`、`.claude/settings.local.json`、`.codex/hooks.json`、`.agents/hooks.json`、`.pi/settings.json`、`.pi/extensions` 均明确排除出 YSS Bundle，完全归用户工程所有，`yss attach` / `yss sync` 不会覆盖或冲突。
- **运行前提**：本机已安装 Node.js（18+）及新版 `yss` CLI；无需部署任何外部常驻服务，工作台未运行时自动降级为纯本地离线扫描，绝不冷启动 Node 工作台。

## 一、三点 Hook 行为矩阵

会话摘要沿用当前身份的有效进度。签收按本人可办的 `toSign` 去重计数，旧版只给分组提醒时不推测条目数。团队待签总数、文件编辑和摘要变化都不能推定本人要确认。离线或权限未核实时只提示最近结果待核实，不提供办理入口。

| 钩子点 | 触发时机 | 实际行为 | 绝不做的事 |
| --- | --- | --- | --- |
| `SessionStart` | 新会话启动时 | 记录初始工作树基线（供 `Stop` 排除既有脏文件）；显式传 `--root <repoRoot>` 复用运行中工作台（`--if-running`）自动命中唯一匹配该仓的运行实例并注入紧凑 Spec 摘要（命中非默认自定义目录时附带紧凑 `dataDir` 标注）；遇到多实例冲突（`AMBIGUOUS_WORKBENCH`）时输出单行冲突提示而不误报离线；离线时退回纯 Rust `local-scan` 并明示离线降级；无关联 Spec 时静默退出 | 不冷启动工作台、不修改文件或数据库、不泄露凭据 |
| `PostToolUse` | 编辑/写入文件后 | 非 `.md`/`.markdown` 与普通文档（如 `README.md`）零开销跳过；识别 `*-interaction.md`/`*-design.md` 附属稿不误报、不单独建档；对主 Spec 做非阻断 `<!-- yss-spec -->` 校验，在线仅用 `register --refresh-only` 刷新已登记项（未登记新路径仅提示，不新建重复 Spec；遇多实例 `AMBIGUOUS_WORKBENCH` 时静默跳过绝不猜库写入） | 绝不阻断保存/编辑（不返回 `exit 2` 或 `block`）、不自动创建重复 Spec、不自动 `confirm-content` |
| `Stop` | 回合结束前 | 检测防循环标志（`stop_hook_active`/`continuationActive`）；排除会话前既有脏文件与 `.yss/spec-ledger/**`；兜底扫描本轮新增主 Spec 元数据（覆盖 Shell 重定向与 Codex `apply_patch`）；显式传 `--root <repoRoot>` 复用运行中实例核对同步态；仅在本轮有未同步 Spec/关联改动或未落盘账本时给出单次简短提醒；遇多实例 `AMBIGUOUS_WORKBENCH` 时给出单行冲突提醒而不误报离线 | 绝不阻断结束（永远 `exit 0`，绝不返回 `continue`/`block`）、不自动写 stage `doing`/`done`、不触发 `yss-spec-autopilot`、不执行 `git` 写操作 |

## 二、环境变量控制

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `YSS_SPEC_HOOK` | 设为 `off`（或 `0`/`false`）时立即零副作用静默关闭全部 3 个钩子 | 开启 |
| `YSS_BIN` | 显式指定 `yss` 可执行文件绝对路径（适合非交互 Shell 的 `PATH` 未包含 `~/.local/bin` 时） | `yss` |
| `YSS_WORKBENCH_DATA_DIR` | 显式指定自定义本机工作台 `--data-dir`。未设置时，Hook 会随 CLI 自动发现唯一匹配当前仓库的运行中工作台（含自定义目录）；仅在本机同时运行多个关联当前仓的工作台时需显式设置以消除冲突 | 自动发现 / 默认目录 |
| `YSS_HOOK_TIMEOUT_MS` | 单次 CLI 调用超时上限（毫秒），超时必 fail-open，有效范围 `500..8000` | `2500` |

## 三、一键增量启用与卸载（推荐）

技能目录自带确定性配置工具 `configure-hooks.mjs`：
- 仅增量合并受管条目，完整保留用户既有权限、环境变量与其他自定义 Hooks；
- 重复执行幂等，不会叠加重复条目；
- 目标配置文件若存在 JSON 语法错误，**拒绝写入并原样保留文件**，报告错误位置；
- 卸载（`--uninstall`）仅移除受管条目，不误删用户原有配置。

```sh
# 1. 先预览将要写入的宿主配置
node .agents/skills/yss-spec-progress/scripts/configure-hooks.mjs --host all --root . --dry-run

# 2. 按实际使用的宿主增量启用（可单选 claude / codex / antigravity / pi 或 all）
node .agents/skills/yss-spec-progress/scripts/configure-hooks.mjs --host claude --root .
node .agents/skills/yss-spec-progress/scripts/configure-hooks.mjs --host codex --root .
node .agents/skills/yss-spec-progress/scripts/configure-hooks.mjs --host antigravity --root .
node .agents/skills/yss-spec-progress/scripts/configure-hooks.mjs --host pi --root .

# 3. 卸载受管条目
node .agents/skills/yss-spec-progress/scripts/configure-hooks.mjs --host all --root . --uninstall
```

## 四、多宿主原生配置模板参考

### 1. Claude Code（`.claude/settings.json`）

```json
{
  "hooks": {
    "SessionStart": [
      {
        "matcher": "",
        "hooks": [
          {
            "type": "command",
            "command": "node \"$CLAUDE_PROJECT_DIR/.agents/skills/yss-spec-progress/scripts/spec-hook.mjs\" --host claude --event session-start",
            "timeout": 5
          }
        ]
      }
    ],
    "PostToolUse": [
      {
        "matcher": "Edit|Write|MultiEdit",
        "hooks": [
          {
            "type": "command",
            "command": "node \"$CLAUDE_PROJECT_DIR/.agents/skills/yss-spec-progress/scripts/spec-hook.mjs\" --host claude --event post-tool-use",
            "timeout": 5
          }
        ]
      }
    ],
    "Stop": [
      {
        "matcher": "",
        "hooks": [
          {
            "type": "command",
            "command": "node \"$CLAUDE_PROJECT_DIR/.agents/skills/yss-spec-progress/scripts/spec-hook.mjs\" --host claude --event stop",
            "timeout": 5
          }
        ]
      }
    ]
  }
}
```

### 2. Codex（`.codex/hooks.json`）

> **Codex 启用前提**：Codex 仅在**已信任的仓库**且开启 `/hooks` 时加载项目内 `.codex/hooks.json`。Codex 通过 `apply_patch` 修改主 Spec 时会直接触发 `PostToolUse` 校验与在线刷新；若改用 Shell 重定向等未触发文件路径 `PostToolUse` 的方式修改，本钩子会在回合结束时的 `Stop` 钩子自动兜底扫描本轮新增主 Spec 改动并给出校验与同步提醒。

```json
{
  "hooks": {
    "SessionStart": [
      {
        "matcher": "",
        "hooks": [
          {
            "type": "command",
            "command": "node .agents/skills/yss-spec-progress/scripts/spec-hook.mjs --host codex --event session-start",
            "timeout": 5
          }
        ]
      }
    ],
    "PostToolUse": [
      {
        "matcher": "Edit|Write|MultiEdit|apply_patch",
        "hooks": [
          {
            "type": "command",
            "command": "node .agents/skills/yss-spec-progress/scripts/spec-hook.mjs --host codex --event post-tool-use",
            "timeout": 5
          }
        ]
      }
    ],
    "Stop": [
      {
        "matcher": "",
        "hooks": [
          {
            "type": "command",
            "command": "node .agents/skills/yss-spec-progress/scripts/spec-hook.mjs --host codex --event stop",
            "timeout": 5
          }
        ]
      }
    ]
  }
}
```

### 3. Antigravity（`.agents/hooks.json`）

> Antigravity 的 `command` 默认以 `hooks.json` 所在目录（`.agents/`）为工作目录，因此相对脚本路径为 `./skills/yss-spec-progress/scripts/spec-hook.mjs`；输出严格遵守 camelCase protojson 契约：`PostToolUse` 始终输出 `{}`（不覆盖工具输出），诊断留存至 `Stop` 与日志；`Stop` 永远不输出 `"decision": "continue"`。

```json
{
  "yss-spec-progress": {
    "SessionStart": [
      {
        "type": "command",
        "command": "node ./skills/yss-spec-progress/scripts/spec-hook.mjs --host antigravity --event session-start",
        "timeout": 5
      }
    ],
    "PostToolUse": [
      {
        "matcher": "write_file|edit_file|write_to_file|replace_file_content|multi_replace_file_content",
        "hooks": [
          {
            "type": "command",
            "command": "node ./skills/yss-spec-progress/scripts/spec-hook.mjs --host antigravity --event post-tool-use",
            "timeout": 5
          }
        ]
      }
    ],
    "Stop": [
      {
        "type": "command",
        "command": "node ./skills/yss-spec-progress/scripts/spec-hook.mjs --host antigravity --event stop",
        "timeout": 5
      }
    ]
  }
}
```

### 4. Pi（`.pi/settings.json` + 原生扩展 `pi-spec-hook.js`）

> **Pi 启用前提**：Pi 仅在**已信任的项目目录**中加载 `.pi/settings.json` 与 `.pi/extensions/`（交互式 TUI 首次打开按提示选择信任，命令行非交互模式传 `--approve` / `-a`）。`.pi/settings.json` 中的相对路径以 `.pi/` 为基准，因此扩展路径为 `../.agents/skills/yss-spec-progress/scripts/pi-spec-hook.js`。
>
> 生命周期映射：`session_start` + 首次 `before_agent_start`（注入 `SessionStart` 摘要）→ `tool_result`（仅监听 `edit`/`write` 且非 `.md` 零开销跳过）→ `agent_settled`（单次非阻断提醒，绝不触发新回合）。

```json
{
  "extensions": [
    "../.agents/skills/yss-spec-progress/scripts/pi-spec-hook.js"
  ]
}
```

## 五、常见问题排查

1. **Hook 没有任何输出？**
   - 检查是否设置了 `YSS_SPEC_HOOK=off`；
   - 检查非交互 Shell 的 `PATH` 是否能找到 `yss`（找不到时 Hook 自动静默 fail-open，可在环境或命令中配置 `YSS_BIN=/absolute/path/to/yss`）；
   - 检查当前仓库是否存在主 Spec 或已在线关联工作台（无任何 Spec 且未关联时默认静默零噪音）。
2. **显示「工作台未运行（离线模式）」或「工作台冲突提示」？**
   - 「工作台未运行（离线模式）」表示已用纯 Rust `local-scan` 降级。Hook 始终非阻断，保留 `--if-running` 兼容旧版，不安装依赖、不启动服务。启动 YSS Desktop 并选择原目录后，下次触发会复用匹配实例。CLI 的 `yss workbench` 仅打开浏览器。
   - 「工作台冲突提示」表示本机同时运行了多个已登记当前仓库的工作台实例（`AMBIGUOUS_WORKBENCH`）。为防止串库误写，Hook 不会自动择库写入；请运行 `yss workbench instances --root . --json` 查看全部运行中实例，并通过 `YSS_WORKBENCH_DATA_DIR` 或停掉多余测试实例消除歧义。
3. **修改了普通代码但 `Stop` 没有提醒？**
   - 仅当当前仓库存在在线关联的活跃 Spec 或本轮修改了本地主 Spec，且存在会话启动后新增的未同步改动（排除会话前既有脏文件与 `.yss/spec-ledger/**`）时才会触发单次提醒。
4. **模板升级后 Hook 脚本会冲突吗？**
   - 不会。脚本文件位于 `.agents/skills/yss-spec-progress/scripts/` 受管目录内，`yss sync` 直接平滑升级脚本，不动用户的 `.claude/settings.json`、`.codex/hooks.json`、`.agents/hooks.json` 或 `.pi/settings.json`。
