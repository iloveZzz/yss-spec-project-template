# 宿主发现与跨工程技能

配置、诊断宿主加载，或从 Home 读取外部工程技能时按需阅读。技能格式可共享，目录发现、指令优先级、工具权限和会话缓存分别由宿主决定；不要把某个宿主的行为推广到全部客户端。

## 先区分四项事实

1. 完整载荷是否存在：`SKILL.md`、references、scripts、templates 和包外引用资源。
2. 宿主是否原生发现：目录列表或真实技能调用有对应入口，不能只看模型自报。
3. 使用的是哪个工程、worktree 和版本：正文、资源、工程规则分别核实；同名不代表同来源。
4. 需要的工具是否可用：MCP、浏览器、构建命令、写权限和子 Agent 单独检查。

显式读取完整路径可以提供技能上下文，是另一条使用方式，不证明原生注册。读取外部技能不会自动加载外部 AGENTS；资源相对 `SKILL.md` 目录，命令 cwd 使用目标工程。保留宿主的系统与组织规则优先级，不宣称项目技能一定覆盖个人技能。

同名冲突、来源更新或能力受限时，将文件存在、原生发现、实际采用及行为结果分别保留证据。路径、摘要或相关未提交差异绑定内容版本；工具调用或可核查的上下文注入记录支持正文与本次必需资源的实际读取；动作、产物和环境结果支持行为结论。只有技能列表时可说明发现，缺少读取记录时采用来源保持未知。

技能内相对资源以该技能目录为基准，明确的工程根引用按目标工程根解析。正文与必要资源核对同一有效来源，缺失时说明依赖缺口及可继续工作。显式读取接续单独记录，保留首次误用、人工纠正和恢复后的结果。刷新方式依实际宿主核实，新会话仍需核对读取内容；退出码、最终自述与文件一致各自只支持其可观察范围。

## 工程说明是否真的加载

先核实客户端版本、启动目录和有效设置。YSS 的工程约定写在 `AGENTS.md`，配套的 `CLAUDE.md` 只保留相对导入 `@AGENTS.md`。项目已有自定义入口时先比较内容，按授权合并，不靠重复写入同一套规则解决发现问题。

- [Codex 的工程指令](https://learn.chatgpt.com/docs/agent-configuration/agents-md)按启动目录决定读取链。分别核对用户层、工程根到当前目录各层的 `AGENTS.override.md`、`AGENTS.md`、已配置的候选名和累计字节预算。同层只选一个有效文件，覆盖文件可能遮住同目录的默认入口。仓库下级规则不会因文件存在就全部常驻。
- [Claude Code 的工程说明](https://code.claude.com/docs/en/memory#agentsmd)支持 `@AGENTS.md` 相对导入。支持直接读取的版本（自 2.1.277 起）默认在没有适用的项目级 Claude 入口时才回退。遇到 `CLAUDE.local.md`、上级入口或项目指令设置时，用 `/memory` 核对生效来源与导入结果，避免双重加载。个人设置与工程文件分开判断。
- [WorkBuddy Code 的项目配置](https://cloud.tencent.com/document/product/1831/137442)优先使用根 `CODEBUDDY.md`，缺失时才回退到根 `AGENTS.md`。先核对客户端模式和已有文件，不能假设所有 WorkBuddy 会话行为一致。
- DSH 按实际启用的指令插件核对来源。能看见 `CLAUDE.md` 不证明其解释了 Claude 的导入语法，仍须核对是否加载了完整 `AGENTS.md`。

技能入口、工程说明与实际动作是三件事。只缺菜单或未自动选中时，先定位宿主和目标路径，不重装整个项目。

## 各宿主采用方式

| 宿主 | 工程内内容与 Home 使用方式 | 边界 |
| --- | --- | --- |
| Codex | 工程 `.agents/skills`；Home 跨仓显式读取目标完整路径 | `--add-dir` 是可写目录范围，不是任意技能根注册开关；切 shell cwd 不证明刷新 |
| Claude Code | 工程 `.claude/skills`；`--add-dir` 可加入实际工程的技能目录 | 同名可能需要目录限定命令，以实际注册入口为准；附加目录不代表工程规则也已加载；避免读取主 checkout 的旧副本 |
| Antigravity | 工程 `.agents/skills`（含工作区至仓库根祖先目录）；全局 `~/.gemini/config/skills/`；插件在 `.agents/plugins/` 或 `~/.gemini/config/plugins/` | 常驻规则为 `AGENTS.md`/`GEMINI.md` 与 `.agents/rules/*.md`（忽略 `.mdc`）；`invoke_subagent` 仅接受 `inherit`/`flash_lite`/`flash`/`pro` 四档，禁传厂商模型 slug；`research` 为无网络只读沙箱，需联网或 MCP 只读调查用 `self` 并禁改文件；注意与内置命令（如 `/swarm`）同名冲突 |
| Pi | 复用 `.agents/skills`；跨仓可使用已确认的 `--skill` 或 settings 路径 | 默认发现受项目根、信任和同名优先级影响；明确子集可用 `--no-skills --skill <路径>`，不需新增 `.pi` 副本 |
| DeepSeek Harness | 复用 `.agents/skills`（rank 200，次于 `.dsh/skills` rank 100）；跨仓按真实 preset 配置 `customSkillDirs`（rank 300）或显式读取 | `@deepseek-ai/dsh-skill` 与 `dsh-skill-filesystem` 必须启用；`AGENTS.md`/`CLAUDE.md` 由 `agent-instructions` 默认加载；跨仓技能不会自动加载外部工程 `AGENTS.md`；`disable-model-invocation`/`user-invocable` 非布尔值会丢弃整条技能 |
| WorkBuddy | 保留已采用的 `.workbuddy` 载荷；在实际客户端核实目录发现，外部工程使用完整路径 | 官方代码开发配置说明兼容 `.codebuddy/skills`；未确认当前模式和版本前不删除旧目录或批量增加重复入口，也不套用 CodeBuddy CLI 参数 |

同名技能按任务用途和真实来源选择，例如 Spec 的业务拆票与 Backend 的实现切片并非同一方法。Pi/DSH 复用 canonical 内容，不增加另一套手工内容源。宿主不能直接加载外部目录时，先验证显式读取；不可访问时报告缺少挂载/权限，不换成另一个 checkout。

## 核对 Codex 原生发现

[Codex CLI 的技能说明](https://learn.chatgpt.com/docs/build-skills#skill-descriptions-in-codex-cli)指出，从 0.176.0 起，模型的初始列表默认只给出名称和位置。设置和宿主可能改变这一行为。菜单能显示描述、清单能查到技能，均不能说明正文已经进入本次任务。任务名有歧义时查工程入口的选择提示，再读命中的正文。显式限定以目标技能的有效策略为准。

以实际客户端使用的 Codex 二进制运行 `codex app-server --listen stdio://`。桌面客户端的随包二进制可能与 shell 中的版本不同。发送 `initialize` 并等它成功，再发送 `initialized` 和 `skills/list`。将示例中的 `cwds` 换成要核验的工程或 worktree 的绝对路径。

```jsonl
{"id":1,"method":"initialize","params":{"clientInfo":{"name":"yss-skill-check","version":"1.0.0"}}}
{"method":"initialized"}
{"id":2,"method":"skills/list","params":{"cwds":["/path/to/spec","/path/to/backend"],"forceReload":true}}
```

逐个核对 `result.data` 中的 `cwd` 和 `errors`，按技能名检查 `path`、`scope`（例如 `repo` 或 `user`）及 `enabled`。同名入口可以同时启用。用本次调用的可核查注入或读取记录确认实际采用的 `SKILL.md` 及必要资源，来源缺少证据时标记为未知。文件存在与 `yss skills list` 分别反映文件和 YSS 受管状态。

## 核对 DeepSeek Harness 原生发现

DSH 通过 `@deepseek-ai/dsh-skill-filesystem` 按固定 rank 扫描本地技能根，无需为 DSH 额外复制 `.dsh/skills` 副本：

1. `<projectRoot>/.dsh/skills`（rank 100）→ `<projectRoot>/.agents/skills`（rank 200）→ `Config.customSkillDirs`（rank 300）→ `<dshHome>/skills`（rank 400）→ `<agentsHome>/skills`（rank 500）。`<projectRoot>` 取最近含 `.git` 的祖先目录（无 `.git` 时取当前 `cwd`）。
2. 本地根默认开启 Chokidar 监听，新增、改名或修改 `SKILL.md` frontmatter 会在下一轮自动刷新目录；修改 `references/` 等子资源不触发目录刷新，但每次加载都会重读磁盘正文。
3. **排障与核验要点**：
   - 核对技能文件是否位于扫描根顶层（`<name>/SKILL.md` 或 `<name>.md`；深层嵌套的 `**/SKILL.md` 不会被发现）。
   - 核对 frontmatter 中 `name`、`description` 必填且无语法错误；`disable-model-invocation` 与 `user-invocable` 只接受合法 YAML 布尔值（或 `true`/`false`/`yes`/`no`/`on`/`off`/`1`/`0`），非法值会跳过整条技能且仅记录告警，模型目录无法区分「不存在」与「解析失败」。
   - 在真实 DSH 会话中检查技能目录/斜杠入口及实际读取的文件路径，结合 `yss skills list` 分别确认磁盘受管状态与宿主原生发现。Home 跨仓场景未在 preset 配置 `customSkillDirs` 时，改用显式读取目标工程的 `SKILL.md` 绝对路径并另读目标工程的 `AGENTS.md`。

## 核对 Antigravity 宿主边界

Antigravity（App / IDE / `agy` CLI）直接复用 `.agents/skills`，无需另建专用技能副本：

1. **路径与规则发现**：技能按工作区根至仓库根的 `.agents/skills/` 以及全局 `~/.gemini/config/skills/` 发现；常驻规则使用 `AGENTS.md`/`GEMINI.md` 或带 YAML frontmatter 的 `.agents/rules/*.md`，忽略 `.mdc` 文件。
2. **子 Agent 与隔离能力**：`invoke_subagent` 的 `Model` 参数仅接受 `inherit`、`flash_lite`、`flash`、`pro` 四档，严禁传入具体厂商模型名；只读隔离使用 `TypeName: "research"`（无网络），需要联网或 MCP 的只读任务改用 `TypeName: "self"`、在提示中禁止改文件并在收尾核对 `git status`；隔离工作区使用 `Workspace: "share"` 或 `"branch"`。
3. **会话轨迹与同名命令**：本地会话轨迹位于 `<appDataDir>/brain/<conversation-id>/.system_generated/logs/transcript.jsonl`（与 `transcript_full.jsonl`）；遇内置命令（如 `/swarm`）与独立技能同名冲突时，按需显式读取目标 `SKILL.md` 绝对路径。

## 受管入口与升级

Bundle 提供 Backend/Frontend 的 Claude 资源时，从当前 Profile 的有效 `.agents` 内容派生。检查 Backend 的实际安装文件，源模板的根 Claude 链接只代表共享内容。实际分发能力以 CLI 构建来源、安装文件和收据为准。

新增受管入口与已有未知文件重名时，保留文件并处理冲突，即使字节相同也不自动接管。首次创建入口若与本次将保留的本地 `.agents` 定制不一致，应先统一采用版本，不能通过删除收据或强制覆盖来取得新入口。已有工程中的多个宿主副本不是持续同步关系，分别修改后仍需核实实际来源。

不为普通调用自动升级项目或用户技能。任务需要工具但宿主未提供时，区分可继续的工作与缺失验证；没有子 Agent 可以串行。修改技能后按该宿主已确认的刷新方式处理，无法确认时新建会话核实正文和资源，不能把旧缓存结果当新版本。

## WorkBuddy 同名入口

切换项目、新开会话或重启后，WorkBuddy 列表仍可能包含其他工程的同名项。选择时核对实际注入的完整路径，来源不符时显式读取目标工程的技能路径。YSS 分发保留 `.workbuddy` 入口；使用 `.codebuddy` 时按当前模式和版本核实发现、正文与资源读取。

## 依据

- [Agent Skills 格式](https://agentskills.io/specification)：内容与资源约定，不规定所有宿主的扫描目录。
- [Codex Skills](https://learn.chatgpt.com/docs/build-skills)、[Claude Code Skills](https://code.claude.com/docs/en/skills)：各自的发现与外部目录行为。
- [Pi 1.5.2 CLI](https://github.com/earendil-works/pi/blob/b4afdddf44e059c67ccf5097e5317d913521b470/packages/coding-agent/docs/cli.md)、[加载实现](https://github.com/earendil-works/pi/blob/b4afdddf44e059c67ccf5097e5317d913521b470/packages/coding-agent/src/core/resource-loader.ts)：明确技能路径与会话资源加载。
- [DSH filesystem provider](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.3-alpha.4/packages/skill/skill-filesystem/README.md)：目录优先级、热监听与 frontmatter 校验规则（对照本地 `dsh-v0.2.3-alpha.4` 源码核实）。
- [WorkBuddy 项目配置](https://www.workbuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Project)：代码开发场景兼容配置。实际客户端行为需分别核实。
