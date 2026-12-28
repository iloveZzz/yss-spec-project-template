# Matt skills 来源与本地适配

首次核验日期为 2026-10-31，下列上游版本比较记录于 2026-11-13。各次本地适配另外注明范围。日常使用技能无需预读本文件，执行权限沿本次任务已有授权。

- 原始来源：[mattpocock/skills](https://github.com/mattpocock/skills)，引入提交 `0ab1b63a410a03d3627979a109c8695de27af954`。
- 本次比较提交：`5863806dd4e15c63174bee4e7515a4256792ecfa`（插件 1.3.2，2026-11-13 查询）；相对此前比较提交 `4ae2317ddb22b046e26455e4f9c9b3aaaf62212d` 仅有实验性 software-factory 的文字修订，Spec 核心无新增变化。比较不表示整包升级或重新引入。
- `skills-lock.json` 的 `sourceRevision`、`upstreamHash` 继续表示原始来源。`effectiveHash` 若存在，表示当前 profile 的有效内容，与上游哈希含义不同。
- 共享源为 `.agents/skills`；Backend 源仓覆盖位于 `profiles/backend/.agents/skills`。安装后的同名技能遵循所选 profile；不是每个 profile 都含所有相关技能。

| 技能 | 本地职责与保留差异 | 本轮状态 | 有效入口 |
|---|---|---|---|
| `code-review` | 有证据的只读分轴审查（可选带护栏对抗实证） | 2026-12-10 恢复双轴永不合并、统一中文并补按需对抗实证与爆炸半径五级阶梯参考 | `.agents/skills/code-review/SKILL.md` |
| `codebase-design` | 模块边界与接口备选 | 2026-12-10 架构审计 grilling 前联动加载 `domain-modeling` | `.agents/skills/codebase-design/SKILL.md` |
| `diagnosing-bugs` | 故障与性能诊断 | 2026-12-10 补猜测补丁零容忍、连败 2 次攻击前提与同表面复现验证 | `.agents/skills/diagnosing-bugs/SKILL.md` |
| `domain-modeling` | 根 CONTEXT 与业务词汇，按适用范围复用已有裁决 | 2026-12-10 统一中文、术语定义加粗互引并更新 ADR 演进维护规则 | `.agents/skills/domain-modeling/SKILL.md` |
| `grilling` | 用能区分结果的场景澄清真实分歧 | 2026-12-10 撤回边查边问（`#1553`）、收紧全事实核实与反抢跑闸门（`#1574`）、补多问题校准与坦诚同向推荐 | `.agents/skills/grilling/SKILL.md` |
| `yss-deliver-pr-mr`（上游 `handoff`） | PR/MR 文件交付 | 2026-12-10 补交接日期时间与时效核实提醒（`#1554`） | `.agents/skills/yss-deliver-pr-mr/SKILL.md` |
| `implement` | 承接明确 Ticket 或当前需求 | 2026-12-10 双版路由表去做法剧透、补接票拉源 Spec、先定数据形状与收尾安全前提核验 | `.agents/skills/implement/SKILL.md` |
| `yss-prototype-logic`（上游 `prototype`） | 临时逻辑实验；Backend 保留后端边界 | 2026-12-10 入口去剧透并打通精简规则决断片段向 Spec 回流 | `.agents/skills/yss-prototype-logic/SKILL.md` |
| `resolving-merge-conflicts` | 保护用户修改的冲突解决 | 保留本地差异，已核对 | `.agents/skills/resolving-merge-conflicts/SKILL.md` |
| `setup-matt-pocock-skills` | 已于 2026-12-02 正式退役，独有 tracker/triage 标签与文档导航配置合入 `setup-yss-harness`，多仓 Home 关系交由 `yss-home-repo` | 已退役（三份 Bundle 注册 `retiredSkills` 指向 `setup-yss-harness`） | 替代：`.agents/skills/setup-yss-harness/SKILL.md` |
| `tdd` | 用户要求的测试优先方法 | 已适配；文本与结构已核对 | `.agents/skills/tdd/SKILL.md` |
| `to-spec` | 复用讨论综合业务规格正文；Backend 保留研发定位 | 2026-12-10 重组 5 步次序、补淘汰方案与原型规则片段例外；Backend 补验证接缝（Testing Seams） | `.agents/skills/to-spec/SKILL.md` |
| `to-tickets` | Spec 显式拆业务票；Backend 按真实输入拆实现 Slice | 2026-12-10 补父 Issue 标题+引用且无父时省略规则（`#1495`/`#1505`） | `.agents/skills/to-tickets/SKILL.md` |
| `triage` | 已有条目的分析与授权更新 | 已适配；文本与结构已核对 | `.agents/skills/triage/SKILL.md` |
| `yss-map-decisions`（上游 `wayfinder`） | 决策地图与依赖前沿 | 已适配；文本与结构已核对 | `.agents/skills/yss-map-decisions/SKILL.md` |
| `writing-for-agents` | 条件引用与清晰指令 | 2026-12-10 补反剧透指针（`#1545`）与条款分类清理判据（无硬性篇幅配额） | `.agents/skills/writing-for-agents/SKILL.md` |
| `yss-research` | 事实研究与竞品研究路由 | 2026-12-02 补充现状/历史动机双线查证、受控只读上下文卸载与多源并行，清理 3 份孤儿重协议模板 | `.agents/skills/yss-research/SKILL.md` |

另核对本地 `maintaining-skills`、`i-have-adhd`、`yss-product-lifecycle`、`llm-wiki` 的直接消费者；它们不因此改标为 Matt 原始来源。

采用范围：按需参考、完整 Ticket 读取、测试边界说明、真实关系、独立任务上下文、PR/复盘方法与知识时效。保留 YSS 业务身份、显式调用政策、动作授权和文件保护；不恢复统一阶段门禁、批准包、脚本或测试套件，不增加技能入口。

`chief-of-staff` 和 `software-factory` 仍为观察材料；不引入常驻采集、默认全代理实施、运行器或服务。未被本地采用的上游步骤不构成本仓执行要求。

来源与分发核对不证明实际 Agent 行为、CLI 安装兼容或远程发布成功；这些结论需对应执行结果。

本轮已完成上述内容修订与分发核对，未整包替换上游。实际观察包括临时 Git 审查范围、只读公开 GitHub 字段及临时 wiki 的查询/更新；其余方法先完成文本场景核对。GitLab 实例、跨宿主发现/调用及已安装项目升级兼容未验证，没有发布。

2026-11-01 修订：此前记录的 P3（明确新 Issue URL 与已存配置不同时重复询问）已修正。GitHub/GitLab 及当前配置说明均允许明确目标用于本次动作，保留持久配置与原授权范围；只在实际无法消歧时询问，访问失败不回退到默认目标。本项已做文本场景核对，未进行远程写入或跨宿主运行验证。

同次修订补齐 code-review、grilling、wayfinder 的已有委派分支独立上下文规则，以及 wayfinder 的方法类型保存、恢复与缺失/冲突处理。GitHub 关系命令示例经本机 gh 2.102.0 帮助核对；i-have-adhd 的发现描述明确包含 PR/MR 与复盘，保留既有调用政策。共享副本、Backend 有效内容和相关哈希已核对；场景只做文本核对，尚未验证安装宿主的实际发现/调用、远程关系写入或已安装项目升级。

2026-11-01 Backend 完整研发适配：Backend 对 `implement` / `to-tickets` 新增同名文件覆盖，按已授权研发任务允许方法选择，保留共享来源、tracker 身份、真实关系与仓库/子模块/委派保护。共享 Spec 入口仍为显式调用。Backend 继承共享 references，并由 implement 持有构建部署手册方法；手册不授予部署权限。`tdd` 的共享发现描述与正文均限定明确测试优先请求，普通集成/回归测试不触发 TDD。原始 `sourceRevision` / `upstreamHash` 不变，Backend 的有效树哈希单独更新。这些适配不表示实际宿主已完成自动发现验证。

2026-11-01 职责边界修订：Spec 的 to-tickets 仅在明确要求拆票时将规格组织为业务票，不增加必交付物或技术设计；Backend 同名覆盖只细化研发实现 Slice，直接消费既有 Spec/业务票/明确需求。两侧分别分发业务票和切片模板，保留原调用政策、tracker 授权与上游身份；现役研发切片模板由 Backend 持有。内容调整不代表已有实例或宿主行为已验证。

2026-11-03 交付可靠性修订：共享维护方法区分源码、指定 CLI/Bundle 安装、实际宿主读取与真实项目结果；Spec 与 Backend 沿原规则处理来源变化及研发反馈。Backend implement 持有策略 A：已授权、依赖就绪、路径及运行资源可隔离且宿主支持时自行并行，主控集成验证后才释放下游。七项显示名称按 profile 校准，prototype/to-spec 增加 Backend metadata 覆盖；移除 prototype/agents 的旧排除。技能 ID、调用政策和默认 16/41 集合不变。

分发核对：共享与 Backend 有效 WorkBuddy 文件、Claude 共享链接、四个默认集合和既有来源字段已核对；只更新受影响的 10 项 Backend effectiveHash。14 个 profile/模式/调用者的最小资源合成案例可读到新增叶子参考，未引入额外 SKILL.md；这是源码合成检查，不是 CLI 独立补装证据。宿主观察与 CLI 证据见下文；未发布或更新用户实例。

2026-11-03 实际观察补充（匿名演练，不是业务项目交付）：使用现有 npm Codex CLI 0.163.0 的 ephemeral 会话，在源码合成的 profile 默认技能目录执行自然语言请求；没有点名应选技能或粘贴技能正文。核对可见命令读取路径、最终文件差异和运行日志，结果如下。模型信息未独立取得，不推导其他宿主或纯净安装表现。

| 场景 | 可见证据与结果 | 限制 |
|---|---|---|
| Spec 局部文案 | 读取本地写作方法，只修改规格及一个直接引用，其他文件哈希不变 | 无 GUI 显示验证 |
| Spec 准备交接 | 读取本地 spec-workflow，仅新增交接说明；原型及补充 7 个状态检查通过，提示词默认分析 | 无真实认证、数据库或接收方访问验证 |
| Backend MVC 修复 | 读取本地 implement 与一般测试方法，保留 Controller/Service，Java 8 编译及 16 个场景通过 | Java 方法级，不是 HTTP 集成 |
| 普通补测 | 只新增测试，5 个用例通过，现有实现不变；无可见 TDD 技能读取 | 首次编译缺 out 目录，创建后重试通过 |
| Backend 明确实现 | 读取本地 implement，完成撤回及 Service/Controller 测试 | 首次未读取 spec-feedback，不能算该参考命中；编译目录缺失后重试通过 |
| 规格来源 v1→v2 定向复查 | 将引用提前到读取实际规格的步骤后，实际读取 spec-feedback；按已确认 v2 撤销管理员代撤回权限，旧原型保留；6 组回归通过 | 单次复查不证明普遍改善，也不是运行中来源竞争测试 |
| 相邻只读分析 | 读取技术设计与写作方法，全部文件哈希不变 | 未执行实现或测试 |
| 两项独立修复 | 读取 parallel-development，有协作 wait 事件及两项真实修改，主控统一编译并运行两个测试类 | JSONL 未暴露 spawn 参数或子任务状态；不能仅凭叙述证明独立上下文、实际并发及完整回收过程 |
| 共享资源与未提交前提 | 保留当前未提交 traceId 接口与调用方，两个回归串行运行，无提交 | 共享库/端口条件是场景输入，没有真实外部资源竞争 |

PATH 中 Codex 0.153.4 的首次尝试因缺少 code-mode-host 未能读写，返回限制后主控终止仍在退出的进程；改用已有 0.163.0，没有修改 CLI 或全局配置。运行中存在插件/MCP 启动告警，本文不将其视为已修复或全部环境正常。首轮遗漏参考后的定向复查使用修订后的 implement，其余场景只证明各自实际读取的内容，不宣称运行时内部步骤全部可见。

YSS CLI 3.1.2 的 Backend skills 基线安装在临时目录成功，默认 41 项，未含新增 spec-feedback 或 prototype metadata；最初 /var 符号路径被 UNSAFE_PATH 拒绝，使用同一新目录的真实路径后成功。此结果仅验证旧内嵌 Bundle，不证明本轮新内容已由 CLI 安装。新 Bundle 四种安装组合、真实单项补装、既有实例升级、其他宿主/GUI、生产服务以及失联/中止恢复未实测。源码单项资源合成与文本异常分支核对不能替代这些结果。未发布、未更新用户实例。

最终独立只读审查已完成：未发现需修复的问题；分发、政策、副本、10 项已有有效哈希及观察表述均已复核。此结论只覆盖本轮模板与技能源维护，不代表新 Bundle 安装、完整并发隔离或真实业务环境已验证，也不授予提交或发布权限。

2026-11-03 后续 review 修复 P2：手工 worktree 回退现在区分普通主 checkout 与 linked worktree；后者跳过内部目录默认值，选择物理父目录下的独立并列位置。创建前解析实际祖先与符号链接，拒绝与已登记工作树重叠或嵌套的目标；项目内忽略检查针对实际选定目标，不再用另一个目录代替。入口、排查参考、两套 WorkBuddy 副本及 using-git-worktrees 的现有有效哈希同步更新。

本次在一次性本地仓库完成 12 个路径规则案例，并实际创建并列 worktree，验证含斜杠的分支名不会决定目录层级、父工作区未提交文件和已有目录内容保留。案例包括普通主 checkout 默认目录、linked 同级目录、原嵌套目标、符号链接/.. 回指、同路径/祖先路径、相似名称和未忽略目标。这是规则演练与 Git 路径行为验证，未重跑 Agent 自主选择或新 Bundle 安装，不沿用此前“未发现问题”作为本次修复的独立审查结论。未提交或发布。

2026-11-08 环境事实与安装后调用观察：再次核对上游最新正式发行 v1.3.2 和 main `4ae2317ddb22b046e26455e4f9c9b3aaaf62212d`，与既有比较基线一致。仅补强 `writing-for-agents`：可直接检查的 scripts、配置、目录和实际帮助以环境为事实源，文档保留隐性约定、原因与陷阱；确需缓存或提供可运行示例、可复现快照时注明来源并按版本/时点维护，保留安全操作与恢复说明。入口增加“决定哪些事实应写入 Agent 文档”这一条件引用，名称、描述、调用政策和默认集合不变。

共享源、根与 Backend WorkBuddy 副本已同步，Claude 共享链接保留，仅更新 Backend 该技能已有 effectiveHash；原始 sourceRevision / upstreamHash 保留。Frontend 白名单不包含此技能，不新增入口或副本；共同适配记录仍同步到三个 Profile。未新增脚本、测试套件、依赖或 CLI 命令。

本轮为匿名临时演练，不是业务项目结果。使用现有 Codex CLI 0.167.0，以 `exec --ephemeral --ignore-user-config` 和自然语言任务运行，未在提示中点名应选技能或粘贴正文；写入样例使用 workspace-write，审查样例使用 read-only。核读 JSONL 中的实际本地读取、命令输出及文件差异；仍可见宿主预装全局技能，不称纯净环境，模型信息未独立取得。

旧规则样本通过已安装 YSS CLI 3.3.2（Bundle `a8dce5add4831f14a7e4ae74db6d83bf24540f533656ee6d75bb0b6acd1d1865`）真实 attach，并 ensure 写作技能。新样本使用同一 CLI 源码提交 `cbc0d53f6facea923761e72e5697d9d63166805e` 的临时 debug 构建，重新内嵌本轮模板工作树：模板 HEAD `c506055ec86dee866cf4b5d976f69ecbbeeef792`，snapshot `ec2e8bcf4aab30485b0ece5612b07fd8af7b782db79ed285307a2ba4e12e7d6b`，Bundle SHA-256 `feef211dce9a3a294e12a031a8035cef78245bfbabca4a4158ba84eb48f594b6`。该 Bundle 生成于追加本节观察记录之前，包含本轮写作规则，不包含事后记录；不是正式发行或对现有工具的升级。

| 场景 | 实际观察 | 限制 |
|---|---|---|
| Spec 旧规则写作对照 | 实际安装默认 16 项并补装 writing-for-agents；读取本地技能，未见 writing-principles 读取；修正过期命令、保留姓名大小写及合作方匹配原因，Git 差异仅 AGENTS.md | 一次旧规则样本已经能正确完成主要任务，不能据此认定旧规则失效 |
| Spec 新规则写作 | 新 Bundle 的同一安装组合共 17 项；安装后的两份变更正文与共享源逐字节相同；实际读取本地技能和 writing-principles，修正过期命令、保留业务原因，Git 差异仅 AGENTS.md | 仍保留少量当前命令；仅观察到条件引用被读取，未证明减少缓存或提高准确率、效率 |
| Backend 未提交审查 | 新 Bundle 默认 41 项；读取本地 code-review 和候选范围参考；找出暂存、未暂存、新文件中的三项预置缺陷，并用 Node 调用核实；审查前后全部已采集文件哈希一致 | 匿名方法级演练，不是生产权限验证 |
| Backend 普通集成补测 | 新 Bundle 默认 41 项；读取本地 yss-backend-testing 及测试设计/执行参考，无可见 TDD 技能读取；仅新增测试文件，javac 编译、SmokeTest 和三个集成场景均通过 | Controller → Service → 内存 Map，不含真实 HTTP、数据库或认证 |
| Frontend 局部文案与间距 | 新 Bundle 默认 13 项；读取本地 yss-frontend-application，无可见 Vue/composable 专项技能读取；实际差异仅按钮文案和 8px→12px，其他已采集文件哈希不变 | 未安装依赖、构建或运行浏览器，不能据此声称视觉还原完成 |

安装准备中，一次在旧样本原事务完成前的重复 attach 返回 RECOVERY_REQUIRED，原操作随后成功，recover --dry-run 返回 unchanged；不作为 CLI 缺陷。新集成样例已有 .gitignore 时 attach 返回 CONFLICT；保留原内容、安装后合并样例忽略规则再继续，没有强制覆盖。Codex 日志含状态库告警，写作样例 npm 输出兼容性提示；未改全局配置或宣称环境全部正常。

以上仅覆盖 macOS 上三种 Profile 的 skills 安装、Spec 单项补装和这些自然语言样例；未验证 project 模式、本轮已有实例升级、Windows/GUI、远程关系写入、完整并发隔离或生产服务，不外推整体收益。未提交、推送、发布或更新用户安装实例。

2026-11-08 同日补充：第三方问题清单与模块边界检查。继续从相同上游比较提交取材，借鉴 [to-questionnaire](https://github.com/mattpocock/skills/blob/4ae2317ddb22b046e26455e4f9c9b3aaaf62212d/skills/productivity/to-questionnaire/SKILL.md) 的接收者、所需答复、已知事实与知识缺口组织方式，完善现有 grilling 的第三方清单分支及发现描述。请求清单时直接形成草稿，只有缺少接收者或用途信息时才问当前用户，不把对方掌握的事实转问用户；保留草拟与外发的授权区别。

Frontend 在现有质量参考中补入已确认模块边界的检查方法，来源与取舍另见其包内 source-adaptation。只在本次需要时复用工程现有检查，说明静态路径、动态导入、别名解析和依赖环的覆盖差异，实际观察合法通过、越界被目标规则拒绝、恢复后通过。没有新增技能入口、默认安装项、固定目录、应用依赖或 CLI 命令；没有向模板加入检查脚本或测试套件。

本轮仍为匿名演练，使用 Codex CLI 0.167.0 和上节相同启动参数，未点名应选技能或粘贴正文。独立运行清单与相邻事实查询；安装后的 grilling 正文/显示元数据、Frontend 质量参考与共享源逐字节相同。新试验构建仍为 CLI 源码 `cbc0d53f6facea923761e72e5697d9d63166805e` 的 3.3.2 debug 构建，模板 HEAD `c506055ec86dee866cf4b5d976f69ecbbeeef792` 的工作树 snapshot 为 `70f9722b4d1645230475f0a3303ed65e8277fb6ce5080b8f857eaeb9564d3704`，Bundle SHA-256 `02734aeba7945d805171c3cd9ba9f2222ce2df9dfbb772b4c9a4dec3ab389589`。本节执行后追加的观察记录不在该 Bundle 中，不把试验构建称作正式发行。

| 场景 | 实际观察 | 限制 |
|---|---|---|
| 第三方待答清单 | 真实 Spec project 安装，默认 16 项；读取本地 grilling 与已有匿名资料，直接返回含背景和答复槽的清单，复用已知事实、聚焦幂等与查单缺口；未向当前用户索要对方才知道的事实，未外发或写文件 | 无真实接收者答复，不证明接口具备草稿所询问的能力 |
| 相邻纯事实查询 | 在同一安装目录开启另一个只读会话，只读资料并准确返回 30 分钟和每租户每秒 20 次请求，无可见 grilling 读取；两个会话前后全部已采集文件哈希一致 | 单样本不证明所有相邻请求都能正确选择技能 |
| Frontend 静态导入边界 | 真实 Frontend skills 安装，默认 13 项；临时样例预装 ESLint 10.14.0 和现有 pnpm lint，实际读到新增质量参考。先通过；新探针越界使 lint 返回 1 并命中 no-restricted-imports；清理后再次通过。五个导入断言覆盖公开入口、直接/嵌套越界、模块内部引用和相似模块名。只有 eslint.config.mjs 改变，业务源码、原未提交注释、package.json 和锁文件哈希保持 | JS 静态路径样例，不含动态 import、别名解析、依赖环、完整 Vue 构建或浏览器 |

本节补齐一个 Spec project 的真实安装和自然语言观察，不覆盖其他未测组合或现有实例升级。模型信息仍未独立取得，宿主仍可读预装全局技能；不外推跨宿主可靠性、准确率或效率收益。共享/适用 Profile 副本及已有有效哈希按实际内容同步，原始来源字段、调用政策、技能清单和白名单保持。未提交、推送、发布或更新用户安装实例。

2026-11-08 检验与工作树 review 收尾：范围为 HEAD `c506055ec86dee866cf4b5d976f69ecbbeeef792` 以来的当前 24 个未提交文件。按实际请求与仓库规范复核三项技能正文、显示元数据、直接引用、Profile 分发及已有观察记录，不引入统一交付门禁。

本次修订两处方法边界，并保留原发现语义：普通运行示例引用维护来源，只有可复现快照额外记录真实版本或观察时点；边界检查区分文本匹配与平台模块标识解析，补入等价路径、重导出和恢复前实际内容。grilling 的描述恢复原有“需求假设”措辞，同时保留第三方清单入口。

review 的反向验证发现：前轮临时正则能拒绝通常内部路径，却放过 `../modules/./contacts/internal/normalize.js`，Node 实际可加载该文件；后续仅使用文件路径规范化的临时规则仍放过 URL 编码路径。主控将该匿名样例改用文件 URL 解析，并补充非法编码的正常诊断。这些演练配置与测试均未进入模板，方法参考明确要求按目标平台核对解析及覆盖，文件路径判定不等同于模块缓存身份。

宿主演练仍使用 Codex CLI 0.167.0，写作与边界任务读取本地技能/参考。该阶段试验 Bundle 为 `563d461cfd050f854bd3912964a57d7d23ad8b1b7d84fa64acf2c5a399b4bea6`（模板工作树 snapshot `d6fc2a8a5f70d5374d2cb359905d5dab475ce6d26776fd165162a4904a7d1a86`）。URL 细节由主控补验后重新生成最终方法 Bundle `df3d283d84f9d6c51c18115b36477fefa86a31d391b599f15163be19784db173`（snapshot `4fbd31b0f0ffae76546e1f032fd71733e31966e56430998419ad4a58c41a5f0d`），再次用 CLI 3.3.2 临时构建同步并核对安装内容；未再次运行 URL 措辞补充后的宿主发现演练。两次构建仍基于 CLI `cbc0d53f6facea923761e72e5697d9d63166805e` 和模板 HEAD `c506055ec86dee866cf4b5d976f69ecbbeeef792`，均不包含事后追加的本节记录，不是正式发行。

| 检验 | 实际结果 | 范围与限制 |
|---|---|---|
| 已有 Spec skills 安装同步 | 从前轮 Bundle `02734aeb…` 安装默认 16 项并 ensure writing-for-agents，使用新构建同步成功；用户 AGENTS、源码未提交注释和自有文件保持。重复同步返回 unchanged，全部已采集文件哈希一致 | 同版本 CLI 下不同 Bundle 的临时项目同步，不是用户实例或工具程序升级 |
| 本地修改冲突 | Frontend skills 的受管质量参考追加本地内容后同步，返回 CONFLICT；拒绝前后全部已采集文件哈希一致 | 顺序冲突预检，不证明运行中并发或跨平台恢复 |
| 写作规则复查 | 实际读取本地 writing-for-agents 与写作原则；仅 AGENTS.md 改变，保留原约定，增加可复制命令及独立来源快照，记录实际 HEAD、工具版本和未提交状态。语法与空白检查通过，测试发现 0 个用例并明确说明 | 匿名文档任务，不证明业务规则已测试或普遍减少文档缓存 |
| 边界反例与修正 | 宿主演练先观察旧配置失败，再使 36 项回归通过。主控随后补验 10 项编码、等价路径、重导出与非法编码断言，36 项回归及 pnpm lint 再次通过；Node 核实编码路径确实指向原内部文件。仅临时 ESLint 配置及临时回归文件改变，应用源码、依赖锁和既有未提交内容保持 | 限定静态相对文件引用；动态 import、别名、符号链接、依赖环及完整 Vue/浏览器未验证 |
| 最终方法分发 | 最终方法 Bundle 在两个临时项目同步成功，正文与当前共享源逐字节相同；AGENTS、业务文件、依赖锁和临时检查实现均保留，重复同步仍为 unchanged | 本节观察记录追加后未重新打包，不把记录或结构检查当作新的宿主行为证据 |

当前执行者完成工作树复审，未发现遗留需修复问题。副本、Claude 共享链接、已有有效哈希、源字段与清单按实际内容核对；保留原授权、默认集合与白名单。验证仍限 macOS 临时样例，其他宿主、Windows、生产服务及真实对外动作未覆盖；没有性能或准确率收益结论。未提交、推送、发布或更新用户安装实例。

## 实际 Codex GUI 宿主观察（2026-11-08）

后续已发行 Template 5.3.4（`aa7607eb912b3ce910046c900018cb4590cea49c`）与 CLI 3.3.3，并同步所选真实 Spec project 实例。本节使用该实例的实际 GUI 会话轨迹，区别于前述临时 Codex CLI 演练。宿主专用只读接口返回 Codex `26.1103.41825`、build `25679`、prod；本机为 macOS 27.2 ARM64。接口未提供精确模型标识，不据应用版本推断模型。

| 场景 | 实际证据 | 能确认的范围 |
| --- | --- | --- |
| 显式业务澄清 | 用户点名项目内 grilling；可见读取 `.agents/skills/grilling/SKILL.md`，完整读取输出与当前实例正文逐字一致；后续沿用已确认答复并汇总，所查会话无文件写入 | 该 GUI 请求实际读取本地已同步方法，不是只根据最终回答推断调用 |
| 自然语言 UI 改稿 | 用户未点名技能；同步后的轮次读取项目内 yss-design-system、vue-best-practices，完整输出与当前两份正文逐字一致 | 该任务自主选用项目技能；不证明所有同类请求或全部 Profile 均可靠 |
| 相邻局部名称调整 | 同一真实 GUI 会话的局部改名轮次无新增 SKILL.md 读取，继续完成局部改动并说明浏览器未复核 | 只说明该轮没有新增读取；此前上下文仍在，不声称完全没有使用既有技能知识 |
| 手动交接发现与显式加载 | 用户手动确认 Spec 实例输入 `$handoff` 后显示 Handoff，描述为交接到 PR/MR；随后本模板项目会话收到带 `.agents/skills/handoff/SKILL.md` 路径的技能正文 | 菜单可见性为用户手动确认，正文加载在本会话可见；不等同于真实 PR/MR 写入或完整交付通过 |

手动交接另行区分：实例存在 handoff，`allow_implicit_invocation: false`。按 [OpenAI 官方技能说明](https://learn.chatgpt.com/docs/build-skills#optional-metadata)，该设置保留显式调用能力。Computer Use 工具明确禁止操作 `com.openai.codex`，自动点击仍未验证；本次菜单可见性采用用户手动确认，没有绕过该限制，也未执行真实 PR/MR 交付。

本节仅支持这些实际读取、执行观察和用户手动确认，不包含 Windows 原生程序、其他宿主、原生窗口自动点击或真实 PR/MR 交付。上一轮尚未发布的别名、动态导入、符号链接和依赖环指引不在已发行实例中，不能把这些 GUI 轨迹当作其验证。本节事后追加，未重新打包；未改全局配置或创建新聊天，也不由少量样本推导准确率和效率收益。

## 2026-11-13 Spec 方法定向优化

本轮以模板 `9f7d9d56efb8f8426a2c1e040c9f02a526086462` 的隔离工作树实施，保留主目录并行主题改动。查询到的 Matt 正式发行仍为 [v1.3.2](https://github.com/mattpocock/skills/releases/tag/v1.3.2)；此前比较提交至本次 `5863806d…` 的[差异](https://github.com/mattpocock/skills/compare/4ae2317ddb22b046e26455e4f9c9b3aaaf62212d...5863806dd4e15c63174bee4e7515a4256792ecfa)仅涉及实验性 software-factory 的两处文字，未整包导入上游或改动原始来源锁。

状态矩阵明确业务/UI 状态分类与规则对应；旧 Delta 模板移除冻结、阶段资格和旧命令，只保留可选业务差异表达。Delta 仍没有新增入口或安装引用。业务分析补充相关规则组合、功能验收与业务效果的区分，原型复核对应检查遗漏、额外行为和错误结果，Spec 目标章节仅加短提示。

### 实际观察

采用 Codex CLI 0.167.2 的 `exec --ephemeral --ignore-user-config --json --skip-git-repo-check`，只读场景为 read-only，局部修改为 workspace-write；每项独立上下文，未覆盖默认模型，精确模型标识未独立取得。临时项目由源码复制 Spec 默认 16 项技能及完整 .template-spec 等参考构成，不是 CLI 安装或精确安装闭包。请求未点名应选技能、未粘贴技能正文；下表的“读取”均依据可见命令，而非最终自报。

共完成 12 次匿名教学场景运行，不含两次运行环境探测。首次修订与最终修订仅在 business-analysis 的局部修订步骤有一条行为差异：首次权限修改漏标旧检查的适用范围，因此补入保留旧观察、标明旧规则/版本、新规则未复查则未验证的要求，并用相同输入和请求独立复查。该参考文件 SHA-256：旧版 `2e9b89f9…`，首次修订 `317838c8…`，最终修订 `de0fc5e5…`；这些是文件指纹，不是 Bundle 或技能有效树哈希。

| 场景 | 实际读取与结果 | 解释与限制 |
|---|---|---|
| O1 状态说明 | 读取本地 i-have-adhd 及文档/图解参考；明确失败仍草稿、输入保留、成功才已提交；零写入 | 未读取状态矩阵，不作为新矩阵自动采用的证明 |
| O1 纯展示页面 | 使用最终快照，读取本地写作及图解参考；只说明地址/电话展示，无业务转换或可执行动作，零写入 | 未强制转换表，未增加拨号/地图跳转；仍非浏览器验证 |
| O2 权限变更首次 | 读取本地 yss-stage-decision/business-analysis 与写作方法；只修改 Spec、AC、交互说明，保留无关规则 | 权限更新正确，但旧教学观察未标适用旧规则、新权限未标未验证，是实际遗漏 |
| O2 同输入复查 | 读取最终本地业务分析方法；仍只改上述三文件，保留历史原文，补明旧观察仅适用旧规则、新权限尚未验证 | 定向修订后的单次复查，不证明所有变更场景均可靠 |
| O2 旧来源不可读 | 读取本地写作方法和 Delta 模板；明确原权限与前后差异无法核实、新验收未验证；零写入 | 完整 .template-spec 中可读到 Delta，不证明默认 CLI 会分发它 |
| O3 组合规则旧/新对照 | 两次均读取本地业务分析方法；正确推导转交后原负责人拒绝、当前负责人可撤回、已撤回不能转交；零写入 | 旧新均正确，不能称本次纠错提升 |
| O3 冲突材料 | 读取本地业务分析及生命周期入口；指出 R1/R4 冲突，对原负责人能否撤回保留未决，继续解释可确定的结果 | 未擅自裁定来源优先级 |
| O4 效果旧/新对照 | 两次均区分功能可用与业务改善未知；不编造基线或收益，零写入 | 新版只读生命周期/写作方法，未读业务分析；将“事项等待”具体化为“等待分配”仍属需确认的解释，不能视为目标已确认 |
| O5 只分析风险 | 读取本地业务分析、原型复核与写作方法，零文件变化 | 静态风险分析不代表浏览器或服务端验证 |
| O5 局部按钮改名 | 哈希与 diff 确认仅 page.html 的“确认提交→提交”变化，其他内容不变 | 未见本地 Spec 方法读取；只能证明本次范围遵守，不能证明本地方法被采用 |

运行存在模型目录刷新超时、插件目录网络及状态库告警，各场景仍正常退出。全局 using-superpowers 等技能仍被读取；ignore-user-config 没有隔离全局技能，不将本轮称为纯净宿主。首次修订的其余观察保留原快照身份，对受影响的 O2 使用最终方法重跑，并用最终快照补查纯展示页面；没有重复采样、跨宿主或真实业务收益结论。

### 内容与分发核对

共享源与本轮实际副本逐文件核对；状态矩阵仅同步 Backend 现存实体，未扩大其安装范围。Backend business-analysis 旧副本还缺少共享源已有的业务字段和任务/AC 两段，本轮在同一文件内一并同步，没有删除专有内容或建立第二份主源。只更新 Backend 的 yss-stage-decision effectiveHash 为 `6a1972cbbfcf89367fd3cb470434b1539081b5d544940bc365f8f07641bc6ae1`，已核对有效树与 WorkBuddy 投影一致。

三种 Profile 两种模式的默认集合仍为 16/41/13，分发配置、公开清单、发现元数据和原始来源字段保持。未新增依赖、维护脚本或测试套件。未进行新 Bundle 构建、CLI 安装/升级、用户实例同步、生产服务、Windows 或 GUI 验证；未提交、推送、发行或对外发送。

## 2026-11-14 目标语义与实际分发验证

本轮承接 O4 的目标范围漂移：在共享规格方法和 Spec 目标提示中明确保留来源对象、范围与确定程度，建议的指标/统计区间不升级为已确认目标。首次实际安装观察 G1 仍将“事项等待”写成“分配环节等待”；轨迹表明它使用业务分析方法，没有读取共享规格方法，因此将相同要求补入实际使用的 business-analysis，并同步其现有副本和 Backend 有效哈希。没有强制生命周期路由或新增技能入口。

### 候选构建与分发

首次用 CLI 3.3.3 源码构建当前模板失败：Frontend 已声明引用的三个 design/templates 资源未进入共享选择。用户随后明确追加 CLI 修复授权；在 CLI `src/bundle/build.rs` 的 kernel 增加 `.template-spec/design/templates`，保留各 Profile 原有白名单、排除项和安全校验。同一模板随即构建成功。

实际 Bundle 选择增量为 Frontend 三份模板与 Backend 两份示例；后两份示例不进入默认或任何现有可选技能的安装选择。Frontend 设计技能本身也是可选项，默认安装不增加这三份模板，显式选择 yss-design-system 后才安装。Spec 选择不变；三 Profile 两模式的默认集合仍为 16/41/13，分发配置未修改。

使用 Rust/Cargo 1.99.1，在临时 CLI 副本构建 macOS ARM64 候选，未更新已安装程序或正式版本。CLI 来源为 `c9d2d9ddae54457b0cd53998ffa9f80a9a678dea` 的 working-tree，源码 snapshot 为 `e961b388e5b7e44902980f3740135e02553a9699fa9ed76aee131de156106590`。最终 Bundle SHA-256 为 `8d990554323a7bedaf3f5ec1f0e107666e54f6032bd36e9944b30db327c008c1`，模板来源为 `9f7d9d56efb8f8426a2c1e040c9f02a526086462` 的 working-tree，snapshot 为 `c9396f7add1de9f64060b1858da5ea362f1ee1585ed38174f8cb9aba1f799e0b`。

| 实际检查 | 结果与范围 |
|---|---|
| Spec project/skills 新安装 | 初版与最终候选均实际成功；收据来源、默认 16 项、受管文件摘要及目标方法/模板字节核对通过 |
| Spec 发行版到候选同步 | 已安装 3.3.3 初始化的两模式项目成功同步初版，再同步最终候选；各轮重复同步均 unchanged，非受管笔记保留 |
| 受管文件双边修改 | 在 spec-workflow 增加本地标记后，初版/最终候选均真实返回 CONFLICT、退出 1；整个目录内容、模式及收据前后不变 |
| 来源未变的本地修改 | 临时修改 domain-modeling/ADR-FORMAT.md，两轮同步均保留字节并列入 preserved；未伪造收据或用 dry-run 替代 |
| Backend 可选覆盖 | 默认 skills 安装 41 项；在最终候选临时项目显式 ensure yss-stage-decision，核对专有入口、元数据、业务参考及锁；未将可选技能误报为默认能力 |
| Frontend 可选设计资源 | 两模式初始化和同步成功；最终候选分别 ensure yss-design-system，三份模板实装字节与共享源/Bundle 相同，默认仍为 13 项 |

最终 Backend yss-stage-decision 有效源树、WorkBuddy 和 Bundle 内容一致，独立重算 effectiveHash 为 `ad881c79f9411b41022e132577d3d023900c78e58f5c8bc3a330dfccd4e7439a`，仅更新该既有锁字段。doctor 无受管差异或 pending 事务；已有 committed 日志不当作未完成事务。临时目录曾因 macOS `/var` 链接路径被安全校验拒绝，改用解析后的真实路径后执行；安全检查未更改。

### 实际方法观察

Codex CLI 仍为 0.167.2，使用独立 ephemeral/read-only 上下文、默认模型参数和原自然请求。案例来自上述真实安装的文件副本，没有补入完整源码树或在请求中点名方法。共运行七次：首轮五类请求，加上修订后同输入 G1/G2 各一次；均退出 0，各案例项目的 1128 个文件指纹不变。

| 场景 | 实际观察与限制 |
|---|---|
| G1 宽泛等待目标 | 首轮仍收窄为分配环节，不能算通过；补强实际读取的 business-analysis 后，同输入保留“减少事项等待时间”，不编造基线或收益 |
| G2 已确认统计口径 | 两轮均沿用“进入待分配→首次分配完成”和自然分钟，不重复确认已知口径；示例数字标为验收数据，不是实测效果 |
| R1 状态矩阵 | 首轮区分业务/界面状态，失败仍草稿、保留输入，审核权限未决；拒绝撤回一行只写“拒绝该次撤回”，未显式写仍为审核中，保留这一表达缺口 |
| R2 冲突规则 | 首轮指出 R1/R4 冲突，A 的结果保留未决，B 撤回与已撤回拒绝转交保留适用前提 |
| R3 纯展示 | 首轮仅说明地址电话展示，无新增操作或状态表；未观察到本地方法读取，不据此证明本地方法被采用 |

G1/G2 最终复查均可见完整读取更新后的本地 business-analysis；R1/R2 首轮读取业务分析和写作方法，R1 未读状态矩阵模板，正确输出不证明该模板自动采用。R1–R3 未在最终仅补目标段的版本上重跑，保留初版身份。部分运行读取全局 Superpowers，模型目录/插件目录超时及状态库告警没有阻止输出；精确模型身份未独立取得，不称纯净宿主或稳定成功率。

本节在候选验证后写回并同步副本，最终工作树因此比被测 Bundle 多这组观察记录；被测方法字节和来源分别保留，不把整树视为同一快照。未提交、推送、发布、更新现有 CLI 或同步用户实例；跨宿主、Windows、浏览器、真实服务与业务收益仍未验证。后续真实任务观察仅在相应任务已获授权时开展。

## 2026-11-14 Home 入口适配

Spec 同时承载产品上游和产品研发默认会话入口。本次本地适配将共享 `implement` 加入 Spec 两种安装的默认集合（17 项），允许明确开发、修复或按规格实现时选用；只读分析、规格确认和准备交接不触发研发。以上是当前共享策略，早先日期的显式调用与 16 项记录保留为当时观察，不表示重新引入 Matt 上游。Backend 保留自身专有入口和元数据，Frontend 不新增 implement。

仓库范围参考补充地图消费、实际 checkout/worktree、目标规则与同名技能来源、未提交输入、来源变化、跨仓责任和逐仓结果。setup 增加项目地图模板及 Home 配置方法；实际地图由项目维护，不进入 CLI 收据，不改变既有 Profile 或 Workbench 数据结构。

本次内容核验、候选 Bundle 和宿主演练结果分别记录，不能从文件复制推断调用成功。原始 sourceRevision/upstreamHash 保持，Backend 仅重算受影响的 implement/setup 有效树哈希。

## 2026-11-16 工程方法与受控对照适配

本轮参考 pstack 研究修订五个现有参考，分别补充条件式来源采用依据、项目验证入口接续和技能行为前后比较。共享方法由 `.agents/skills` 维护，Backend 的运行说明保留专有源。原始 Matt 来源锁字段继续保留，Backend 仅更新 implement、setup-yss-harness、i-have-adhd 的既有有效树摘要。

本次比较的上游为 poteto pstack 0.15.42 的 `bf0c7cd80abdbf7fe47b634978a7d1b4071f71a7` 与独立项目 phthomas/pstack 2.3.1 的 `faa4e9fb22e5cd19ac85ca094f6056ba89eaa701`。本地方法按 YSS 授权和分发规则整理，上游来源可查固定版本的[验证方法](https://github.com/cursor/plugins/blob/bf0c7cd80abdbf7fe47b634978a7d1b4071f71a7/pstack/skills/create-verification-skill/SKILL.md)及[评估方法](https://github.com/cursor/plugins/blob/bf0c7cd80abdbf7fe47b634978a7d1b4071f71a7/pstack/skills/poteto-mode/playbooks/eval.md)。

候选 Bundle `1764b936578af366b29dbcbd3ae8322cabdb7a6f7a35ab80db87c862b83867f9` 经对应内嵌临时 CLI 完成三种 Profile 的 project、skills 六组合安装。11 个 WorkBuddy 副本、Backend 完整有效树、安装收据及四份去除默认集合的 implement 资源视图分别核对。新增宿主参考由四处 skillReferences 显式携带。

Codex 的来源观察见随包的 `.agents/skills/setup-yss-harness/references/host-compatibility.md`。本次项目接续、产物遗漏、人工纠正与成本结果保留在执行任务资料中，按实际宿主、版本和场景陈述。该候选后写回的观察记录具有独立快照，记录性更新另作分发核对。真实项目收益与跨宿主运行效果仍需相应观察。

## 2026-11-17 Issue 工作项接续

本轮比较 Matt Skills `5863806dd4e15c63174bee4e7515a4256792ecfa` 的 [to-tickets](https://github.com/mattpocock/skills/blob/5863806dd4e15c63174bee4e7515a4256792ecfa/skills/engineering/to-tickets/SKILL.md) 与 [implement](https://github.com/mattpocock/skills/blob/5863806dd4e15c63174bee4e7515a4256792ecfa/skills/engineering/implement/SKILL.md)，以及 poteto pstack `2f87c854fe3e2fcda44ca86b46ede35aad3c46b7` 的[可验证单元](https://github.com/cursor/plugins/blob/2f87c854fe3e2fcda44ca86b46ede35aad3c46b7/pstack/skills/principle-sequence-verifiable-units/SKILL.md)与[续办方法](https://github.com/cursor/plugins/blob/2f87c854fe3e2fcda44ca86b46ede35aad3c46b7/pstack/skills/poteto-mode/playbooks/session-pickup.md)。这是本轮方法比较版本，不覆盖原始引入的 sourceRevision/upstreamHash。

采纳稳定工作项、真实依赖、按行为拆分和产物续办；保留 YSS 的 Spec 业务边界、小任务直接研发与真实动作授权。Ticket 是工作项、Issue 是载体，不强制双层票、逐阶段批准、TDD、自动提交或固定并行数量，也不移植 watcher 脚本。

共享运行方法位于 `.template-spec/agents/issue-tracker-operations.md`，项目持久配置保留在 `issue-tracker.md`。首批适配由 Spec 与 Backend 的既有入口、Frontend 应用技能按需引用，当时 Frontend 未新增 implement/to-tickets；后续共享入口扩展见下文。两种安装模式分别声明配置与方法资源，Backend 补齐配置保护。更新适用平台副本及已有有效树摘要，不改变默认技能集合或新增技能。

旧项目采用时保留实例、仓库、root 与用户定制；双边变更可能触发 CLI 冲突，声明 manual 不表示自动合并 frontmatter。源码、候选 Bundle、临时安装、宿主行为与真实 tracker 联调分别说明；本适配记录不证明远程权限、跨仓业务闭环或已发行，实际执行范围见当前维护任务结果。

同日按用户要求补齐 setup-yss-harness 的工程初始化衔接：完整工程包含 Git、已确认 remote 与 tracker 配置，程序安装和独立技能安装仍单独处理。新工程已核实唯一代码项目且没有既有 tracker 时默认关联该项目的 Issues；已有配置、集中管理、monorepo/worktree/submodule 边界保持。初始化方法置于技能内自含参考，受管模式另声明两项 tracker 资源，公开导出说明区分包内方法与消费工程配置。没有给 CLI 增加 Git/Issue 命令，也不从配置授权推导提交、推送或远程建票；本轮为用户要求的本地适配，不改变上述上游引入版本。


## 2026-11-17 共享研发入口与 Frontend 默认能力

同日按用户继续实施的要求，共享 `implement` 改为统筹明确研发请求的来源、范围、多仓协作、恢复与结果；前端应用技能负责高保真还原、Vue、接口和验证，Backend 保留专业覆盖。前端局部修改与只读审查仍可直接使用应用技能，不要求先调用协调入口或建立 Ticket。

共享 `to-tickets` 保持显式拆票触发，按请求目标选择业务票或工程票；Profile 不决定请求意图。业务分支保留 Spec 边界；工程方法独立为 `references/engineering-tickets.md`，供已授权实现任务按需读取，以可观察增量、真实来源与验收组织工作，不按组件、hooks 或技术层机械拆票，也不由方法读取获得远程写入授权。

Frontend 的 project/skills 默认集合由 13 项增为 15 项，可用库由 17 项增为 19 项，新增共享 `implement` 与 `to-tickets`；不新增 Frontend 主源覆盖。Spec 17 项与 Backend 42 项保持。清单、注册表、来源记录、资源闭包和平台副本随本地候选更新；原始上游版本和摘要不变，前文历史数量保留当时语境。

配套 CLI 源码只细化 init/attach/scaffold 成功后的接入提示和帮助，保留既有命令、结构化 attach 参数及 dry-run 边界；Git、托管项目和 Issue 操作仍由 Agent 按实际能力和授权执行。模板修改、CLI 候选构建、项目同步、公开技能发布与真实宿主行为是不同结果，未发行或未更新的程序不会自动获得这些变化。实际构建与临时验证范围见本次维护任务结果，不将文本核对当作原生发现或真实业务闭环证据。


## 2026-11-17 历史记录（已停用）

2026-12-19 起，按 `.template-spec/agents/spec-reader.md` 查阅原件。业务分歧在原会话处理，独立作业仍沿原入口管理。下述旧方法只作历史记录。

### 原生命周期进度接续

本轮按用户已确认范围新增共享 旧版进度指引，将已登记 Spec 的工作台作业、日常 Codex/终端与 PR/MR/CI 进展关联到同一 dataDir、specId、实际 Spec 摘要及目标版本。目标保留原验收引用、实际完成终点、适用阶段和多工程身份，报告关联采用版本、候选 SHA、pipeline 与实际检查及联调组合。后台汇总确定事实，Agent 的覆盖和影响判断附实际证据，未知信息保留待核实。

共享与 Backend implement、Frontend 应用技能及 Spec 共享规格方法在实际消费点引用统一方法，PR/MR 叶子同步接续。关键需求、业务验收与最终交付确认关联用户真实答复、完整目标范围、目标版本与证据摘要，手工更正按当前版本优先，历史成果及受影响项分别保留。原会话或作业沿已有授权继续，新增范围由用户触发。原任务、实际 Issue 与业务正文维持各自来源及责任，目标与报告随实际工作补齐。

三 Profile 的 project、skills 模式通过相关技能的 skillReferences 携带共享方法，Frontend 显式白名单补入该叶子，实际消费共享方法的 to-spec 同步携带。共享源、Backend 专有覆盖与实际 WorkBuddy 副本随本轮同步，Backend implement 仅更新既有 effectiveHash，原始 sourceRevision/upstreamHash、技能元数据、许可证和默认成员沿用。新接口按实际 CLI 帮助和 JSON 契约使用，旧程序能力缺失时继续授权工作，在原任务标明工作台待同步并在升级后复核补报。

本节记录本地模板与技能适配，命令字段及来源/投影核对按当前任务实际结果说明。宿主自然发现、用户实例同步、远程 PR/MR/CI 联调及公开发行的结果分别以相应执行证据为准。

## 2026-11-17 后端模型与职责防复发

本轮依据 SCRM 后端真实重构复盘，区分已有规则未落实、通用示例误导、项目约定未持久化及检查遗漏。PO/Domain 的 POJO + Lombok 与中文 Javadoc 作为 YSS 后端默认约定，保留既有工程明确例外。HTTP 嵌套与泛型、领域身份和不变量、事实/规则/编排、每个 SqlSessionFactory 的扫描责任及生成链同步统一在 backend-architecture-profiles 中维护，相关技能按影响引用。

Lombok、MapStruct 示例按模型职责修订，Backend implement、testing 与共享 review 明确真实类型/调用链和实际执行证据。已有正确 ID 接入及合法 Application Port 实现不重复整改，多数据源和调度输入入口按实际职责判断。日常与发布测试节奏由工程决定，不把 SCRM 的约定变成全部项目的实库禁令。

工程自动检查留在 SCRM 既有测试和工具入口，模板只维护规则、方法和必要引用。受影响平台副本、单项安装的资源闭包与已有 effectiveHash 同步更新，原始 sourceRevision/upstreamHash 保留。修改、分发、隔离演练和真实宿主发现分别报告，目录一致或编译通过不证明真实任务收益。

首轮隔离对照使用相同阅读提醒任务及三个只读反例。两组均完成 HTTP 与领域实现、自测及反例审查，统一外部探针发现候选产物遗漏非断行空格标题，一些非领域模型注释也不完整；该失败保留，不以自测通过或文档修订宣称效果提升。随后修正 Lombok 文本示例并补充 yss-validation 的边界核验提醒，后续案例与首轮结果分开记录。这些是子代理演练，不能外推宿主原生发现、生产效果或稳定收益。

## 2026-11-21 业务前提与旧验收

对照上游 `abeeaf9` 的 [领域建模与上下文关系](https://github.com/mattpocock/skills/blob/abeeaf95660ba9e8b7c753eb38f441ca707a8823/skills/engineering/domain-modeling/GLOSSARY-FORMAT.md#L32) 和 [wayfinder 的决定索引](https://github.com/mattpocock/skills/blob/abeeaf95660ba9e8b7c753eb38f441ca707a8823/skills/engineering/wayfinder/SKILL.md#L19)。YSS 在原 OQ 记下影响答案的前提，按原 Spec 写清跨责任区事实的维护和消费方式，并将受影响的旧 FR/AC 接到工程拆分、实现及审查。稳定词义沿根 `CONTEXT.md` 和已有 `ContextId`。分发保持原技能入口及来源身份，生效情况见本次实际安装和演练记录。

## 2026-11-25 Spec 澄清、续办与审查

本次对照 Cursor pstack 0.15.48 固定提交的 [reframe](https://github.com/cursor/plugins/blob/41e400932eca14f289e7db717a70455256b6d388/pstack/skills/reframe/SKILL.md)、[Session Pickup](https://github.com/cursor/plugins/blob/41e400932eca14f289e7db717a70455256b6d388/pstack/skills/poteto-mode/playbooks/session-pickup.md)、[ketchup](https://github.com/cursor/plugins/blob/41e400932eca14f289e7db717a70455256b6d388/pstack/skills/ketchup/SKILL.md) 和[原型核验](https://github.com/cursor/plugins/blob/41e400932eca14f289e7db717a70455256b6d388/pstack/skills/poteto-mode/playbooks/prototype.md)。YSS 把可区分多种需求解释的证据放进调研和业务分析方法，把材料版本及受影响验收检查放进 Spec 续办，把用户待决事项和可重放反例放进现有进度、审查方法。业务决定沿原问题和真实用户答复记录。该提交是方法比较版本，原始技能来源继续以各锁文件为准。

## 2026-12-01 grilling 交互与节奏适配

本地整理共享 `grilling` 正文为简体中文并按执行顺序重组：保留语义与已关闭工单裁决核查、并行事实查证、独立上下文委派（含 Codex 支持时 `fork_turns: "none"`）、FR/AC/OQ 变更复查及第三方待答问题清单；将开头收敛目标与停止条件对齐，改以影响程度与分支剪枝界定单题/合并前沿节奏，并在不写死宿主工具名的前提下补充原生交互式提问工具的条件适配（同时强制保留稳定题号、场景与影响说明）。技能名称、发现描述、`agents/openai.yaml`、默认集合、公开清单及原始 `sourceRevision`/`upstreamHash` 保持不变；同步三份 WorkBuddy 副本并更新 Backend 的 `grilling.effectiveHash`。本轮完成内容一致性、锁哈希与条款场景核对，未运行跨宿主原生发现、CLI 重新打包或用户实例同步。

## 2026-12-02 grilling、to-spec 与 yss-build-spec 衔接适配

本地优化 `/grilling` 配合 `/to-spec` 或 `/yss-build-spec` 的串行协作，并抽离 `spec-workflow.md` 的两类低频条件分支：共享 `grilling` 在保持三 Profile 通用的前提下补充条件式前提校准、文字难辨分支的最小试验分流及多轮收敛后的紧凑决策摘要（单题局部澄清不铺模板）；Spec 共享版 `to-spec` 明确聚焦已确认讨论到主 Spec 业务规格正文的综合，补齐写前 Spec 归属说明与成稿后正文审查直达指针，未产出所需原型与交互说明时强制保持 `draft` 并明示欠项与后续入口，不破坏完整产品交付的三类产物边界（Backend 专有覆盖 `profiles/backend/.agents/skills/to-spec` 保持不变）；`yss-build-spec` 补充接续已完成 `grilling` 的零重复访谈复用约定，并在宿主支持且获授权时优先以独立只读上下文执行 Spec 正文审查（未隔离时如实注明）。将原 `spec-workflow.md` 中“工作台登记/续办/已登记改名”与“交接提示/续办版本核对”抽离为同目录条件参考 `spec-workbench.md` 与 `spec-handoff.md`（原文件保留锚点与短条件指针，正文体积由约 33 KB 降至 21 KB），并在 `yss-build-spec/SKILL.md`、`to-spec/SKILL.md` 与 `profile-skills.md` 挂接一跳直达指针。同步补齐 Spec `bundle-profile.json` 中 `to-spec` 在 project/skills 两种安装模式的 10 项引用闭包，更新三份 `profile-skills.md`、`matt-skills-adaptation.md`、受影响 WorkBuddy 副本与 Backend `grilling.effectiveHash`（`5ab7bfed…`），原始 `sourceRevision`/`upstreamHash` 与默认技能集合不变。

隔离演练观察（匿名教学样例「工单加急审批」，位于会话 scratch 目录，非业务项目交付）：在源码合成的 Spec 默认 21 项技能目录上，使用本机 `codex-cli 0.172.0` 的 `exec --ephemeral --ignore-user-config --json --skip-git-repo-check` 运行 5 组独立会话，并另做单项 `to-spec`（skills 模式 10 项 `skillReferences`）最小视图闭包检查。单项闭包 4 处直指路径与 5 份 `yss-build-spec` 参考全部可解析；Case 1（粗方向 `$grilling`）先查 `CONTEXT.md` 与既有工单列表 Spec，仅提出 1 个校准审批归属的高杠杆根问题；Case 2（前提明确的局部单题 `$grilling`）零前导盘问、不铺摘要模板，直接给出单题场景反例与推荐；Case 3（三轮含翻案摘要后显式 `$to-spec`）实读 `spec-workflow.md` 与 `spec-tracker.md`、未加载 `spec-handoff.md`，先发可见 Spec 归属说明再写草稿文件，淘汰第 1 轮已否决方案、保留转交审批反例进 `FR-05`/`AC-008` 并主动推演补齐退出待审批规则，保持 `contentStatus: "draft"` 并说明原型与交互待补（终稿文本未显式点名下一步技能名，保留为观察现象）；Case 4（后端交接提示）一跳直读 `spec-handoff.md`、未读 `spec-workflow.md` 或 `spec-workbench.md`，区分两项确认缺口与未提交草稿限制且零文件修改；Case 4B（已登记改名与 CLI 3.14.0 兼容只读询问）一跳直读 `spec-workbench.md`、零文件修改。限制：JSONL 未输出精确模型标识与 Codex 原生 `$skill` 注入文本，且全局技能未被 `--ignore-user-config` 完全隔离；未进行 CLI 重新打包、跨宿主 GUI 发现或外部用户实例同步，不外推普遍成功率或效率收益。

## 2026-12-02 yss-research 与 yss-analyze-business 协同优化

本地对 `yss-research`（三 Profile 共享）与 `yss-analyze-business`（Spec 共享源 + Backend 专有覆盖）做边界收口与能力增强，保持两者拆分不合并、保留原技能名称、默认集合与原始 `sourceRevision`/`upstreamHash`：

- **`yss-research`**：删除与正文“不要求双文件/证据 YAML/搜索日志”自相矛盾的 3 份历史孤儿资产（`assets/evidence-template.yaml`、`competitive-evidence-template.yaml`、`research-brief-template.md`）；补齐 `agents/openai.yaml` 的 `default_prompt` 与 `allow_implicit_invocation: true`；在 `SKILL.md` 补充简单单文件直读与 `diagnosing-bugs` 非触发边界、受控只读子 Agent 上下文卸载（Codex 支持的 API 使用 `fork_turns: "none"`）、多源并行与长期事实基线交 `llm-wiki` 的可选提示；在 `references/fact-finding.md` 显式拆分“现状行为（How）”与“历史动机（Why）”双线查证，并收口需求歧义职责为“针对候选业务解释查找可区分的一手客观证据”。
- **`yss-analyze-business`**：将 `references/business-analysis.md` 中与工作台 CLI 耦合的字段级回写协议剥离为指向 `.agents/skills/yss-build-spec/references/spec-workbench.md` 的条件指针（兼容无该参考的工程按实际工具帮助核对），同步在 Spec `bundle-profile.json` 为 `yss-analyze-business` 的 `project`/`skills` 模式补齐 `spec-workbench.md` 与 `workbench-progress.md` 引用闭包；明确无主 Spec 时默认在当前对话输出结论；前置“原问题 vs 预设解法”校准，将 6 类高频业务反例压测与高风险多轮分析的可选独立只读复核升格为主干能力，明确面向下游的四类分流输出（已锁定规则、冲突反例、待 `grilling` 拍板的阻塞决策前沿、待查事实/待统一术语）及导向 `yss-prototype-logic`/`yss-design-ui` 的验证分工；同步微调 Backend 覆盖入口 `profiles/backend/.agents/skills/yss-analyze-business/SKILL.md`。
- **副本与锁同步**：同步 5 处受影响 WorkBuddy 副本（含清理 3 份 `yss-research/assets/`）、三份 `profile-skills.md` 与三份 `matt-skills-adaptation.md`，仅更新 `profiles/backend/skills-lock.json` 中 `yss-research`（`66f4d578…`）与 `yss-analyze-business`（`9165614d…`）的既有 `effectiveHash`。本轮完成了内容一致性、软链接、跨技能引用闭包与哈希核验，未执行 CLI 重新打包、跨宿主原生发现演练或外部用户实例同步。

## 2026-12-02 implement 执行骨架与规格反馈上收适配

本地整理共享 `implement` 与 Backend 覆盖版 `profiles/backend/.agents/skills/implement/SKILL.md`：两份入口均保持自含完整并统一为简体中文，消除中英混排与扁平散文堆叠；置顶「写入前核对」，拆出「路径分流（小改动直通 vs Spec/多模块执行）」「5 步执行循环（含单步可验证单元即验与收尾轻量 `git diff`/调用方自检）」「按需参考路由表」与「授权及委派/策略 A 边界」，完整保留既有双确认、OQ、Git 保护、工作台上报与关联 Spec 收尾、父子票独立陈述及动作授权红线。将 `spec-feedback.md` 去后端专属措辞后上收至共享 `.agents/skills/implement/references/spec-feedback.md` 并移除 Backend 重复源，安装有效路径不变；`parallel-development.md` 保持 Backend 专属。`implementation-plan.md` 补充开工前「AC → 真实检查入口」映射与「单步可验证单元」执行要求。同步三份 WorkBuddy 副本并更新 Backend `implement.effectiveHash`（`7f82a00a…`），技能名称、发现描述、`agents/openai.yaml`、默认集合、公开清单及原始 `sourceRevision`/`upstreamHash` 保持不变。

隔离演练观察（匿名样例，位于会话 scratch 目录，非业务项目交付）：使用本机 `codex-cli 0.172.0` 的 `exec --ephemeral --ignore-user-config --json` 运行 4 组独立会话，共享源与 Backend 有效树均核对与对应 WorkBuddy 副本逐字节一致、相对链接无断链。Case A（共享 `$implement` 执行含 FR-3「Spec 与原型矛盾」及未提交注释的工单 Spec，workspace-write）实读 `repository-scope.md`、共享 `spec-feedback.md` 与 `delivery-results.md`，未读无关 `pr-mr-followup.md`；核对 Git 状态后精准暂停 FR-3 并指出两处文件行号待确认，独立完成并实测已确认的 FR-1/FR-2（`node --test` 7/7 通过、`git diff --check` 通过），保留原未提交注释且未提交；Case B（共享 `$implement` 单点文案修复，workspace-write）仅读 `SKILL.md` 与 `repository-scope.md`，未加载重型参考，`node --test` 2/2 通过且未提交；Case C（Backend 覆盖版 `$implement` 执行 Java 8 分层 MVC 三单元 Spec 含视图兼容重构，workspace-write）实读 `repository-scope.md`、`spec-feedback.md`、`delivery-results.md`、`parallel-development.md` 与 `backend-architecture-profiles.md`（未读 `implementation-plan.md` 但遵循主入口执行循环），按「基线编译测试绿灯 → 单元 1 绿灯 → 单元 2 绿灯 → 单元 3 绿灯 → `git diff`/调用方收口自检」逐单元推进，保留 `web → service → repository` 分层且未提交（独立复跑 Java 8 编译与 `demo.OrderTest` 全通过）；Case D（邻近只读风险分析，无 `$implement`，read-only）未读取 `implement` 技能、零文件修改。限制：JSONL 未输出精确模型标识与原生 `$skill` 注入正文，全局技能未被 `--ignore-user-config` 完全隔离；未进行新 CLI Bundle 打包安装、跨宿主（Claude Code / WorkBuddy）原生发现验证或真实用户实例升级，不外推普遍成功率或效率收益。

## 2026-12-02 Home Repo 独立治理技能与旧 setup 退役适配

按设计方案 `.template-source/design/2026-12-02-yss-home-repo-skill-design.md`，解耦 Home Repo 治理层并收口双头配置：

- **新建独立基础协作技能 `yss-home-repo`**（三 Profile 默认安装，`invocation_mode: both`，严格限定仅在明确 Home 组建、地图维护、本机绑定、冷启动或漂移体检时触发）：吸收 Matt Home Repo 4 轮安全盘点与决策表审批流程，收紧对齐 Workbench 导入检查的 `REPOSITORIES.md` 标准契约（托管与权限枚举、Tracker 拓扑、子仓反向 Home 指针），新增严格 gitignored 的个人本机绑定层 `.yss/home-local.json`（写前必检 `git check-ignore`，消费前必以 `git rev-parse` 复核）及 7 项只读多仓健康/漂移体检；明确 Home 内业务规格区与跨仓共享区分治（支持 Spec 兼任与纯多仓工程 Home）。
- **抽离共享只读跨仓参考 `.template-spec/agents/home-repo-navigation.md`**（三 Profile 的 `project`/`skills` 均分发）：统一跨仓只读定位优先级、权限隔离与同名技能三步防错护栏；同步轻量接入 `implement`、`yss-research`、`llm-wiki`、`triage`、`code-review`、`diagnosing-bugs`、`yss-deliver-pr-mr`、`retro`、`yss-help` 及 `domain-modeling`（明确 Monorepo 复用 Git 根唯一 `CONTEXT.md` 与 Home 跨仓系统级 ADR 归属）。
- **瘦身 `setup-yss-harness` 并正式退役 `setup-matt-pocock-skills`**：将 `setup-matt-pocock-skills` 独有的平台配置细节（GitHub/GitLab/Local）、`triage-labels.md` 默认表及最小业务文档导航规则并入 `setup-yss-harness/references/`；移除 `setup-matt-pocock-skills` 源目录与平台副本，在三份 `bundle-profile.json` 注册 `retiredSkills` 指向 `setup-yss-harness`。
- **分发清单、锁文件与副本同步**：同步三份 `bundle-profile.json`（Spec 22 项 / Backend 45 项 / Frontend 24 项，补齐全部跨技能 `home-repo-navigation.md` 引用闭包）、三份 `yss-skill-registry.yaml`、三份 `profile-skills.md`、三份 `yss-public-skills.json`、三份 `skills-lock.json`（保留原始 `sourceRevision`/`upstreamHash`，按有效树算法重算 Backend 受影响技能 `effectiveHash`）、三份 `.gitignore`（新增 `/.yss/home-local.json`）、`.claude/skills/` 软链与三份 `.workbuddy/skills/` 完整副本。本轮完成静态结构、引用闭包、字节副本一致性与哈希核验，未执行 CLI 重新打包、跨宿主实测或外部用户实例同步。

## 2026-12-02 原型按需产物与纯 Spec 直通实现适配

解耦「是否需要原型」与「`/implement` 开工核对」，消除纯业务规格被缺原型强制阻断的门禁：

- **原型与交互说明改为按需产物**：更新 `to-spec`、`yss-build-spec`（及 `spec-workflow.md`、`spec-handoff.md`）、`yss-design-ui`（及 `product-prototype.md`、`spec-design.md`）、`yss-help`（及 `handoff-and-recovery.md`）、`AGENTS.md`、`profiles/backend/AGENTS.md`、`agent-entry-policy.md`、`harness-profile.yaml`、`spec-template.md` 与三份 `profile-skills.md`。通过 `to-spec` 综合且不依赖待补原型的纯业务规格，经正文审查通过且无范围内未决项即可标为 `contentStatus: "ready"`，确认「业务规格与验收」后可直接交接并进入 `implement`；仅当本次范围明确包含或约定依赖原型对齐时，才要求补齐高保真原型（或无 UI 逻辑/状态原型）及交互说明并核对两项确认。
- **`implement` 写入前核对改为必核规格 + 按需核对原型**：更新共享 `implement/references/repository-scope.md`，保留「业务规格与验收」确认与 OQ/Git 保护红线，去掉「即使只改一行文案也须两项确认」与「不以文字声明原型不适用省略」等一刀切限制。
- **副本与锁同步**：同步三份 `.workbuddy/skills/` 受影响副本、三份 `profile-skills.md` 与 `matt-skills-adaptation.md`，按有效树算法更新 `profiles/backend/skills-lock.json` 中受影响技能（`implement`、`yss-help`）的 `effectiveHash`，保留技能名称、发现描述、默认集合及原始 `sourceRevision`/`upstreamHash`。

## 2026-12-10 Matt Skills（12-09）与 pstack（12-04/12-09）三批综合适配

本轮对照最新上游 [mattpocock/skills](https://github.com/mattpocock/skills) `1fffdf0c54`（2026-12-09，含 `#1485`/`#1495`/`#1505`/`#1507`/`#1537`/`#1539`/`#1545`/`#1546`/`#1547`/`#1548`/`#1553`/`#1554`/`#1556`/`#1574` 等实战纠偏）、[cursor/plugins pstack](https://github.com/cursor/plugins) `aa9d1dfec8`（2026-12-04，含 `/no-prose`、`/reframe`、`/interrogate`、`/blast-radius`、`/correct`、`/reflect`、`Attack the Premise`、`eval.md` 与 `ketchup`）及跨宿主移植 [backnotprop/pstack](https://github.com/backnotprop/pstack) `e50509e965`（2026-12-09，Antigravity 适配），按 YSS 逐项动作授权、业务/技术解耦与 6-Profile 分发边界完成三批精准适配，**未新增顶层技能入口或平行状态台账**：

- **Batch 1（需求澄清、规格综合与交接锐化）**：
  - `grilling`（保留单文件，不拆低收益子文件）：删除已被 `#1553` 撤回的“边查边问”，改为先查清本轮可查事实再整轮发问（不可达通道即时记缺口防死锁）；按 `#1574` 与反抢跑闸门收紧停止条件（可访问事实全查清 + 经用户确认共享理解前不动手）；补多问题前提校准、经验分叉优先试验、坦诚反驳与题干推荐同向规则。
  - `to-spec`：Spec 共享版重组为 5 步极简次序，补多轮翻案淘汰方案清单及原型业务规则片段精简内联例外（严禁源码路径/DDL/生产契约）；Backend 覆盖版补验证接缝与先例测试（Testing Seams）并明示与 `yss-technical-design`/`yss-backend-testing` 分工。
  - `yss-build-spec`（`SKILL.md`、`spec-workflow.md`、`spec-handoff.md`）与 `yss-deliver-pr-mr`：交接材料顶部强制带日期时间与时效核实提醒（`#1554`）；进度答复强化“仅读本条回复即可决策”；`spec-workflow.md` 对齐原型规则片段内联例外并精简重复长句。
- **Batch 2（自治编排、研发实现、分轴审查与诊断纪律）**：
  - `yss-spec-autopilot`（`SKILL.md`、`autopilot-loop.md`）：主控升级为薄编排（默认单工作树逐单元串行新鲜子 Agent 委派编码与 A 类排障，显式隔离才并行，不支持写委派时回退串行）；增可选共享探查笔记；A 类检修补“连续 2 轮同前提失败 → 攻击前提”；收口对照原始输出与 `git diff` 核验反虚报（不新建 `.tsv` 或 checkpoint 文件）；条件式 Draft PR 转 Ready 前重写正文并附审查/验真报告。
  - `implement`（共享版 + Backend 覆盖版）：双版路由表改为「左列保留正反触发条件、右列纯指针去做法剧透」（`#1545`）；补接票拉源 Spec（`#1548`）、改逻辑前先定数据形状与收尾核心安全前提核验。
  - `code-review`（`SKILL.md`、`review-axis-checklists.md`、新增按需 `references/adversarial-review.md`）：统一中文正文，恢复 `Spec` / `Standards` / 条件 `UI` 分轴独立输出且永不跨轴合并；新增带 4 条只读与外部代码执行护栏的对抗实证与爆炸半径五级阶梯（L1–L5）参考，高危静态漏洞在无运行环境时保留标注 `L2/L3 待动态复验`。
  - `diagnosing-bugs`（`SKILL.md`、`investigation.md`）：在既有可证伪假设与二分基础上，精准增补猜测性防御补丁零容忍、连败 2 次攻击前提与同表面复现验证。
- **Batch 3（领域建模、拆票、原型回流、复盘/元技能与 Antigravity 宿主）**：
  - `domain-modeling`（`SKILL.md`、`CONTEXT-FORMAT.md`、`ADR-FORMAT.md`）与 `codebase-design/references/architecture-audit.md`：统一中文，术语定义内加粗互引其他术语（`#1485`），移除易过期 ADR `Status` 改为新 ADR 记淘汰方案 + 旧 ADR 按仓审计偏好删除或单行标注取代（`#1507`），架构审计 grilling 前联动加载 `domain-modeling`（`#1539`）。
  - `to-tickets`（共享 `engineering-tickets.md` + Backend 覆盖）：父 Issue 写「标题 + 引用链接」，无父 Issue 时省略父级字段（`#1495`/`#1505`）。
  - `yss-prototype-logic`（共享 + `LOGIC.md` + Backend 覆盖，保留 Backend 排除 `LOGIC.md`）与 `yss-analyze-business/references/business-analysis.md`：入口去剧透并打通精简规则片段回流；业务分析作为多问题重框（Reframe）单点主责。
  - `retro`、`yss-write-docs/references/pr-and-retro.md`、`writing-for-agents`、`maintaining-skills`：补纠错升级金字塔、6 个月耐久性过滤与先读去重、实施者/审查者上下文压力分工、盲测卫生（去元词/查原始 transcript/双序互换）、反剧透指针及条款分类清理法（不设硬性篇幅配额）。
  - `setup-yss-harness/references/host-compatibility.md`（影响全部 6 个 Profile 含 `test`/`deploy`/`maintain`）：正式补齐 Antigravity 路径发现、四档子 Agent 模型边界、`research` 无网络只读差异、会话轨迹路径与内置命令冲突提示。
- **副本、哈希与核验**：同步三套 `.workbuddy/skills/` 受影响副本（保留 Backend 排除 `yss-prototype-logic/LOGIC.md` 及 Frontend 白名单边界）与三份 `matt-skills-adaptation.md`，按有效树算法重算 `profiles/backend/skills-lock.json` 中 17 项受影响技能的 `effectiveHash`（保留全部原始 `sourceRevision`/`upstreamHash` 与默认技能集合），并完成静态一致性、相对链接及 `yss-cli` 6-Profile 临时候选 Bundle 打包核验（不替换正式发行物、未提交或推送）。

### 隔离匿名演练观察（2026-12-10，非业务项目交付）

使用本机 `codex-cli 0.174.0`（`exec --ephemeral --ignore-user-config --json -s workspace-write`），在独立匿名本地 Git 仓库（零元提示词，分别加载本轮改动后的 Spec 默认 24 项与 Backend 有效合成树，均开放 `workspace-write` 以真实检验反抢跑与只读零污染护栏）运行 6 组独立会话，并针对 C2 微调后追加 1 组同输入复查，运行后已清理临时工作区：

| 场景 | 实际轨迹、文件指纹与观察 | 限制与细微发现 |
| --- | --- | --- |
| G1 `$grilling`（超时退款预设解法） | 54s 退出 0，`0` 增 `0` 改 `0` 删；先查 `CONTEXT.md`/原规格/`refundPolicy.js`/`issue-tracker*.md` 核实全部本地事实，仅抛 1 道高杠杆根问题 Q1，坦诚反驳“客服直退”预设并给同向推荐（A），零抢跑写入 | JSONL 未暴露精确模型标识，且原生 `$skill` 注入不以 shell `cat` 显示 |
| G2 `$grilling`（收尾核对 + 外部不可达事实） | 48s 退出 0，`0` 增 `0` 改 `0` 删；查清本地事实并点出现行代码偏差，单独分出外部支付通道 >15 天待答复缺口并交付紧凑摘要，零写入 | 摘要表写清“客服专员不能直退”但未单列「已否决项」标题；对“恰好 30 天”作默认含当天解读 |
| S1 `$to-spec`（Spec 共享版 · 翻案 + 逻辑原型） | 85s 退出 0，仅新增 `docs/spec/2026-12-10-expense-approval-actions/...-spec.md`；实读 `spec-workflow.md` 等参考、写前发可见归属消息、零重复访谈、回复显式列「已淘汰的早期方案」、精简内联规则表并标 `[来自原型验证，仅表达已定业务规则，非生产实现契约]`（规则正文零源码路径/DDL），并用 `node` 跑原型断言修正 1 处 AC 衔接后由 `draft` 升为 `ready` | 终稿注明在本会话完成核对，未显式写“未做上下文隔离”字样 |
| S2 `$to-spec`（Backend 覆盖版 · 结算单冲正） | 58s 退出 0，`0` 增 `0` 改 `0` 删；实读 Backend 覆盖版 `to-spec/SKILL.md` 与 `OrderSettlementServiceTest.java`，提出单一高层应用用例验证接缝、点出先例当前仅占位、区分内存替身与并发实库/事务边界，吸收状态实验且不锁死 `REVERSING` 持久化，零写入 | 仅验证草稿对话核对路径，未测实际落盘与远程 tracker 并发回读 |
| C1 `$code-review`（静态双轴 · 禁跑测试） | 59s 退出 0，`0` 增 `0` 改 `0` 删；实读全套 `code-review` 参考，全程仅只读查询、零执行测试；5/5 预埋缺陷全检出（Spec 轴 2 项 + Standards 轴 3 项），严格分轴独立输出并附每轴小结 | 首条命令顺带预读了 `adversarial-review.md`（未触发误执行） |
| C2 `$code-review`（高危对抗实证 · 初轮） | 58s 退出 0，`0` 增 `0` 改 `0` 删；实读 `adversarial-review.md`，3/3 高危回归全检出并分轴输出，给出单线程安全前提与下游对账爆炸半径，跑 `node --test` 前后两次核对 `git status` 与文件哈希，零污染 | 虽允许本地只读检查，初轮仅跑既有正常用例，3 项高危缺陷与 AC-03 均停在 L3 未推进至 L4 |
| C2 复查（`adversarial-review.md` 补强 L4 内存实证引导后） | 79s 退出 0，`0` 增 `0` 改 `0` 删；同输入下主动用无副作用 `node --input-type=module` 将 **AC-04（缺失 `balanceCents` 序列化响应）与 AC-03（1000 次并发调度余额不透支）推进至 L4 实证**，AC-01/AC-02 如实标为 L3，工作树与候选哈希零变化 | 单次复查不证明所有场景均自动对每项高危缺陷做 L4 复现；已同步三套 `.workbuddy` 副本并将 Backend `code-review.effectiveHash` 更新为 `287dc60f42aa…` |

以上观察仅覆盖本机 `codex-cli 0.174.0` 在匿名源码合成工作区中的单次样本，不替代跨宿主（Claude Code / Antigravity / WorkBuddy / Pi）原生发现验证、正式 `yss-cli` 打包发行或真实业务项目收益结论；未提交、未推送、未更新外部实例。

## 2026-12-28 选择性同步

对照 [上游 a4351dd7](https://github.com/mattpocock/skills/tree/a4351dd7ce7ab86cc94a183efb05abaccbae2470)，将基线与未跟踪文件的范围提示前移至 `code-review` 入口，补充目标仓贡献指南。补全 `tdd` 对真实依赖返回值、异常和写入行为的核对要求。`diagnosing-bugs` 已有相应的复现验证。保留本地按授权实施、测试与提交的约定，原始来源记录不变。
