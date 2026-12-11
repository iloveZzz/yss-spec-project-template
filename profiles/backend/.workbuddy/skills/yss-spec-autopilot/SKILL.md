---
name: yss-spec-autopilot
description: 仅在用户显式调用时，基于已确认 Spec 自治推进实现、独立自动验收、有界故障检修与工作台进度上报，默认推进至 PR/MR 创建（可按指定止于本地验收或继续跟进 CI/合并）。普通研发、草稿起草、只读查询或轻量状态同步不触发（日常查询与状态推进用 yss-spec-progress）。
disable-model-invocation: true
---

# Spec 生命周期自动推进

仅由用户显式唤起。本技能以**已确认的 Spec**与工作台生命周期状态为事实源，在明确授权与预算边界内，持续编排**进度推进 → 独立自动验收 → 有界故障检修 → 交付收口**，避免把日常研发、Spec 起草或只读查询自动升级为长程自治执行。

## 一、启动准入（Pre-flight）

正式写入前，先核实以下 4 项基线；缺失关键授权或确认时先收窄到可安全执行的范围，不越权猜测：

1. **定位 Spec 与工作台身份**：核实主 Spec 路径，有工作台登记时按项目根读取 `.template-spec/agents/workbench-progress.md`，锁定同一 `dataDir`、`specId` 与当前 `artifactDigest`（团队协作模式同时锁定 `TeamSpecID`、`roundId` 与 `goalVersion`）。多仓/Home 场景先读项目根 `.template-spec/agents/home-repo-navigation.md`，并按 `.agents/skills/implement/references/repository-scope.md` 核对目标 Git 仓库、分支、未提交改动与写权；保护既有用户改动，目标仓处于 detached HEAD 时须先明确安全分支再持久写入。
2. **核对 Spec 确认边界**：按实际读取的当前文件版本，核对「业务规格与验收」（以及附带或约定需要原型时的「原型与交互说明」）已取得用户明确确认。**不得将 `contentStatus: ready`、票据状态或旧版确认推定为当前版本已确认**。存在 `open`、`deferred` 或尚未回写一致的 OQ 时，只跳过受影响 FR/AC 并记录阻塞（仅在用户明确排除受影响范围时推进其余范围）；**不得自行替业务拍板**。
3. **锁定本次推进终点**：
   - **默认终点（PR/MR 创建）**：一路推进到所有可执行必验项自动验收通过，并在**已具备提交、推送与 PR/MR 创建授权**时完成提交、推送、创建 PR/MR 及回读。若缺少提交、推送或 PR 创建任一授权，则止步于已获授权的最远本地阶段（未授提交权时不自动 `git commit`），交付 `local` 证据、PR/MR 正文草稿与待授权清单，不越权操作。
   - **显式缩窄（`local`）**：用户指定止于本地时，完成本地实现、自动验收与检修即收口。
   - **显式扩展（`ci` / `merged`）**：用户明确要求继续跟进 CI、评审反馈或合并并授予对应权限时，创建 PR/MR 后转入项目根 `.agents/skills/implement/references/pr-mr-followup.md` 持续跟进。
4. **锁定写权与检修预算**：明确允许修改的仓库清单与禁止越权的外部动作；单条 AC 自动检修默认上限为 **3 轮**（用户可显式覆盖）。协同调用目标工程实际可用的 `implement`、`diagnosing-bugs`、`pr` 等技能；某辅助技能未安装时按目标工程既有规范继续，不自动安装或阻塞。

## 二、四步自治主循环

只要本轮尚有未满足且可推进的必验项，即按以下循环持续推进；细节规则与熔断条件见 [自治闭环、隔离验收与检修熔断](references/autopilot-loop.md)。

1. **拉取缺口（Observe）**
   - 读取工作台 `spec-status`、`lifecycle-status`、`recommend-status`（团队轮次同时读 `yss workbench team show`，无工作台时回读主 Spec 的 FR/AC 清单与已有验证记录）。推进中途若检测到 Spec 内容变化，先复核受影响 AC 与确认覆盖，不沿旧前提继续。
   - 多 AC 或陌生仓库开工前，可选派 1 个只读探查子 Agent 一次性梳理代码落点、构建/测试入口与关键约束，将精简笔记保存到会话 scratch 或系统临时目录（不污染仓库工作树），供下游单元按路径指针复用。
   - 选出下一个未满足的最小可验证单元（优先无阻塞、可独立闭环的 FR/AC 组合）。
2. **推进实现（Advance）**
   - **优先薄主控委派**：本轮包含 ≥ 2 个单元且宿主支持可写子 Agent 并获委派授权时，主控将单单元实现委派给新鲜上下文子 Agent（通过极简指针传入 Spec 条款/版本、目标路径、受测入口与共享探查笔记路径），默认在单工作树逐单元串行推进；主控回收后亲自核对真实 `git diff` 与检查输出，再派下一单元。多单元并行须额外满足独立工作区与运行资源隔离；宿主不支持可写委派时在主会话串行推进并说明。
   - 按目标仓技术栈调用 `implement` 及对应工程专项技能完成代码改动、受影响调用方适配与基础构建。
   - 完成后按 `.template-spec/agents/workbench-progress.md` 的双模规则同步实现进展：存在活跃团队轮次时使用 `yss workbench team report`（附 `candidate` 与客观摘要）；单机模式使用 `yss workbench spec-advance --stage implementation --stage-progress doing|done` 更新个人客观进度，并在任务摘要中保留候选 `commit` 与变更说明（严禁调用已退役的单机 `progress report`）。
3. **独立自动验收（Verify）**
   - **可选验收前只读预审**：进入重型自动验收前（或 Draft PR 转 Ready 前），若目标工程可用 `code-review`，可优先在独立只读上下文执行一轮静态预审（`ocr` 可用时走 `open-code-review-delegate` 委托模式，无 `ocr` 或低版 Git 时优雅降级为纯 YSS `code-review` 并注明缺口），提前拦截高危代码缺陷与分层越界。预审发现同样遵循下方 A/B/C 归因分流与单条 AC 有界检修熔断（B 类规格歧义暂停交回用户，达上限熔断，防止无限循环）；待复验发现仅按工作台既有规则上报客观状态，绝不自动调用 `confirm-content`。
   - **优先上下文隔离**：宿主支持独立子 Agent 委派且获授权时，派发独立验证上下文，仅传入 Spec 原 FR/AC、采用版本与受测入口，不传递实现过程以降低确认偏误；验收上下文**只核验、不修改生产代码**。不支持委派时在当前会话严格对照 Spec 原文逐条验证，并在证据中注明未做上下文隔离。
   - 核对受测候选版本（`HEAD` 与工作树状态）后，按真实层级（单测、接口、页面/状态重放）执行验收，保留成功、权限拒绝、边界与失败恢复路径的真实观察。
   - 按 `.agents/skills/implement/references/delivery-results.md` 同步验收结果：团队轮次通过 `yss workbench team report` 上报逐项 `evidence`（含条款引用、实测观察与出处）；单机模式使用 `yss workbench spec-advance --stage verification` 并在交付与 PR/MR 摘要中附完整逐项 AC 证据。
4. **故障分流与有界检修（Triage & Remediate）**
   - 验收失败时，**先归因分流再行动**，禁止盲目改代码：
     - **A 类（明确代码/配置缺陷）**：优先以新鲜上下文子 Agent（或不支持委派时在主会话）调用 `diagnosing-bugs` 定位根因 → 调用 `implement` 做最小修复 → **重放原失败反例**并回归受影响路径 → 团队轮次按 `team report` 补报修复验证证据，单机模式更新 `spec-advance` 并在证据中记录原失败反例的修复重放。**同一 AC 基于同一假设连续 2 轮在同一门禁失败时，第 3 轮禁止继续打补丁，须先显式写出前提并用最小探针验证前提真伪（Attack the Premise）**。
     - **B 类（规格歧义 / Spec 与原型矛盾 / 需业务拍板）**：按 `.agents/skills/implement/references/spec-feedback.md` **立即暂停受影响 AC**，记录可重放反例与选项影响，继续推进其他独立 AC。
     - **C 类（环境/外部依赖/权限不可用）**：标记 `blocked` 并写明具体缺口，不空轮询，不冒充通过。
   - 命中熔断条件（单 AC 达检修上限仍未收敛、修复引发范围外回归扩大、或需改动未授权仓库）时，立即停止该项检修并保留可续办现场。

## 三、收口与 PR/MR 创建

全部可推进必验项通过（或剩余项均已明确分流为 B/C 类阻塞或熔断）后：

1. **集成与反虚报复核**：对照原始命令输出与 `git status`/`git diff` 逐条复核每项 AC 证据真实有效、无调试残留或无关改动（不把子 Agent 自述写成已验证），核对跨仓版本组合与工作台 `lifecycle` 汇总状态；如改动了共用材料，按 `.template-spec/agents/workbench-progress.md` 的「关联 Spec 收尾」核实受影响 Spec。
2. **到达默认终点（PR/MR 创建）**：
   - 已获提交、推送与 PR/MR 创建授权，且必验项满足提交条件时：按仓库提交规范提交并推送，使用 `pr`（或按目标仓 PR 模板）组织含 Spec 引用、逐项验收证据与剩余缺口的正文，创建 PR/MR 并回读链接与源 head SHA，上报工作台进展。
   - **条件分支（既有或用户显式要求的 Draft PR）**：若本轮复用已有 Draft PR 或用户明确要求 Draft PR 渐进推进，转 Ready 前须按最终真实 diff 与逐项 AC 证据**重写 PR 正文**（保留关联 Spec/Issue 引用），并在正文或 PR 评论中附独立审查/验真报告（遵循既有 PR 写入授权）。
   - 缺少提交、推送或建单任一授权，或仍有阻塞失败时：止步于已获授权的最远本地阶段（未授提交权时不自动 `git commit`），交付已验证结果、PR/MR 正文草稿与待授权/待裁决清单。
3. **可选延伸**：仅当用户显式指定终点含 CI 通过或合并时，转入 `.agents/skills/implement/references/pr-mr-followup.md` 继续跟进。

## 四、不可逾越的红线

- **不替业务拍板**：未决 OQ、Spec 与现状冲突、需求歧义必须暂停受影响分支并交回用户。
- **不篡改验收标准**：禁止为让检查变绿而删除/放宽用例、关闭校验、绕过权限检查或擅改 Spec 条款。
- **不混淆自动核验与人工签收**：自动验收只写入团队 `team report` 实测证据或单机 `spec-advance` 客观进展，**绝不自动调用 `confirm-content` 或伪造用户业务签收决定**。
- **不越权外发**：提交、推送、创建/合并 PR/MR、部署或修改远程 Issue 均以对应真实授权为准，不因调用本技能而隐式扩权。
