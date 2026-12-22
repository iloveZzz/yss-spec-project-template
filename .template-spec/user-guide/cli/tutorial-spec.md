# Spec / Home 项目

Spec 仓承载产品定义、业务规格、原型和交互说明，也是该产品及关联工程的默认会话入口。可以在这里连续提出产品和研发目标。技术方案、源码、构建与验证保存在各实现仓，Agent 在当前会话整合结果。

先运行 `yss version` 和 `yss --help`，核对实际程序与内嵌 Bundle 来源。模板源码继续更新时，项目取得的内容仍由所用程序的内嵌 Bundle 决定。

## 创建或接入 Home

以下命令分别用于新 Home 和已有普通规格仓，按目录现状选择一项。新目录的父目录须已存在，init 也接受已有空目录。

```text
yss init --root ./my-home --profile spec --installation project
yss attach --root ./existing-spec --profile spec --installation project
```

已有受管仓沿原 Profile 和安装范围同步。

```text
yss sync --root ./existing-spec --dry-run
yss sync --root ./existing-spec
yss skills list --root ./existing-spec
```

需要只在当前仓安装 Spec 方法时显式选择 `--installation skills`。CLI 提供安装入口与技能方法，由默认技能 `yss-home-repo` 在任务授权内核实并建立真实 Home 关系与 `REPOSITORIES.md`。

新安装仍默认 project。spec/skills 只按当前仓库职责安装方法，不自动改成 Home。安装成功报告中的 nextSteps 是待核实的后续建议，不能作为 Home 关系已配置的证明。预览不表示安装完成。

## 从 Home 开展工作

向 Agent 提供目标、现有需求、业务词汇和允许修改的工程。Agent 先读相关材料，复用有效成果，缺少关键业务决定时询问。无需登记阶段、编制批准包或通过 CLI 资格门禁才开始。

工程关系优先使用独立根 `REPOSITORIES.md`（由默认技能 `yss-home-repo` 按 4 轮安全盘点、对齐工作台契约并维护双向导航与漂移体检）。地图由项目维护，记录稳定身份、托管与权限级别、Tracker 拓扑、职责与资料入口；个人本机检出路径写入严格 gitignored 的 `.yss/home-local.json` 或本机工作台绑定，不写入共享地图。CLI 安装只提供方法，不会自动填充真实关系。`skills` 安装不要求创建地图或改变项目定位；已有明确工程位置时可直接工作，跨仓只读定位与同名技能自检统一遵循 `.template-spec/agents/home-repo-navigation.md`。

使用现役工作台时，从「项目 → 产品 Home」导入地图并核对本机绑定，再从主导航「AI Agent」发起。在「运行设置」核对参与工程、检出、权限和命令模式。提示地图已变化时，点「重新导入地图」核对并保存绑定。独立核实 Git 身份和检出后，也可用「从已登记工程添加」选入本轮所需工程。[命令参考](command-reference.md#浏览器操作顺序)

例如，“把桌面端保存按钮改成提交”直接进入对应前端工程。“按这份规格调整联系人展示名，完成 API 和 Web 两侧修改”会核查实际调用关系、分工并逐仓验证。“实现移动端的查询功能”但找不到移动端 checkout 时，Agent 先查已知资料，仍缺位置才询问，不猜目录或自动检出所有仓库。只要求分析影响、确认 Spec 或准备交接时保持原范围。

进入工程时会核对 Git 身份与本次工作树，读取目标入口、局部规则及有效技能。多个 checkout 无法按已有任务消歧时，只暂停相关写入。切换 shell 目录不代表目标规则已经自动加载。上游包含未提交修改时明确采用的内容。来源变化只影响对应工作，结果按仓库说明实际修改、检查与剩余事项。

一个产品可以有 Home、客户后端、订单后端、Web、Mobile 和共享 UI。可以是并列独立仓，也可以是同仓的 `spec/`、`services/customer-api/`、`services/order-api/`、`apps/web/` 等不重叠安装根。每个安装根使用一个 Profile，不能在同一收据里叠加 Backend 和 Frontend。父子安装根没有共享锁，不能据此并发修改重叠文件。

例如增加客户查询条件时，Home 先读选定业务规则，再核对客户 API 与实际客户端调用。订单后端不因列在地图里就改动。契约明确后相关前后端可并行，共享契约指定一人维护。API 的权威内容留在后端或契约仓，Home 记录引用。中途规则变化时保留原版本结果，只调整受影响部分。mock、客户端构建、真实联调分别报告，端口或服务属于其他任务时使用独立资源。从原事项恢复输入、工程和剩余依赖时，按原授权核实获准共享的会话与作业信息。[日常工作与规格查阅](daily-and-targets.md#从已有成果续办)

旧项目需先使用包含这些方法的 Bundle，再沿原 Profile 与安装范围 `sync`。查看 `skills list` 和实际文件确认 `implement` 已补齐，同步成功或确认无需同步且缺少时，按实际帮助使用 `skills ensure implement --root <Home目录>`。sync 已报冲突时先处理差异，不用 ensure 绕过。源模板更新不自动改写项目地图或已有 README 事实。入口定制按实际安装记录处理冲突，不强制覆盖，保留已有地图位置及有效授权。

## 维护同一需求的主 Spec

同一需求使用一个主 Spec，交互说明、原型和补充资料从该 Spec 进入。草稿保存后就能查看。生成或更新时，Agent 会在当前聊天澄清关键业务选择，说明影响和建议。能自行查明的事实由 Agent 调查。未决项只阻塞依赖它的范围，其他工作继续，不把一串文末问题当作已经完成。

新需求没有指定位置或已有约定时，文件位置采用首次创建日期、具体需求主题和文档类型。以下以用户批量导入为例。

```text
docs/spec/2026-11-14-user-batch-import/
  2026-11-14-user-batch-import-spec.md
  2026-11-14-user-batch-import-interaction.md
prototypes/2026-11-14-user-batch-import/
```

主题使用具体英文 kebab-case，标题使用中文。确有独立设计说明才新增同前缀 `-design.md`。交互已写入 Spec 时不强拆，已有共享原型继续维护。同需求后续修改沿用日期、文件及编号。独立新范围另建具体主题并关联原规格。同日重名先读内容，不覆盖、不自动加随机后缀。状态和修订留在正文、元数据及 Git，不加 v2/final/已确认后缀。

已有 `docs/spec/user-management/spec.md` 与 `interaction.md` 继续使用，局部修订不会自动改名。确需迁移已登记文件时，先核实原数据目录和 Spec ID、新路径未被启用或停用记录占用。改名并更新正文链接、资源及受影响原型入口后，仅在已核实当前能力可保持同一来源时更新，回读核实仍为原 ID。无法核实则保留原文件与登记。路径变化时重新核对来源与已有决定的适用范围。中途失败修复同一记录，不覆盖并发改动或创建补偿 Spec。

新命名默认值不代表已安装 CLI 具有对应的附件发现/归并能力。未实际验证时只显式登记主路径，通过 `resources` 关联现有产物，并说明兼容性尚未核实。不由帮助中存在同名命令推断其实现版本。

## 工作台查阅与来源同步

使用含 `spec-reader` 的新版 CLI 和同版服务。先核对 `yss workbench --help`，自定义数据目录时在所有 `workbench` 后附加 `--data-dir <绝对路径>`。沿用同一工程、主文件和已登记 ID。工作台未运行时仍能直接读获准的工程原件。

```sh
source=docs/spec/2026-11-14-user-batch-import/2026-11-14-user-batch-import-spec.md
yss workbench local-scan --root . --spec-path "$source" --json
yss workbench query --entity spec --root . --json
yss workbench spec-reader --root . --source "$source" --json
yss workbench clauses --root . --source "$source" --json
```

个人或获准的团队规格有三个阅读入口。“规格”查原文和出处，“需求与验收”对照原有 FR/AC 和场景，“Playbook”按调研、分析、规格、原型、交接、实施、验证、交付查证。八类按需选用，不按先后解锁。不同版本、环境和操作者的结果分别核实。没有证据时只说明未找到或不可读。个人资料不自动分享。

查条款时，将 `yss workbench clauses` 返回的 FR、AC 编号及数量与主稿逐项比对，用每条 AC 的 `frRefs` 核对「对应需求」列。例如 `AC-FORM-03` 引用 `FR-FORM-01、FR-FORM-02` 时，应读出这两条需求。缺项时检查主稿版本、需求与验收是否分节、编号是否重复、是否完整列出已有 FR。不能按尾号补配。

先查原件、样本与已有决定。仍需取舍时，在原会话引用分歧和对照场景，说明影响与建议。收到决定且获准修改后，沿原文修订需求、验收和受影响的交互说明、原型，核对实际变化并注明出处和版本。部分认可只覆盖相应范围。旧稿保留原文，无需录入问题或上报进度。

仅在获准登记来源时运行 `yss workbench register --root . --source "$source" --json`。后续只更新已登记主文件可用 `yss workbench --if-running register --root . --source "$source" --refresh-only --json`。旧配置由工程所有者管理。获准迁移保存同步时，参照 `setup-yss-harness/references/spec-hooks.md`，先核实已启用的宿主再更新。其他命令沿用各自权限。独立作业从原作业入口查看和继续。

## 交付与研发接续

产品需求交付业务规格，按需附高保真交互原型及交互说明。核心操作和状态变化应可操作，纯展示可用高保真静态设计，无 UI 用业务逻辑或状态原型。低保真草稿不单独算完整交付。按风险选择覆盖范围与必要状态，说明查看方法、模拟范围、实际检查与未覆盖项。普通查询和局部修订只处理当前范围。

业务票仅按明确拆票请求组织，不是第四类必交付物。Spec 的 to-tickets 不生成 DDL/索引、生产 API 契约或实现切片。业务概念与有来源的技术约束可表达，原型模拟不构成生产承诺。明确技术设计或开发请求按研发任务承接，不强制切换 profile 或增加审批。

完整 Spec 交付（包括显式调用 `to-spec`）或准备交接时，Agent 会结合实际成果提供交接要点和可复制提示词。也可随时要求“为这份 Spec 生成 Backend 交接提示词”。缺少目标工程或链接时保留占位项，区分当前 Agent 的实际读取结果和接收方访问是否已验证。未指定研发动作时提示接收方先分析，不自动改生产代码。需要通过 PR/MR 以文件变更交付时，明确提出交付请求即可，`yss-deliver-pr-mr` 的调用遵循宿主支持的入口。仅分享提示词或现有链接无需 PR/MR。交接提示不自动传递材料或授权研发、提交、推送和部署。

以下是 Backend 分析提示词示例，使用前替换占位项，并补充实际已知的版本、未决项和验证限制。

```text
请先阅读以下材料和目标工程，分析后端相关业务规则、权限、状态、异常、验收、实现影响及待决问题，暂不修改生产代码。
业务规格使用 [路径或链接及版本]
原型及交互说明使用 [路径或链接、查看方式及版本]
目标后端工程为 [路径或链接]
已知模拟范围、未决项和验证限制为 [实际情况，未知则注明]
原型模拟不视为生产 API 或数据库设计。材料不可访问时说明缺口。
```

## 默认技能

`project` 和 `skills` 默认安装同一组 24 个入口，详见 [Profile 技能地图](../../agents/profile-skills.md#spec默认-24-项)。`yss-home-repo` 负责组建与巡检 Home 多仓关系，`pr` 起草或修改 PR/MR 正文，`retro` 在用户明确要求时复盘 Agent 会话。实际 PR/MR 交付用 `yss-deliver-pr-mr`。研究归 `yss-research`，产品设计与 UI 原型归 `yss-design-ui`，按需使用 `yss-a2ui-prototype` 构建动态交互原型。明确研发请求可用 `implement`，`code-review` 和具体工程技能按需取得。

需要 OpenUI 或要求组合可复用业务组件时，使用 `yss-openui-prototype`（Spec 预装，Frontend 按需补装）。

预装不自动执行显式入口或对外写入。没有 tracker 仍可完成授权草稿。只有截图或未运行原型时，如实说明交互尚未验证，不能宣称完整交付已完成。
