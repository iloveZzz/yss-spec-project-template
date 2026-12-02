# YSS Home Repo 治理与 `yss-home-repo` 技能设计方案

日期：2026-12-02。状态：决策已通过 `/grilling` 4 轮澄清收敛，待用户确认设计方案后进入模板与技能实施。

---

## 1. 背景与待解决的核心问题

现行 Home Repo 设计确立于 [2026-11-14-spec-home-repo-design.md](2026-11-14-spec-home-repo-design.md)，采用“Spec 仓兼任产品 Home + 纯 Markdown 地图（路线 A）”策略。经过多版本演进及 Workbench 产品 Home 绑定上线后，深度核查暴露出 6 类结构性缺陷与 3 项现状异常：

1. **`setup-yss-harness` 严重过载**：主文 108 行 + 4 篇约 28KB 参考同时承担 CLI 二进制运维、受管技能同步与恢复、独立技能安装、脚手架生成、单仓 Git/Tracker 初始化以及产品 Home 配置；产品 Home 被压缩为 5 行附带段，缺乏全生命周期维护能力与直观触发语义。
2. **「名义路线 A」与「Workbench 事实路线 B」隐式分裂**：设计文档宣称地图“不要求机器解析或严格字段 schema”，但 Workbench「项目 → 产品 Home」已半结构化解析 `REPOSITORIES.md` 的表头、`origin` 远程地址及 `子路径：` 反引号语法；同时普通终端/IDE 会话缺少本机绑定层，每次跨仓仍需重复扫描目录和手工消歧。
3. **缺少 Matt 原版 4 轮安全盘点与演进巡检闭环**：仅有静态表格模板，缺少冷启动盘点、散落文档/技能归属决策表、增删子仓联动、双向导航维护与健康/漂移体检（Drift Audit）。
4. **Spec-Home 双重定位张力与共享资产盲区**：
   - 单仓 `AGENTS.md` 同时强调“严禁推导库表/API”和“研发默认总控入口”；
   - 跨仓系统级 ADR 无归属（放 Spec 嫌不纯，放子仓无全局权威）；
   - [CONTEXT-FORMAT.md](../../.agents/skills/domain-modeling/CONTEXT-FORMAT.md) 禁止嵌套 `CONTEXT.md`，与 Monorepo 下 `spec/` 作为 Home 安装根直接冲突；
   - 纯多仓工程团队（无重型 UI 原型流程）被迫套用 `spec` Profile。
5. **跨仓能力被锁死在 `implement`，周边技能仍是单仓孤岛**：`yss-research`、`llm-wiki`、`triage`、`code-review`、`diagnosing-bugs`、`yss-deliver-pr-mr`、`retro`、`yss-help` 均未接入 `REPOSITORIES.md` 与跨仓只读定位；且 [验证报告](2026-11-15-spec-home-repo-validation.md) 已实测暴露跨仓同名技能错读全局入口的问题。
6. **历史债务与异常**：
   - `setup-matt-pocock-skills`（兼容层）与 `setup-yss-harness` 双头维护 `issue-tracker.md`，前者独有的 `triage-labels.md` 与文档导航未并入后者；
   - `setup-yss-harness` 仍保留过时的“补装 `implement`”提示，`tutorial-spec.md` 基线仍停留在 CLI 3.8.0；
   - `bundle-profile.json` 声明 `README.md` 为 `user-owned`，但 CLI 实际将其按 `managed-customizable` 处理（在文档中显式提示风险，避免直接把地图塞进 `README.md` 引发升级双边冲突）。

---

## 2. 已确认决策摘要（`/grilling` 收敛结论）

| 题号 | 决策主题 | 最终选定方案 | 已否决项 |
|---|---|---|---|
| **Q1** | Home 核心定位与边界 | **Spec 仓兼任默认路径 + 解耦独立 Home 治理层**：保留 Spec 兼任产品 Home 零破坏兼容，同时允许 Home 独立分区承载跨仓共享资产，并支持纯多仓工程 Home | 仅修补 Spec-Home 现状；彻底拆出独立空壳控制塔仓与 Spec 分离 |
| **Q2** | 技能拆分与旧技能收口 | **新建独立 Home 技能 + `setup-yss-harness` 瘦身 + 抽离共享只读跨仓参考 + 收口 `setup-matt-pocock-skills`** | 保留 `setup-matt-pocock-skills` 不动；不建新技能仅在 `setup-yss-harness` 内部重组 |
| **Q3** | 地图契约与本机绑定 | **双层分离**：收紧共享 `REPOSITORIES.md` 标准契约（对齐 Workbench，补充权限与 Tracker 拓扑）+ 新增可选 gitignored 本机绑定层（`.yss/home-local.json`） | 仅收紧共享契约不加本机层；同步改造 Rust CLI 强推结构化 YAML 路线 B |
| **Q4** | 新技能命名、分发与触发 | 命名为 **`yss-home-repo`**；进入三 Profile（Spec/Backend/Frontend）共有基础协作层默认安装；`invocation_mode: both`（严格限定触发边界，单仓任务零误触） | 仅 `spec` 预装；命名 `yss-product-home` 且仅 `user` 显式调用 |
| **Q5** | 跨仓共享资产硬规则 | ① **Monorepo 复用 Git 根唯一 `CONTEXT.md`**（多独立仓以 Home `CONTEXT.md` 为权威并在巡检时核对子仓漂移）；② **允许 Home 独立区存跨仓系统级 ADR（`docs/adr/`）与跨仓 `llm-wiki`（`wiki/`）**，与业务 Spec 分区隔离；③ **标准化子仓反向 Home 指针** | 禁止 Home 存跨仓 ADR；放宽允许 Monorepo 嵌套多个 `CONTEXT.md` |
| **Q6** | 周边技能联动范围 | **一次性全量打通**：核心闭环 + 全部周边技能（`yss-research`、`llm-wiki`、`triage`、`code-review`、`diagnosing-bugs`、`yss-deliver-pr-mr`、`retro`、`yss-help`、`domain-modeling`）轻量挂载共享只读跨仓参考 | 分两期推进 |
| **Q7** | `setup-matt-pocock-skills` 收口 | **正式退役**：独有能力合入 `setup-yss-harness`，删除原目录与平台副本，在三份 `bundle-profile.json` 注册 `retiredSkills` 指向 `setup-yss-harness` | 保留极薄转发壳 |
| **Q8** | 下一步授权范围 | **先落正式设计方案（本文），待确认后再实施代码与技能改动**（不含提交、推送与 CLI 发版） | 未审设计直接改全仓；仅口头收尾 |

### 关键场景反例与显式留白
- **防误触反例**：在单仓 Backend 执行“修一个 NPE”或“给订单加字段”，绝对不触发 `yss-home-repo`，也不要求先建立 `REPOSITORIES.md`。
- **业务纯净反例**：在 Home 仓执行“编写客户导入 Spec / 确认 Spec”，严禁在 Spec 正文中推导单服务 DDL/API/实现切片；跨仓系统级 ADR 仅在存在真正跨多仓、难逆转、有真实取舍的系统级决策且获用户授权时才记录于 `docs/adr/`。
- **自动写/克隆反例**：新人本机缺关联仓、子仓缺反向指针或体检发现漂移时，只报告事实与建议操作表，未获对应授权绝不自动 `git clone`、改写子仓或同步 Bundle。
- **显式延期/不纳入本轮范围**：不修改 `yss-cli` Rust 源码（`README.md` 所有权差异和 CLI 原生 `yss home` 命令列为独立 CLI 侧演进项）；不引入新的 `home` Profile；不建立中央任务调度器或强制流程门禁。

---

## 3. 整体分层架构

```mermaid
flowchart TD
    subgraph Infra["工具链与单仓底座层（setup-yss-harness）"]
        A1["CLI 安装 / 升级 / 校验"]
        A2["受管项目 init / attach / sync / ensure / doctor / recover"]
        A3["工程脚手架 scaffold ddd / mvc / frontend"]
        A4["单仓 Git / Remote / Tracker / Triage 标签接入"]
        A5["宿主发现与兼容诊断 host-compatibility.md"]
    end

    subgraph HomeGov["多仓 Home 拓扑治理层（新增：yss-home-repo）"]
        B1["4 轮安全盘点与建 Home（对齐 Matt 模式）"]
        B2["REPOSITORIES.md 标准契约维护（对齐 Workbench）"]
        B3["个人本机绑定 .yss/home-local.json 与冷启动引导"]
        B4["多仓健康与漂移体检（Health & Drift Audit）"]
        B5["双向导航与跨仓共享区治理（CONTEXT / 跨仓 ADR / Wiki / Tracker 拓扑）"]
    end

    subgraph SharedNav["共享只读跨仓层（新增：.template-spec/agents/home-repo-navigation.md）"]
        C1["多仓定位优先级（显式路径 -> 本机绑定 -> 地图 -> 有限查找）"]
        C2["Git 身份 / 多 Worktree 消歧与只读权限边界"]
        C3["跨仓同名技能防错护栏（目标仓收据与有效 SKILL.md 核对）"]
    end

    subgraph Consumers["业务与研发执行层（按需轻量引用 SharedNav）"]
        D1["implement（多仓写入、并行与集成）"]
        D2["yss-research / llm-wiki（跨仓只读取证与全景知识）"]
        D3["triage / code-review / diagnosing-bugs（跨仓分诊、联审与联调排障）"]
        D4["yss-deliver-pr-mr / retro / yss-help / domain-modeling"]
    end

    Infra -. "完整初始化含 Home 关系时衔接" .-> HomeGov
    HomeGov -- "维护地图契约与本机绑定" --> SharedNav
    SharedNav -- "复用 host-compatibility.md" --> A5
    Consumers -- "只读定位与防错护栏" --> SharedNav
```

**三层职责硬边界**：
1. **`setup-yss-harness`（单仓 & 工具链运维）**：管“单个仓库怎么装好 CLI、技能、脚手架、Git、Tracker、Triage 标签，以及怎么修同步冲突与宿主发现”。**不再承担** `REPOSITORIES.md` 建图、多仓盘点与 Home 演进。
2. **`yss-home-repo`（多仓 Home 治理）**：管“多个仓库如何组成 Home、地图怎么符合 Workbench 契约、本机怎么绑定和冷启动、子仓怎么反向指回 Home、多仓关系/技能版本/词汇表有没有漂移”。**不替代** CLI 装升级，不替代单仓研发实现。
3. **`.template-spec/agents/home-repo-navigation.md`（共享只读消费契约）**：所有技能从 Home 进入关联仓时共用的一份薄参考，**无副作用、纯方法契约**，彻底解决“只有 `implement` 懂 Home”的孤岛问题。

---

## 4. 新技能 `yss-home-repo` 详细设计

### 4.1 技能元数据与分发位置
- **路径**：`.agents/skills/yss-home-repo/`
- **Frontmatter**：
  ```yaml
  ---
  name: yss-home-repo
  description: 组建、配置与巡检产品或工程 Home Repo：盘点关联仓、维护对齐工作台的 REPOSITORIES.md 与双向导航、管理本机工作区绑定、引导新人冷启动及排查多仓漂移。
  ---
  ```
- **宿主菜单元数据**（`agents/openai.yaml`）：
  ```yaml
  interface:
    display_name: "管理 Home Repo 与多仓关系"
    short_description: "组建产品/工程 Home、维护仓库地图、本机绑定与多仓漂移巡检"
  ```
- **注册表与调用策略**：
  - `layer: core`，`instance_default_discoverable: true`，进入 Spec / Backend / Frontend 三个 Profile 的默认基础协作层（共有基础技能由 7 项增至 8 项）。
  - `invocation_mode: both`，严格声明触发与排除条件：
    - **触发**：用户明确要求组建/初始化 Home、盘点本地关联仓、创建或更新 `REPOSITORIES.md`、增删改/退役关联子仓、配置子仓反向 Home 指针、建立/刷新本机绑定、检查多仓漂移或冷启动检出引导。
    - **排除**：普通单仓编码/修复、纯业务规格起草、单仓 CLI 升级与冲突恢复、仅只读查源码（直接走共享只读参考，无需触发 Home 治理写入）。

### 4.2 目录结构
```text
.agents/skills/yss-home-repo/
├── SKILL.md                            # 精炼总路由（意图分流表 + 核心硬边界 + 按需参考）
├── agents/
│   └── openai.yaml                     # 菜单短描述
└── references/
    ├── bootstrap-inventory.md          # 4 轮安全盘点建 Home 与新人冷启动引导
    ├── repositories-contract.md        # REPOSITORIES.md 标准契约（对齐 Workbench）、权限级、Tracker 拓扑与子仓反向指针
    ├── local-binding.md                # 个人本机绑定 .yss/home-local.json 规范、防泄密与 Workbench 互认
    └── health-audit.md                 # 多仓健康与漂移体检（7 项只读核查与最小修复建议）
```

### 4.3 五大核心能力设计

#### 能力 1：4 轮安全盘点建 Home（`references/bootstrap-inventory.md`）
直接吸收 Matt Pocock 原版 Home Repo 搭建最安全的核心设计，适配 YSS 多仓/Monorepo 现实：
1. **Round 1 — 盘点关联仓（只读）**：在用户指定路径或有限已知父目录中扫描候选 Git 仓与子路径（跳过 `node_modules`、`target`、构建产物、虚拟环境），核实每个候选的真实 Git 根、去凭据 remote URL（标注 `origin` 及其他 remote）、分支/worktree/子模块状态、Profile 与 `.yss/project.json` 收据状态、已有 `AGENTS.md`/`CLAUDE.md`/`README.md` 与 `issue-tracker.md`。
2. **Round 2 — 盘点散落共享资产（只读）**：识别散落在各仓的共享术语（`CONTEXT.md`）、跨仓 ADR、共享知识文档、重复自建技能、已有仓库索引及既有 Tracker 配置，区分“应留本仓的工程专属内容”与“适合上收或指针化的共享内容”。
3. **Round 3 — 呈现决策表并停下等审批**：输出结构化决策表（仓库/资产 → 当前位置 → 建议角色与权限级 → 拟采取动作：迁入 Home / 保留本仓并建地图指针 / 补齐子仓反向指针 / 标为只读参考 / 暂不动），明确标出 Monorepo `CONTEXT.md` 归属与 Tracker 拓扑（集中式 vs 分布式）。**获批前零文件写入、零移动、零删除。**
4. **Round 4 — 获批后安全落地与回读**：
   - 创建或增量更新 `REPOSITORIES.md`（优先沿用已有等价地图，不造第二份并行索引；若项目曾把地图放在 `README.md` 且受 `sync` 冲突风险影响，给出迁移建议由用户决定）；
   - 在 Home 根 `AGENTS.md`（或已有导航段）建立指向 `REPOSITORIES.md` 的引用；
   - 仅在已获子仓写入授权时，为关联子仓补齐轻量标准化「上游 Home 指针」；
   - 在已确认 `.gitignore` 忽略的前提下，按需生成/更新本机 `.yss/home-local.json`；
   - 回读所有写入结果并说明未写入或无权限项。

#### 能力 2：`REPOSITORIES.md` 标准契约（`references/repositories-contract.md`）
正式结束“自由手写 vs Workbench 隐式强解析”的撕裂，保持 Markdown 人类可读，同时收紧机器友好契约：

1. **标准仓库表头（兼容 Workbench 导入字段映射并显式扩展治理维度）**：

| 工程标识 | 职责 | 托管与权限 | Git 身份与子路径 | 资料入口 | Tracker 入口 | 关联 | 查找提示（可选） |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `product/home` | 产品 Home（业务规格、原型与跨仓共享区） | `managed-yss (spec)` | `https://git.example.com/org/product-home.git`，子路径：`.` | `AGENTS.md`、`CONTEXT.md`、`docs/spec/`、`docs/adr/` | `.template-spec/agents/issue-tracker.md` | 业务上游与默认跨仓入口 | `product-home` |
| `product/customer-api` | 客户后端服务 | `managed-yss (backend)` | `https://git.example.com/org/customer-api.git`，子路径：`.` | `AGENTS.md`、OpenAPI 契约、`.agents/skills/` | 沿用 Home 集中 Tracker（或本仓配置） | 供 Web / 小程序调用 | `customer-api` |
| `product/web` | Web 管理端 | `managed-yss (frontend)` | `https://git.example.com/org/product-web.git`，子路径：`.` | `AGENTS.md`、接口消费层、`.agents/skills/` | 同上 | 消费 `product/customer-api` | `product-web` |
| `legacy/auth-sdk` | 存量认证参考库 | `read-only-ref` | `https://git.example.com/org/auth-sdk.git`，子路径：`.` | `README.md` | 无 | 仅只读参考，禁止写入 | `auth-sdk` |

2. **关键契约硬规则**：
   - **Git 身份与子路径**：一律填写不含凭据的已核实远程地址，并以 `子路径：` + 反引号包裹仓内相对路径（Git 根用 `.`），与 Workbench 绑定检查严格一致；若检出目录的默认 remote 名非 `origin`，在备注注明并提示与当前 Workbench `origin` 校验的差异。无远程时显式写“无远程（本地仓）”，不编造 URL。
   - **托管与权限级别（标准化枚举）**：
     - `managed-yss (<profile>)`：受 YSS CLI 管理的工程，可按收据体检与同步；
     - `external-unmanaged`：非 YSS 托管但属于产品可写范围的异构仓（如小程序、iOS/Android、Helm/运维仓、契约仓），遵循目标仓自有规则，不强装 YSS；
     - `read-only-ref`：只读参考仓（上游平台、历史旧系统），任何跨仓任务均不得自动纳入写入范围。
   - **产品级 Tracker 拓扑声明（新增固定小节 `## 协作与共享区约定`）**：
     - 显式声明本产品 Tracker 模式：`集中式`（统一挂在指定仓，如 Home 仓或总项目）或 `分布式`（业务父票在 Home、工程票在各自子仓），以及各仓配置入口指针（不复制动态凭据或任务状态），彻底消除 `grilling` / `triage` / `to-tickets` 在多仓下“搜哪边 Issues”的歧义。
     - 显式声明 Home 的共享资产位置：业务词汇（Monorepo 根 `CONTEXT.md` 或 Home `CONTEXT.md`）、跨仓 ADR（`docs/adr/`，若启用）、跨仓知识库（`wiki/`，若启用）。
   - **纯多仓工程 Home 兼容**：首行标识可为纯工程 Home（如 `managed-yss (backend)` 或 `managed-yss (frontend)`，无 `docs/spec/` 时自然省略），无需强行切 `spec` Profile。

3. **标准化子仓反向 Home 指针**：
   - 获授权写入子仓时，在子仓 `AGENTS.md`（若受管定制敏感则写入其 `README.md` 并在 `AGENTS.md` 引用）增加一段极简固定块，**只记稳定 Git 身份与子路径，绝不写个人绝对路径**：
     ```markdown
     ## 上游 Home
     - 产品/工作空间 Home：`product/home`（`https://git.example.com/org/product-home.git`，子路径：`.`）
     - 仓库地图：`REPOSITORIES.md`（跨仓上下文、全局词汇与多仓协作按需回溯，不自动扩大本仓写入授权）
     ```

#### 能力 3：个人本机绑定层与冷启动引导（`references/local-binding.md`）
- **定位**：弥补“共享地图不能写本机路径”与“普通终端/IDE 会话每次重寻址”之间的空白，同时不制造另一套冲突状态。
- **文件位置与防泄密硬约束**：
  - 默认路径：Home 安装根下的 `.yss/home-local.json`（受各 Profile `.gitignore` 中 `/.yss/home-local.json` 规则保护）。
  - **写前必检**：写入前必须执行 `git -C <homeRoot> check-ignore -q .yss/home-local.json` 确认已被忽略；若未被忽略，先在授权内增量补齐 `.gitignore` 规则（保留全部既有定制），拒绝将其暴露为未忽略待提交文件。
- **最小结构（Schema v1）**：
  ```json
  {
    "schemaVersion": 1,
    "mapPath": "REPOSITORIES.md",
    "updatedAt": "2026-12-02T17:40:00+08:00",
    "source": "agent-verified",
    "entries": {
      "product/customer-api": {
        "localPath": "/abs/path/to/customer-api",
        "gitTopLevel": "/abs/path/to/customer-api",
        "remoteUrl": "https://git.example.com/org/customer-api.git",
        "remoteName": "origin",
        "subpath": ".",
        "lastVerifiedAt": "2026-12-02T17:40:00+08:00"
      }
    }
  }
  ```
- **互认与防过期原则**：
  - `.yss/home-local.json` **仅是快速候选缓存，不是绝对权威**；任何技能消费它时，写入前都必须用 `git -C "$localPath" rev-parse --show-toplevel` 与 remote 快速核验身份是否仍匹配，若失效/挪目录则标记漂移并回退重新定位。
  - 若当前机器已配置 Workbench 产品 Home 绑定，可先核对 Workbench 既有绑定并与 `.yss/home-local.json` 对齐，避免两处路径口径分裂；但不强依赖安装或运行 Workbench。
- **新人冷启动引导**：新成员 clone Home 后调用 `yss-home-repo`（如“帮我初始化本机关联仓”），Agent 读取 `REPOSITORIES.md` → 扫描本机已有目录并绑定已有仓 → 列出缺失仓清单（含目标建议父目录与无凭据 clone 地址）→ **仅在用户明确授权后**执行按需 `git clone` 并写入本机绑定（严禁未经授权自动全量克隆）。

#### 能力 4：多仓健康与漂移体检（`references/health-audit.md`）
只读体检默认不修改任何文件，逐仓产出分严重级的体检报告与最小修复动作建议：
1. **地图契约合规性**：表头、无凭据远程 URL、`子路径：` 反引号格式、重复工程标识、托管/权限级别及 Tracker 拓扑完整性（校验能否无损导入 Workbench）。
2. **本机绑定与 Git 身份漂移**：对比 `.yss/home-local.json` / 实际检出目录与 `REPOSITORIES.md`，识别目录缺失、remote URL 变更、非 `origin` remote 差异、子路径越界、多 worktree 未消歧或 detached HEAD。
3. **双向导航完整性**：检查各可写关联仓是否存在回指当前 Home 的有效上游指针，识别断链或旧远程地址。
4. **受管子仓 YSS 收据与 Bundle 一致性**：对 `managed-yss` 子仓只读运行 `yss doctor --root <子仓> --json`（CLI 可用时），汇总各仓 Profile、Bundle 版本/来源分裂、未完成事务（`pending`/`cleanupPending`）或受管文件冲突。
5. **资料入口可达性**：核对地图「资料入口」列中指向的 `AGENTS.md`、`CONTEXT.md`、`issue-tracker.md`、OpenAPI 等关键路径是否真实存在。
6. **跨仓 `CONTEXT.md` 与共享资产一致性**：检查 Monorepo 是否违规出现嵌套 `CONTEXT.md`；多独立仓时抽查子仓 `CONTEXT.md` 核心术语是否与 Home 权威词汇表明显冲突或过期（只标差异，不自动覆盖）。
7. **`.gitignore` 保护检查**：核实 Home 及受管子仓是否已忽略 `/.yss/lock`、`/.yss/transactions/`、`/.yss/home-local.json`，且未误忽略 `.yss/project.json` 或 `.agents/skills/`。

#### 能力 5：Home 内分区与跨仓共享资产边界
在 Home 仓中明确区分两类区域，写入各入口模板与 `yss-home-repo` 契约：
- **业务规格区**（`docs/spec/`、`prototypes/`，仅 Spec 型 Home 使用）：严格保持业务纯净，只交付业务规格、高保真交互原型与交互说明，**绝不**推导物理库表、DDL、生产 API 或实现切片。
- **跨仓协作共享区**（Spec 型与纯工程型 Home 均可使用）：
  - `REPOSITORIES.md`：产品/系统多仓拓扑与契约导航；
  - `CONTEXT.md`：业务权威词汇表（Monorepo 时统一复用 Git 根唯一 `CONTEXT.md`，Home 在地图直接指向它；多独立仓时以 Home 根 `CONTEXT.md` 为产品级权威，子仓保留自身根词汇表并由巡检核对分歧）；
  - `docs/adr/`（按需，遵循 `domain-modeling` 的三条件严控原则）：仅存放影响多个仓库的**系统级/跨仓架构决策**（如统一认证、跨服务事件契约原则、全局错误码规范），单服务内部架构 ADR 仍留在对应工程仓；
  - `wiki/`（按需，由 `llm-wiki` 维护）：沉淀跨仓系统全景、调用拓扑与调研综合，强制标注来源仓标识、commit/工作树状态与读取日期。

---

## 5. 共享只读跨仓参考设计（`.template-spec/agents/home-repo-navigation.md`）

为彻底终结“跨仓逻辑被锁死在 `implement/references/repository-scope.md`”的现状，新增一份精炼的共享只读参考，由三个 Profile 的 `project` 与 `skills` 安装模式统一分发：

### 核心内容（控制在 ~80 行以内，高信噪比）
1. **只读多仓定位优先级**：
   1. 本次用户显式提供的绝对/相对路径或任务链接；
   2. 本机绑定缓存（Home 根 `.yss/home-local.json` 或已核实的 Workbench 绑定）→ 必须用 `git rev-parse` 与 remote 复核有效性；
   3. 共享仓库地图（默认 `REPOSITORIES.md` 或已有 README 索引）+ 有限父目录候选查找（不扫描全盘）；
   4. 多 checkout / 多 worktree 无法按当前任务消歧时，只读调查可说明候选并有限查看，**写入前必须暂停并向用户确认唯一目标**。
2. **权限级别强制约束**：
   - 读取 `REPOSITORIES.md` 的「托管与权限」列：`read-only-ref` 永远只读；非目标仓绝不因列在地图中就自动纳入修改；单仓清晰小任务不强迫先读地图或补建 Home。
3. **跨仓同名技能防错护栏（重点修复 2026-11-15 验证报告实测缺陷）**：
   - 切 shell `cwd` 或 `--add-dir` **绝不等于**宿主重新加载了目标仓 `AGENTS.md` 或技能；
   - 进入目标工程承担专业任务前，**必须按顺序执行 3 步自检**：
     1. 显式读取目标工程 `AGENTS.md` 及适用于修改路径的局部规则；
     2. 核对目标工程 `.yss/project.json`（若受管）及 `.agents/skills/` 中对应技能的有效路径，**严禁将 Home 的 Spec 版同名技能（`implement`/`to-tickets`/`to-spec`/`yss-analyze-business`/`triage`）或宿主全局旧副本冒充 Backend/Frontend 工程版**；
     3. 在交付/交接摘要中，**当存在跨仓切换或同名技能时，显式记录实际采用的技能路径与目标工程工作树**；宿主发现细节回链 `.agents/skills/setup-yss-harness/references/host-compatibility.md`。
4. **跨仓输入版本与只读边界**：
   - 引用外仓事实或代码时注明“工程标识 + 路径 + commit（或未提交工作树状态及读取时点）”；
   - 缺失 checkout、无权限或仅能读旧版时如实说明缺口，绝不静默降级到错误副本。

---

## 6. `setup-yss-harness` 瘦身与 `setup-matt-pocock-skills` 退役方案

### 6.1 职责切割对照

| 原有模块 | 现状位置 | 改造去向 | 说明 |
|---|---|---|---|
| CLI 安装/升级、受管项目 `init/attach/sync/ensure`、`doctor/recover`、独立技能、脚手架 `scaffold` | `setup-yss-harness/SKILL.md` | **保留在 `setup-yss-harness`** | 核心主业，删除过时的“补装 `implement`”历史补丁文案 |
| 单仓 Git / Remote / Issue Tracker 配置 | `setup-yss-harness/references/project-onboarding.md` | **保留在 `setup-yss-harness`**，并吸收 `setup-matt-pocock-skills` 独有资产 | 迁入 `triage-labels.md` 默认标签表、GitHub/GitLab/Local 平台细节参考及 `AGENTS.md` 最小业务文档导航写入规则；涉及 Home 多仓关系时改为一行引导衔接 `yss-home-repo` |
| 宿主发现与跨工程技能诊断 | `setup-yss-harness/references/host-compatibility.md` | **保留在 `setup-yss-harness`** | 属 CLI/宿主工具层诊断，供 `yss-help`、`yss-home-repo`、`home-repo-navigation.md` 共同引用 |
| 团队共享快照、`.gitignore` 保护、新 clone 恢复 | `setup-yss-harness/references/project-portability.md` | **拆分瘦身**：单仓快照/`.gitignore`/新 clone 恢复留在 `project-portability.md`（新增 `/.yss/home-local.json` 忽略规则）；其中「从 Home 选择工程技能」与「在多个工程间续办」精简收口，回链 `home-repo-navigation.md` 与 `yss-home-repo` | 消除同内容在 `setup` 与 `implement` 间重复堆叠 |
| 「配置产品 Home」段 + `repositories-template.md` | `setup-yss-harness` | **完整迁出至 `yss-home-repo`** | `setup-yss-harness` 中仅留 1 行分流指引：“组建、维护产品/工程 Home 关系与多仓体检使用 `yss-home-repo`” |
| 兼容技能 `setup-matt-pocock-skills` | `.agents/skills/setup-matt-pocock-skills/` | **正式退役** | 删除 `.agents/skills/setup-matt-pocock-skills/`、`.claude/skills/setup-matt-pocock-skills`、`.workbuddy/skills/setup-matt-pocock-skills/` 及各 Profile 副本；三份 `bundle-profile.json` 的 `retiredSkills` 新增 `setup-matt-pocock-skills -> ["setup-yss-harness"]`；更新 `yss-skill-registry.yaml`、`profile-skills.md`、`skills-lock.json` |

---

## 7. 全仓周边技能、入口模板与配置联动矩阵

所有周边技能均采用**轻量按需挂载**原则（每个技能仅增改数行指向 `.template-spec/agents/home-repo-navigation.md`，不复制大段跨仓规则）：

| 目标文件 | 改动要点 |
|---|---|
| [implement/SKILL.md](../../.agents/skills/implement/SKILL.md) + [repository-scope.md](../../.agents/skills/implement/references/repository-scope.md) + [Backend implement](../../profiles/backend/.agents/skills/implement/SKILL.md) | 复用 `.template-spec/agents/home-repo-navigation.md` 完成只读定位、本机绑定读取与同名技能自检，`repository-scope.md` 聚焦“写入前核对、子模块/分支写保护、多仓并行分工与集成交付”，消除重复文本 |
| [yss-research/SKILL.md](../../.agents/skills/yss-research/SKILL.md) | 补充：从 Home 调查业务现状或源码/Git 历史时，按 `.template-spec/agents/home-repo-navigation.md` 定位关联实现仓（支持只读子 Agent 跨仓取证，标注仓标识与版本） |
| [llm-wiki/SKILL.md](../../.agents/skills/llm-wiki/SKILL.md) | 补充：在 Home 仓维护跨仓知识库时，遵循 `.template-spec/agents/home-repo-navigation.md` 定位来源仓，页面溯源记录“工程标识 + 路径 + commit/读取时点”，巡检支持识别跨仓来源漂移 |
| [triage/SKILL.md](../../.agents/skills/triage/SKILL.md) | 补充：从 Home 分诊 Issue/外部 PR 时，先读 `REPOSITORIES.md` 的 Tracker 拓扑与 `.template-spec/agents/home-repo-navigation.md`，跨仓查冗余实现或复现边界，避免在单仓盲搜 |
| [code-review/SKILL.md](../../.agents/skills/code-review/SKILL.md) | 补充：从 Home 审查跨仓联立改动/PR/MR（如 API + Web）时，按 `.template-spec/agents/home-repo-navigation.md` 逐仓核对真实基线、差异与目标仓规范，分别报告各仓缺陷与跨仓契约缺口 |
| [diagnosing-bugs/SKILL.md](../../.agents/skills/diagnosing-bugs/SKILL.md) | 补充：从 Home 排查跨端/跨服务缺陷时，按 `.template-spec/agents/home-repo-navigation.md` 沿真实调用链定位上下游仓源码与日志，保持未授权关联仓只读 |
| [yss-deliver-pr-mr/SKILL.md](../../.agents/skills/yss-deliver-pr-mr/SKILL.md) | 补充：多仓协同交付时，按 `REPOSITORIES.md` 核对各承载仓目标、权限级与独立 PR/MR 关联（互链彼此 URL 与依赖顺序），不混淆承载仓授权 |
| [retro/SKILL.md](../../.agents/skills/retro/SKILL.md) + [pr-and-retro.md](../../.agents/skills/yss-write-docs/references/pr-and-retro.md) | 补充：跨仓会话复盘发现的导航缺失、地图过期、反向指针断链或技能误选问题，最小改进建议明确落点为 Home `REPOSITORIES.md` / `AGENTS.md`（交由 `yss-home-repo` 治理）或目标子仓规则，打通 Matt 式自我进化飞轮 |
| [yss-build-spec/SKILL.md](../../.agents/skills/yss-build-spec/SKILL.md) + [spec-handoff.md](../../.agents/skills/yss-build-spec/references/spec-handoff.md) | 补充：处于 Home Repo 时，交接提示词默认留在 Home 仓新开会话执行（仅在发给他人子仓、沙箱受限或用户要求时切子仓版）；多仓按契约依赖有序分段；内嵌轻量跨仓护栏（衔接 `.template-spec/agents/home-repo-navigation.md`）；未获两项确认时终点限定只读方案/契约草案，定稿后升级为实现与验证 |
| [yss-help/SKILL.md](../../.agents/skills/yss-help/SKILL.md) + [handoff-and-recovery.md](../../.agents/skills/yss-help/references/handoff-and-recovery.md) | 在「意图分流」与「高频口语消歧」新增 Home 治理场景（组建 Home、更新地图/子仓、漂移体检、冷启动绑定 → 推荐 `yss-home-repo`），与 CLI 安装/冲突排障（→ `setup-yss-harness`）清晰分流；在跨会话提示词参考中同步区分「Home Repo 跨仓发起（默认）」与「子仓独立会话发起（例外）」 |
| [domain-modeling/SKILL.md](../../.agents/skills/domain-modeling/SKILL.md) + [CONTEXT-FORMAT.md](../../.agents/skills/domain-modeling/CONTEXT-FORMAT.md) | 明确 Monorepo 复用 Git 根唯一 `CONTEXT.md`（Home 指向根文件不嵌套）；多独立仓以 Home 根 `CONTEXT.md` 为产品级权威、子仓保留本仓根文件并在巡检时核对分歧；明确跨仓系统级 ADR 归属 Home `docs/adr/`（遵循三条件严控原则） |
| 6 份入口模板（`spec/backend/frontend` × `project/skills`）+ 3 份 README 模板 | 更新默认基础技能数（Spec 21→22，Backend 44→45，Frontend +1）；Spec 入口明确“业务规格区 vs 跨仓共享区”分治；Backend/Frontend 入口支持纯工程 Home 与标准化反向 Home 指针；README 中提示 `REPOSITORIES.md` 优先于手改受管 `README.md` 存地图（规避 CLI `managed-customizable` 冲突） |
| 3 份 `.gitignore`（根、`profiles/backend/`、`profiles/frontend/`） | 在 `# YSS local runtime` 下新增 `/.yss/home-local.json` |
| 分发与元数据清单 | 同步 3 份 `bundle-profile.json`（默认技能、共享 `home-repo-navigation.md` 分发、`retiredSkills`、`skillReferences`）、`.template-spec/agents/yss-skill-registry.yaml`、3 份 `profile-skills.md`、`skills-lock.json`、3 份 `yss-public-skills.json`、`.claude/skills/` 软链、`.workbuddy/skills/` 全量副本、`.template-spec/agents/matt-skills-adaptation.md` 及 `tutorial-spec.md` 基线修订 |

---

## 8. 实施步骤与验证验收标准

待你确认本设计后，按以下顺序实施并在隔离环境完成验证：

1. **核心技能与共享参考落盘**：创建 `.agents/skills/yss-home-repo/` 完整目录与 `.template-spec/agents/home-repo-navigation.md`；瘦身 `setup-yss-harness`（吸收 `setup-matt-pocock-skills` 独有资产并移除 Home 配置段）；删除 `setup-matt-pocock-skills`。
2. **周边技能、入口模板与 `.gitignore` 联动更新**：按第 7 节矩阵完成全部技能、入口、`CONTEXT-FORMAT.md` 及 `.gitignore` 精确修改。
3. **分发清单与平台副本全量同步**：更新三份 `bundle-profile.json`、`yss-skill-registry.yaml`、三份 `profile-skills.md`、`skills-lock.json`、`yss-public-skills.json`、`.claude/skills/`、`.workbuddy/skills/` 与各 Profile 有效树哈希（按 [skills-maintenance.md](../agents/skills-maintenance.md) 规则计算，仅重算受影响技能）。
4. **静态一致性与隔离场景验证**：
   - **静态核对**：三份 `bundle-profile.json` 合法 JSON、所有引用路径可达无断链、`.workbuddy` 副本与有效源字节一致、`effectiveHash` 校验一致、`setup-matt-pocock-skills` 无残留非退役引用。
   - **行为与边界核对**（在允许范围内通过隔离验证确认）：
     - 4 轮安全盘点在审批前零写入，审批后生成符合 Workbench 契约的 `REPOSITORIES.md`、子仓反向指针及被 `.gitignore` 保护的 `.yss/home-local.json`；
     - Monorepo 下 `spec/` Home 正确复用 Git 根 `CONTEXT.md`；
     - 多仓漂移体检能准确检出远程变更、断链、缺失反向指针与 `.gitignore` 漏配；
     - `yss-help` 正确区分 Home 治理（`yss-home-repo`）、工具运维（`setup-yss-harness`）及旧名 `setup-matt-pocock-skills` 退役指引；
     - 单仓简单开发请求不误触 `yss-home-repo`，跨仓任务在摘要中明确核对目标仓有效技能路径。
