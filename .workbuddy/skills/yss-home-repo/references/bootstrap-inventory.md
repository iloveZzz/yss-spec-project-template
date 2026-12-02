# 4 轮安全盘点与冷启动

用于从已有多个本地仓或新工作区组建 Home Repo，以及新成员拿到 Home Repo 后的本机冷启动引导。吸收安全盘点原则：**先全盘只读摸底，决策表获批后再执行任何写入。**

## 4 轮安全盘点建 Home

### Round 1：盘点本地仓库（只读）

1. 确定 Home 目标目录及用户指定的关联仓路径或有限父目录范围（跳过 `node_modules`、`target`、`dist`、`.venv`、构建输出和隐藏缓存，不扫描全盘）。
2. 对每个候选仓库/子工程核实真实事实：
   - 真实 Git 根（`git -C "$dir" rev-parse --show-toplevel`）与仓内子路径（判断独立仓还是 Monorepo 子工程）；
   - 全部 remote（去除凭据，明确区分 `origin` 与其他 remote 名称，无远程标明“无远程（本地仓）”）；
   - 当前分支、worktree 列表及子模块边界（mode `160000` 按子模块处理）；
   - 现有 YSS 托管状态：检查 `.yss/project.json`（Profile、安装范围、Bundle 来源）及现有 `AGENTS.md` / `CLAUDE.md` / `README.md` / `.agents/skills/` / `.template-spec/agents/issue-tracker.md`。

### Round 2：盘点散落共享资产（只读）

扫描各候选仓中已存在的跨仓共享内容，只记录不改动：
- 已有仓库索引或交接地图（如 `REPOSITORIES.md`、README 索引、handoff 说明）；
- 业务词汇表（`CONTEXT.md`）分布与潜在冲突（特别检查 Monorepo 是否违规存在嵌套 `CONTEXT.md`）；
- 跨仓系统级文档或 ADR（`docs/adr/`）、本地知识库（`wiki/`）；
- 重复复制在多仓中的项目自建技能或规则片段；
- 各仓既有 Issue Tracker 配置（判断团队现状偏集中式还是分布式）。

### Round 3：呈现决策表并停下等待审批

向用户呈现清晰决策表，覆盖以下信息，**未获明确批准前不做任何文件修改、移动或删除**：

| 对象（仓库或共享资产） | 当前位置与身份 | 建议角色与托管/权限级别 | 拟采取动作 | 影响说明 |
| --- | --- | --- | --- | --- |
| `<工程标识>` | `<路径 / remote / 子路径>` | `managed-yss (<profile>)` / `external-unmanaged` / `read-only-ref` | 写入 `REPOSITORIES.md` / 补反向指针 / 保持只读 / 暂不纳入 | 说明是否修改子仓、是否需要额外授权 |
| `<散落共享资产>` | `<原路径>` | Home 跨仓共享区 / 保留子仓 | 迁入 Home（标明新路径） / 保留原仓仅在地图建指针 / 暂不动 | 说明对现有引用或 Monorepo 唯一根规则的影响 |

同时在决策表下方确认三项关键选择（已有明确偏好直接复用，不重复提问）：
1. **Home 类型**：Spec 兼任产品 Home 还是纯多仓工程 Home；
2. **Tracker 拓扑**：集中式（指定承载仓）还是分布式（各仓独立）；
3. **本机写入授权**：是否同时写入 Home 根 `.yss/home-local.json`，以及哪些关联子仓获准写入轻量「上游 Home」反向指针。

### Round 4：获批后安全落地与回读

仅按已获批的决策表执行：
1. 按 [仓库地图与双向导航契约](repositories-contract.md) 创建或增量更新 `REPOSITORIES.md`（沿用已有等价地图，不造第二份并行索引），并在 Home 根 `AGENTS.md`（已有导航处）补齐引用。
2. 仅对获授权迁移的共享资产执行整理；Monorepo 下保持 Git 根唯一 `CONTEXT.md`，不在 `spec/` 等子目录新建嵌套词汇表。
3. 仅对获授权写入的关联子仓补齐轻量标准化「上游 Home」指针（保留子仓既有定制）。
4. 仅在获授权且确认 `.gitignore` 已忽略的前提下，按 [本机工作区绑定](local-binding.md) 写入 `.yss/home-local.json`。
5. 若目标仓尚缺 YSS 技能或需要生成源码/配置单仓 Tracker，衔接 `setup-yss-harness` 处理，不在此绕过 CLI 安装保护。
6. 逐项回读已修改文件，明确报告已完成项、本机绑定状态及仍需后续授权或人工处理的缺口。

## 新人冷启动引导

适用于新成员刚 clone Home Repo，需要快速把本机关联仓和绑定就绪的场景：

1. 读取 Home 的 `REPOSITORIES.md`（及已有 `.yss/home-local.json` 或 Workbench 绑定）。
2. 在用户指定的父目录或常规同级目录有限扫描已检出仓库，按真实 Git remote 与子路径匹配地图条目。
3. 汇报三类清单：
   - **已就绪**：本机已有且 Git 身份匹配的仓库（可写入或更新 `.yss/home-local.json`）；
   - **存在漂移/歧义**：多 checkout/worktree、remote 不匹配或目录名冲突的候选（列出供用户选择）；
   - **本机缺失**：尚未检出的仓库清单，列出无凭据远程地址、建议检出目录及托管级别（`read-only-ref` 标明按需可选）。
4. **严禁未经授权自动全量 `git clone`**。仅对用户明确选定并授权的缺失仓库执行 `git clone` 到约定目录，随后核实 Git 身份并更新 `.yss/home-local.json`。
