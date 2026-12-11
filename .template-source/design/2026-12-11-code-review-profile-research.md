# YSS 代码审查 Profile 与 Open Code Review 集成调研

2026 年 12 月 11 日 · 对标 [Open Code Review](https://open-codereview.ai/docs/agent-skill)（`alibaba/open-code-review` `v1.14.11`，Apache-2.0）与 YSS 既有 6 类 Profile / 工作台机制

## 调研基线与核实事实

| 来源 | 采用版本或实测基线 | 核实要点 |
| --- | --- | --- |
| 上游 `alibaba/open-code-review` | Release `v1.14.11`（2026-12-10），许可 Apache-2.0；本机已安装 `ocr v1.14.5`、`git 2.56.1`、`node v24.22.2` | Go 编写的本地确定性 CLI（`ocr`）+ 便携式 Agent Skills（`open-code-review`、`open-code-review-delegate`）+ 多宿主插件清单；强依赖 Git ≥ 2.41，JSON 委托输出需 `ocr >= 1.9.0`；内置 70 份语言/文件规则文档（含 `java.md`、`mapper_dao_xml.md`、`pom_xml.md`、`sql.md`、`ts_js_tsx_jsx.md`、`yaml.md`、`properties.md`，不含独立 `vue.md`） |
| YSS 模板仓（`yss-spec-project-template`） | `v5.26.2`（`f3c1f7a6`） | 已有 6 类工程 Profile：`spec`、`backend`、`frontend`、`test`、`deploy`、`maintain`；共享技能源 `.agents/skills` 已有 `code-review`（含三轴独立输出、YSS 6 模块 DDD/Jackson 3 规范、多仓 Home 导航、L1–L5 对抗实证）；`modern-web-guidance` 提供「薄技能托管 + 按需 CLI + 离线降级」先例；`yss-spec-progress` 提供多宿主非阻断 Hooks 先例 |
| YSS CLI 与工作台（`yss-cli`） | 源码 `v3.26.2`（`a296b42`），本机安装 `3.26.1` | CLI 枚举含 6 类 `Profile`，Bundle 加载校验当前区分 3 类与 6 类；工作台 Bot 角色含 6 类（`custom`/`spec`/`frontend`/`backend`/`test`/`deploy`）；工作台 Pi 运行时以 `--no-builtin-tools --no-extensions` 启动，默认通过受控桥接工具暴露能力，在 `readOnly` 档位裁剪写工具与潜在写扩展；工作台已具备跨 Bot 委派（`delegate_to_bot`）、交付冻结后自动链式核对（`mandate-auto-review`）与远端 MR 监听（`mr_watcher`）底座 |

## Open Code Review 能力拆解与边界

### 1. 两种运行模式互补

- **Delegation 委托模式（`open-code-review-delegate`）**：OCR 端零 LLM、零 API Key，仅通过 `ocr delegate preview --format json` 与 `ocr delegate rule --format json <paths...>` 完成确定性范围解析、自动排除、规则去重分组与覆盖率清单；实际推理复用宿主 Agent / 工作台 Bot 自身模型与订阅额度。
- **Native 原生模式（`open-code-review`）**：由 `ocr` 使用独立配置的 LLM 端点执行多阶段流水线（语义分组 → Plan 风险分析 → 工具调用循环 → 行号重定位 → 误报过滤），额外支持 `--analysis` 行为与影响分析、`ocr scan` 无 diff 全文件扫描、`--resume` 断点续审、`--max-tokens-budget` 预算封顶、SARIF 输出与 `ocr viewer` JSONL 会话回放；宿主 Agent 须逐条核验为 `Reproduced` / `Uncertain`。

### 2. 四层规则优先级与需求上下文

- 优先级链：`--rule` > `<repo>/.opencodereview/rule.json` > `~/.opencodereview/rule.json` > 内嵌 70 份系统默认规则。
- `merge_system_rule: true` 可按文件扩展名保留对应内置语言规则，并在其上叠加组织/项目级强制规则（如 YSS 6 模块 DDD 边界、Jackson 3 线协议、`*.vue` 规则）。
- `--background-file <md>` 上限为原文件 ≤ 1 MiB、清理后 ≤ 8,000 字符（超过 2,000 字符告警），超限直接中止，因此接入完整 Spec 时需提炼受影响 FR/AC 摘要，不得静默截断原文。

### 3. 上游直接套用的 5 处缺口

1. **GitLab MR 缺口**：上游 `scripts/review_pr.py` 硬编码 GitHub 与 `gh` CLI（且要求 `OCR_HOME` 未设置），不支持 YSS 主力使用的 GitLab MR，需由 YSS 侧解析目标分支/ref 后调用 `ocr --from/--to`。
2. **多仓与 YSS 规范缺口**：OCR 以单 Git 仓为工作目录，不感知 `REPOSITORIES.md`、YSS 6 模块 DDD、Jackson 3 线协议、`DESIGN.md` 视觉还原与 Spec 三轴独立输出。
3. **报告结构差异**：OCR 委托模式默认按单一严重度混排并静默丢弃 Low 项，与 YSS「需求与验收 / 工程规范与坏味道 / 界面还原」分轴独立输出冲突。
4. **Pi 运行时插件缺口**：OCR 上游提供 Claude Code / Codex / Cursor / Antigravity / Kimi Code / Copilot CLI / OpenCode 插件清单，但**无 Pi 插件**；而 YSS 工作台 Pi 运行时默认禁用原生通用 Shell，仅放行受控桥接工具，导致 `readOnly` 审查 Bot 若无受控只读 OCR 工具则无法调用本机 `ocr`。
5. **自动化与权限护栏**：GitLab CI `merge_request_event` 每次推送都会触发，需版本锁定、`OCR_NO_UPDATE=1`、Token 预算上限与去重策略防烧额度；GitHub 公开仓自 2026-12-02 起默认拦截 `pull_request_target` 事件，需仓库策略显式放行。

## 关键架构取舍结论（对应 Q1–Q8）

| 议题 | 采纳方案 | 否决备选及原因 |
| --- | --- | --- |
| 入口范围（Q1） | 三端同步：独立 `review` 工程 Profile + 现有 6 类工程按需补装 + 工作台 `review` 只读审查助手 Bot | 仅工程侧或仅 Bot 侧会导致工作区与工作台体验割裂 |
| 审查角色技能粒度（Q2） | 精简核心：`code-review` + `open-code-review-delegate` + `open-code-review` + `yss-home-repo` / `yss-research` / `setup-yss-harness` / `yss-help`；专项维度靠参考与 `rule.json`，语言规范按需补装 | 拆出多套专职审查技能增加上下文与多平台副本维护负担；隐藏 `open-code-review*` 削弱显式二审与全仓扫描入口 |
| OCR 集成方式（Q3） | 薄技能随包托管（保留 Apache-2.0 声明）+ 外部宿主直调本机 `ocr` CLI + 工作台 `readOnly` 受控只读 OCR 能力 | 捆绑 Go 二进制会导致 `yss-cli` 体积暴涨且难追上游发版；工作台不补只读工具会迫使审查 Bot 降级或提权 |
| 缺项与切换（Q4） | 常规缺 `ocr`/离线优雅降级回纯 YSS `code-review` 并显式披露；显式 Native 独立二审缺凭证时停止并询问是否切委托 | 静默切委托会误导期望异构二审的用户；强阻断会卡住内网/未装环境 |
| 口径与 `rule.json`（Q5） | 统一 YSS 三轴主框架 + 吸收 OCR 覆盖率账本与行为影响摘要；`rule.json`（`merge_system_rule: true`，`user-owned`）仅 `review` 工程默认生成，其余 6 类工程按需选用参考模板 | 双口径并存导致团队阅读混乱；给旧工程强写 `rule.json` 会打扰不使用 OCR 的工程 |
| 自动化层级（Q6） | 首版全量覆盖 L1（本地多宿主非阻断 Review Hooks）+ L2（工作台跨 Bot 只读委派 & 冻结链式核对）+ L3（`mr_watcher` 审查草稿 & `yss-spec-autopilot` 验收前预审）+ L4（GitLab CI / GitHub Actions 按需参考模板） | L2/L3 底层能力在工作台已存在，L1/L4 沿用既有非阻断与按需引入模式，边界可控 |
| Bot 权限与职责分离（Q7） | `review` Bot 默认锁定 `readOnly` 只审不改，修复与动态复验交回研发/`test` Bot；手动提权为 `requestEdit` 且当轮明确要求才允许审批修改 | 默认可写会削弱审查者与实现者隔离护栏 |
| 产物形式（Q8） | 交付完整主 Spec 业务规格与验收正文 + 本调研报告，复用现有工作台交互模式，暂不补 UI 原型 | 本次不引入全新视觉页面，正文与验收足以达成共享理解 |
