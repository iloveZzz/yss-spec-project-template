# 多仓健康与漂移体检（Health & Drift Audit）

用于核查 Home Repo 及其全部关联仓的拓扑一致性、契约合规性、本机绑定、双向导航、受管技能状态与共享资产边界。**体检默认全只读，不自动修改任何文件、不自动同步 Bundle、不自动克隆仓库。**

## 1. 7 项只读核查维度

按实际可读范围逐项检查；缺少本机检出、无 CLI 或无权限的项明确标为“未核查（缺口原因）”，不猜造通过。

| 序号 | 检查维度 | 核查方法 | 典型问题与级别 |
| --- | --- | --- | --- |
| 1 | **地图契约与 Workbench 合规性** | 检查 `REPOSITORIES.md` 表头、工程标识唯一性、去凭据远程地址、`子路径：` 反引号格式、托管/权限级别枚举、Tracker 拓扑声明 | `高`：含明文凭据、重复标识、缺少子路径格式导致 Workbench 解析降级；`中`：缺少托管/权限级或 Tracker 拓扑声明；`低`：地图仍混写在受管 `README.md` 存在 `sync` 冲突风险 |
| 2 | **本机绑定与 Git 身份漂移** | 核对 `.yss/home-local.json`（及已知工作区）与地图中的 remote URL、子路径；核实 `git rev-parse --show-toplevel`、remote 名（非 `origin` 注明 Workbench 差异）、detached HEAD、多 worktree 歧义 | `高`：绑定路径指向错误仓库或子路径越界；`中`：本机缺失必用仓、remote URL 已迁移、detached HEAD 或多 worktree 未消歧 |
| 3 | **子仓反向 Home 指针** | 检查所有可读可写关联仓（`managed-yss` / `external-unmanaged`）的 `AGENTS.md` / `README.md` 是否包含指向当前 Home 的有效反向指针 | `中`：缺失反向指针或指向已废弃远程地址/旧子路径（`read-only-ref` 仓不要求反向指针） |
| 4 | **受管子仓 YSS 收据与版本一致性** | 对可读的 `managed-yss` 仓检查 `.yss/project.json`；若已核验 `yss` CLI 可用，只读执行 `yss doctor --root <工程> --json` | `高`：存在未完成事务（`pending`/`cleanupPending`）、收据损坏或关键受管文件冲突；`中`：各子仓 Profile/Bundle 来源或大版本严重分裂，导致跨仓规则不一致 |
| 5 | **资料入口与 Tracker 可达性** | 逐行核对地图「资料入口」「Tracker 入口」列出的仓内相对路径是否真实存在，检查集中式/分布式 Tracker 配置是否与地图声明一致 | `高`：关键入口（如 `AGENTS.md`、`issue-tracker.md`、OpenAPI 指针）断链；`中`：地图声称集中式 Tracker 但子仓仍残留冲突配置 |
| 6 | **跨仓 `CONTEXT.md` 与共享区边界** | 检查 Monorepo 是否违规存在嵌套 `CONTEXT.md`；多独立仓时抽查子仓 `CONTEXT.md` 核心术语是否与 Home 权威词汇表存在明显冲突；检查业务 Spec 是否混入未授权单服务 DDL/API 承诺 | `高`：Monorepo 出现嵌套 `CONTEXT.md` 或同名术语在两仓含义相反；`中`：子仓术语明显滞后于 Home 权威词汇表 |
| 7 | **`.gitignore` 保护完整性** | 检查 Home 及受管子仓的 `.gitignore` 是否忽略 `/.yss/lock`、`/.yss/transactions/`、`/.yss/home-local.json`，且未误忽略 `.yss/project.json` 或 `.agents/skills/` | `高`：`.yss/home-local.json` 未被忽略或已被 Git 跟踪（存在泄露个人路径风险），或整体忽略了 `.yss/` 导致收据丢失 |

## 2. 体检报告与修复衔接

输出紧凑的分仓/分项体检摘要：
1. **总体状态**：已核查仓数、缺失/无权限仓数、`高/中/低` 问题计数；
2. **问题清单**：每条写明「严重级｜所属仓｜位置｜观察事实｜最小修复动作与所需授权」；
3. **修复分流（仅在用户明确授权后执行）**：
   - 地图契约、反向指针、本机绑定、`.gitignore` 增量补齐 → 由 `yss-home-repo` 在授权内直接修复；
   - 受管子仓 CLI 同步、冲突处理或事务恢复 → 交由 `setup-yss-harness` 按 `doctor` / `recover` / `sync --dry-run` 流程处理；
   - 跨仓术语分歧 → 交由 `domain-modeling` 与业务方确认后修订；
   - 本机缺失仓 → 按 [新人冷启动引导](bootstrap-inventory.md#新人冷启动引导) 获批后按需克隆。
