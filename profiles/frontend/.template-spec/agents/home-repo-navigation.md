# Home Repo 跨仓只读定位与上下文加载

当任务从产品或工程 Home 进入关联仓库（调研、研发、分诊、代码审查、联调排障、跨仓知识沉淀、联合交付或会话复盘），或从子仓需要回溯上游 Home 时按需读取。本参考只定义只读定位、权限隔离与防错护栏，不扩大写入授权，也不要求普通单仓任务先建仓库地图或切换 Profile。

## 1. 只读多仓定位优先级

按以下顺序查找目标工程位置，不在全盘盲扫：

1. **本次显式指定**：用户提供的绝对/相对路径、任务/工单链接或明确工作树。
2. **本机绑定缓存**：Home 安装根下的 `.yss/home-local.json`（或已核实的本机 Workbench 绑定）。缓存仅作候选，**使用前必须核实**真实 Git 根与 remote 仍与地图一致；失效或漂移时标记原因并回退下一步。
3. **共享仓库地图与索引**：读取 Home 根 `REPOSITORIES.md`（或已有等价 README 索引），按「工程标识」「Git 身份与子路径」「查找提示」在已知相关父目录有限查找。
4. **子仓反向回溯**：从子仓启动会话时，读取子仓 `AGENTS.md` 或 `README.md` 的「上游 Home」指针定位所属 Home 身份与地图。

核对每个候选的真实身份：

```sh
git -C "$target" rev-parse --show-toplevel
git -C "$target" remote -v
git -C "$target" status --short --branch
```

- 展示远程地址前去除凭据；SSH 与 HTTPS 地址按真实项目身份核对，同名目录、fork 或多个 remote 不自动等同。
- 同一仓库存在多个 checkout 或 worktree 且无法按本次任务消歧时：只读调查可注明候选范围并有限查看，**涉及写入前必须暂停相关写入并向用户确认唯一位置**，不得按 `main`、最新提交或目录最接近自行拍板。
- 缺失本机 checkout 或无访问权限时，说明缺的是本地检出、访问权限还是地图关系，继续其余独立工作；不未经授权自动 `git clone` 关联仓。

## 2. 托管级别与读写边界

对照 `REPOSITORIES.md` 的「托管与权限」与当前任务授权：

- `read-only-ref`：只读参考仓，**任何跨仓任务均不得自动纳入写入范围**。
- `managed-yss (<profile>)`：受 YSS 管理的工程，按目标仓 `.yss/project.json` 与工程规则开展工作。
- `external-unmanaged`：非 YSS 托管的异构工程，遵循目标仓自身构建与目录规范，不强装 YSS。
- 地图仅作调查起点，实际代码、调用链、契约与任务目标决定影响范围；不因地图列有某端就修改它，也不因读到上游/下游文档就扩大写入、提交、推送或建票权限。

## 3. 跨仓同名技能防错护栏

切换 shell 目录、`cd` 或传入宿主附加目录（如 `--add-dir`）**不等于**宿主已重新加载目标仓的 `AGENTS.md` 或技能。跨仓进入目标工程承担专业任务前，必须完成三步核对：

1. **先读目标工程规则**：核实目标工程根到工作目录的有效规则和适用于本次路径的局部约定。读取 `AGENTS.md` 时注意同层的覆盖文件、宿主自有入口与导入，不能假定同层文件全部合并，工程命令以目标工程为 `cwd`。
2. **核对目标仓有效技能来源**：检查目标工程 `.yss/project.json`（若受管）与 `.agents/skills/`（或目标仓实际自建技能目录）中的有效 `SKILL.md` 及相对资源。同时核对可用状态与显式调用限制。**同名技能按目标工程职责与真实路径选用**（例如绝不将 Home 的 Spec 版 `implement`、`to-tickets`、`to-spec`、`yss-analyze-business`、`triage` 或宿主全局旧副本冒充 Backend / Frontend 工程版）。
3. **显式记录实际采用来源**：技能内相对引用以该 `SKILL.md` 所在目录为基准，明确的项目根引用按目标工程根解析。若本次存在跨仓切换、同名技能选用或宿主能力限制，在交付或交接摘要中注明实际采用的技能路径与目标工程工作树；宿主原生发现与多客户端差异直读 `.agents/skills/setup-yss-harness/references/host-compatibility.md`。

## 4. 跨仓输入版本与来源标注

跨仓引用事实、源码、契约、决策或知识条目时，明确标注：
- 工程标识、仓内相对路径与真实工作树（必要时）；
- 固定 commit SHA，或注明“当前未提交工作树状态及实际读取时点”（`HEAD` 不包含未提交修改或未跟踪文件）；
- 关联仓的 Tracker 路由先看 `REPOSITORIES.md` 的「协作与共享区约定」与「Tracker 入口」，再读目标工程 `.template-spec/agents/issue-tracker.md` 与 `.template-spec/agents/issue-tracker-operations.md`，不把 Home 的 Tracker 配置盲目套用到所有子仓。
