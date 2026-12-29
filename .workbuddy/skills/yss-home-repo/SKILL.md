---
name: yss-home-repo
description: 组建或巡检产品和工程 Home，核对成员仓、双向导航、本机绑定及地图漂移，按授权维护 REPOSITORIES.md。
---

# Home Repo 与多仓关系管理

只查询成员位置或检查漂移时，区分已登记、当前检出可读和本机可写，不修改地图或工作区绑定。完整准备时核对 README、产品身份、词汇、规格、原型、跨仓决策、Wiki 范围及上下游。地图沿用已核实标识、人工列、只读标志与未参与成员。无远程写明本地仓，缓存按 [本机约定](references/local-binding.md) 核对忽略和未跟踪条件。失败保留已核实的工作台登记，只补缺项。问工程时按可见范围区分登记、当前检出、初始收据、Git 基线与验证。问规格再核对正式主规格，未知不得推断为缺失。

仅在用户明确要求组建或初始化 Home Repo、盘点多仓关系、创建或更新 `REPOSITORIES.md`、增删改/退役关联子仓、配置子仓反向 Home 指针、建立或刷新本机工作区绑定、冷启动补齐本机关联仓，或执行多仓健康与漂移体检时使用。

**非触发边界**：普通单仓开发/修复、纯业务规格起草、单仓 CLI 安装升级或同步冲突恢复不触发本技能；仅需从 Home 只读查找或进入关联仓执行业务/研发任务时，直接按项目根读取 `.template-spec/agents/home-repo-navigation.md`，无需先跑 Home 治理。

## Home 的定位与分区

Home Repo 可以由 **Spec 仓兼任（产品默认形态）**，也可以是 **纯多仓工程 Home**（Backend / Frontend 或任意多仓工作空间，不要求强装 `spec` Profile）。

在同一个 Home 仓中明确区分两类区域：
- **业务规格区**（Spec 型 Home 的 `docs/spec/`、`prototypes/`）：保持业务纯净，只承载业务规格、高保真原型与交互说明，不推导单服务物理库表、DDL、生产 API 契约或实现切片。
- **跨仓协作共享区**（Spec 型与纯工程型 Home 共用）：承载 `REPOSITORIES.md`、权威业务词汇表 `CONTEXT.md`（Monorepo 时统一复用 Git 根唯一 `CONTEXT.md`，不嵌套）、仅限跨多仓系统级决策的 `docs/adr/`（遵循 `domain-modeling` 三条件严控原则）以及跨仓知识库 `wiki/`（由 `llm-wiki` 维护）。单服务内部技术设计与代码仍归各自工程仓。

## 按意图分流

| 用户目标 | 按需读取与操作 |
| --- | --- |
| 从零组建 Home、梳理本地零散仓库并建立关系 | 读取 [4 轮安全盘点与冷启动](references/bootstrap-inventory.md)，严格执行「盘点 → 决策表审批 → 落地」 |
| 新建、修订 `REPOSITORIES.md`，增删改/退役子仓，配置 Tracker 拓扑或子仓反向指针 | 读取 [仓库地图与双向导航契约](references/repositories-contract.md) |
| 新成员冷启动缺仓核对、建立或刷新本机路径绑定 | 读取 [本机工作区绑定](references/local-binding.md) 与 [4 轮安全盘点与冷启动](references/bootstrap-inventory.md#新人冷启动引导) |
| 体检地图合规性、本机路径漂移、反向指针、子仓 YSS 收据或跨仓词汇一致 | 读取 [多仓健康与漂移体检](references/health-audit.md)（默认只读输出报告与最小修复建议） |
| 仅安装/升级 CLI、同步受管技能、生成脚手架或处理单仓冲突/恢复 | 交由 `setup-yss-harness` 处理，不在此复制 CLI 安装与恢复流程 |
| 仅从 Home 只读进入关联仓做调研、开发、分诊、审查或复盘 | 按项目根直接读取 `.template-spec/agents/home-repo-navigation.md` |

## 不可突破的硬边界

1. **审批前零写入**：组建 Home、大范围调整地图归属或迁出/整理散落共享资料前，必须先呈现决策表并获用户确认，不得擅自移动、删除或覆盖文件。
2. **个人路径绝不入共享地图**：`REPOSITORIES.md` 与子仓反向指针只写不含凭据的已核实远程地址与仓内子路径；本机绝对路径只允许写入严格 gitignored 的 `.yss/home-local.json`，且写前必须通过 `git check-ignore` 核实已被忽略。
3. **只读仓与未授权仓硬保护**：标为 `read-only-ref` 的仓库绝不纳入写入范围；修改子仓反向指针、执行 `git clone` 补齐缺失仓或修复体检发现的漂移，均须在对应仓库的真实授权内执行。
4. **单点权威与兼容既有地图**：已有等价仓库地图优先沿用与升级，不创建第二份并行索引；受管 `README.md` 在当前 CLI 下可能按 `managed-customizable` 参与同步，推荐独立根 `REPOSITORIES.md` 保存多仓地图以规避升级冲突。
5. **诚实汇报**：交付明确说明已核实仓库与身份、实际修改的文件、本机绑定状态、仍缺检出/权限的仓库以及未执行的动作，不宣称未经核验的远程访问或自动同步已完成。
