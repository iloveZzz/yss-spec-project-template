---
name: open-code-review
description: 仅显式要求 OCR 原生独立二审、全文件扫描、SARIF 或会话回放时使用。独立审查不可静默改为宿主自审。
license: Apache-2.0
disable-model-invocation: true
metadata:
  upstream: https://github.com/alibaba/open-code-review
  upstream_version: v1.14.11
  adaptation: yss
---

# Open Code Review（原生独立二审 · YSS 适配）

使用本机 `ocr` CLI 自身配置的独立 LLM 端点执行多阶段审查流水线（语义分组 → Plan 风险分析 → 工具调用循环 → 行号重定位 → 误报过滤），适用于**异构模型交叉二审**、**存量目录全文件扫描（`ocr scan`）**、**SARIF 输出**与 **`ocr viewer` 会话回放**。

> 上游来源：`alibaba/open-code-review`（`v1.14.11`，Apache-2.0，许可正文见同目录 `LICENSE`）。日常复用宿主/Bot 模型的零密钥审查请使用 `open-code-review-delegate`。

## 一、运行通道与缺凭证红线

先区分本地回放、读取已有结果与发起新审查。向独立模型发送代码、规格或日志前，核实目标端点、可发送内容及对应授权。只获本地读取权限时保留在本机，说明独立审查尚未执行。不要把仓库配置或已保存的密钥视为外发授权。

- **外部宿主**：直接调用 `ocr review --audience agent ...` 或 `ocr scan ...`，正常路径不先额外探测 `command -v ocr`。
- **YSS 工作台只读 Bot**：通过工作台受控只读 OCR 工具（`ocr_health`、`ocr_review`）触发；默认禁用未经审批的外部第三方 MCP Server，且不放开工作树写权。
- **缺凭证或连通失败红线（严禁静默切换）**：
  - 若 `ocr review` / `ocr scan` 因未配置 OCR LLM 凭证或连接失败返回非零退出码，**必须立即停止本次原生流程**，向用户说明具体缺口并给出两个明确选择：① 改用当前宿主/Bot 模型执行 `open-code-review-delegate` 委托模式；② 在本机完成 `ocr config provider` / `ocr config model` / `ocr llm test` 后重试。
  - **未经用户明确同意，绝不静默自动切回委托模式**（防止用户误以为已完成异构模型独立复核）。
  - **绝不在对话中索要或写入明文 API Key**。

## 二、调用模式与 `--analysis` 开关规则

| 用户场景 | 命令模式 | `--analysis` 规则 |
| --- | --- | --- |
| 分支对比 / 当前分支相对基线（含 GitLab MR 区间） | `ocr review --audience agent -b "<上下文>" --from <base> [--to <head>] --analysis --format json --output <临时文件>` | **默认开启** |
| 单次提交审查 | `ocr review --audience agent -b "<上下文>" --commit <hash> --analysis --format json --output <临时文件>` | **默认开启** |
| 工作树未提交改动 | `ocr review --audience agent -b "<上下文>" --output <临时文件>` | **禁止附加** |
| 预览 / 断点续审 / SARIF / 显式跳过分析 | `--preview` / `--resume <session-id>` / `--format sarif` | **禁止附加** |
| 无 diff 全文件扫描 | `ocr scan --path <目录或文件> --audience agent --output <临时文件>` | 不适用 |
| 大型评审成本控制 | 追加 `--concurrency 4 --max-tokens-budget <上限>` | 超预算保留已完成组并标 `failed(budget)` |

- **防输出截断**：大评审始终使用 `--output <仓库外临时文件>` 并用文件读取工具完整读回，禁止 `| head` 或 `| tail` 截断，读取完毕后清理临时文件（用户要求保留原始结果时除外）。
- **Spec 背景超限**：`--background-file` 同样受 1 MiB / 清理后 8,000 字符上限约束；超限时提炼精简 FR/AC 摘要至临时文件传入，无法保真提炼则跳过该参数由宿主直读完整 Spec。
- **GitHub PR 策略保护**：使用 GitHub PR 模式要求 `OCR_HOME` 为空；若因配置了外部 MCP 或 PR 改写 Git 过滤元数据触发安全策略停止，如实报告阻塞步骤，**绝不绕过策略停止或擅自回退为未核实分支审查**。GitLab MR 统一走 `--from <base> --to <head>` 分支区间模式。

## 三、宿主强制核验与 YSS 三轴归类

涉及前端时，即使 OCR 无告警，宿主也必须触发 `modern-web-guidance`。按本次改动检索、读取匹配指南并核对实际实现，在工程规范部分注明指南 ID、证据与未核实范围。只读工具受限时如实报告缺口，不扩大权限。

将 OCR 返回的**每一条评论（包括 Low 低严重度项）**都视为待核验主张，由宿主对照真实源码与精确提交逐条复核：

1. **分为 `Reproduced`（已复现/已证实）与 `Uncertain`（待确定）两组**，保留 OCR 原严重度、类别、位置与建议，并与宿主核验证据严格区分；仅当存在具体反证推翻原主张时才从默认清单省略，不能仅因不确定或低严重度就静默丢弃。
2. **统一映射至 YSS 三轴独立结构输出**（`## 需求与验收（Spec）`、`## 工程规范与坏味道（Standards）`、命中 UI 设计输入时的 `## 界面还原`），并附 **文件覆盖率与缺口**（读取 `review_status`、`manifest.coverage` 与 `failed(budget)`）。
3. **联合运行 Analysis**：原样呈现 `analysis` Markdown（不改写或用 `analysis_raw` 替代），区分 `analysis_meta.execution_status` 与 `analysis_meta.declared_completion`；Analysis 失败或跳过不得丢弃 Review 结论。
4. **只读默认**：仅在用户明确要求「审查并修复」且具备写权时，针对已核实（`Reproduced`）缺陷按授权修复；工作台 `readOnly` Bot 保持只读并将修复清单交回研发/`test` Bot。
