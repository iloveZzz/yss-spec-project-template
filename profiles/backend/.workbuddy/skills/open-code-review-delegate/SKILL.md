---
name: open-code-review-delegate
description: 用本机 ocr 筛选改动、解析规则并统计覆盖，由当前宿主模型只读审查。要求独立模型时改用原生模式。
license: Apache-2.0
metadata:
  upstream: https://github.com/alibaba/open-code-review
  upstream_version: v1.14.11
  adaptation: yss
---

# Open Code Review（委托模式 · YSS 适配）

使用本机 `ocr` CLI 承担确定性工程脚手架（Git 范围解析、排除规则、70 种内置多语言规则与项目 `.opencodereview/rule.json` 叠加），由当前宿主 Agent 或 YSS 工作台 Bot 自身模型完成深度推理与核验。**OCR 端零 LLM 调用、无需配置 OCR API Key**。

> 上游来源：`alibaba/open-code-review`（`v1.14.11`，Apache-2.0，许可正文见同目录 `LICENSE`）。常规 YSS 审查优先经由 `code-review` 协调并复用本技能方法；在工程内已装本技能时无需重复安装上游宿主插件。

## 一、运行通道与前置核对

仅使用当前宿主完成审查。明确要求独立模型、原生扫描、SARIF 或回放时，核对显式 `open-code-review` 入口，不能将本模式的结果称为独立二审。只读场景沿用已有配置，不生成或覆盖工程规则。

- **外部 IDE / CLI 宿主**（Claude Code / Codex / Cursor / Antigravity / WorkBuddy / 终端 Pi）：直接通过终端执行 `ocr delegate ...` 与 `git --no-pager ...`（要求 `git >= 2.41`、`ocr >= 1.9.0` 支持 JSON 输出）。
- **YSS 工作台只读 Bot**：优先调用工作台受控只读 OCR 工具（`ocr_health`、`ocr_delegate_preview`、`ocr_delegate_rule`、`ocr_git_diff`），在 `readOnly` 档位零写权完成，不要求放开通用 Shell 或文件写权。

### 缺项与版本兼容降级（严禁阻断常规审查）

1. **未安装 `ocr`、`git < 2.41` 或离线不可用**：不中止常规审查，立即降级回纯 YSS `code-review`（手动读取 Git diff 与工程规范完成三轴核验），并在报告覆盖率区块明确注明「未使用 OCR」及具体原因与安装指引（`npm install -g @alibaba-group/open-code-review` 或 GitHub Release 静态二进制）。
2. **`ocr < 1.9.0`（`--format json` 报 `unknown flag: --format`）**：仅针对此具体报错移除 `--format json` 改用纯文本输出完成本次委托流程，保留显式 mode/ref/file/rule 信息，**不将文本解析冒充 JSON 或捏造缺失字段**，并在报告末尾提示升级 `ocr`。遇到其他错误直接报告并停止受影响步骤。
3. **绝不因缺凭证转向 `ocr review` 或在对话中索要 API Key**。

## 二、标准委托审查流程

### Step 1：范围预览与覆盖率清单（Preview）

跳过 `ocr llm test` 与 OCR provider 配置，直接预览待审范围：

```sh
ocr delegate preview --format json [--from <ref> [--to <ref>]] [--commit <hash>] [--exclude <patterns>] [--background-file <path>]
```

- 省略范围参数：审查工作树（已暂存、未暂存与未跟踪文件）。
- `--from <ref>` 省略 `--to` 时默认指向 `HEAD`，对比 `merge-base..HEAD`（不含未提交改动）。GitLab MR 或自定义 `OCR_HOME` 场景直接解析目标基线与源提交后以 `--from <base> --to <head>` 调用。
- 记录返回的 `mode`、`from`/`to`/`commit`/`merge_base`、`reviewable_files`（以 `(path, status)` 为唯一条目键，工作树下同路径删后重建可能出现两次）与 `excluded_files`（含排除原因）。

### Step 2：Spec 背景上下文提炼（防超限截断）

需要将关联 Spec 或需求作为 `--background-file` 传入时，遵守 OCR 硬限制（原文件 ≤ 1 MiB，清理后 ≤ 8,000 字符；超过 2,000 字符会告警）：
- 若原 Spec 超限，**严禁静默截断原文件**；应提炼仅含受影响 `FR/AC` 编号与条款、范围及排除项的精简临时 Markdown（建议 ≤ 2,000 字符）保存至仓库外临时目录传入，审查结束后清理临时文件；
- 若无法保真提炼，跳过 `--background-file`，由宿主直接读取完整 Spec 原文完成「需求与验收（Spec）」轴审查。

### Step 3：获取按内容分组的生效规则（Rule）

```sh
ocr delegate rule --format json [--from <ref> [--to <ref>]] [--commit <hash>] <path1> <path2> ...
```

传入 Step 1 的 `reviewable_files` 路径（保持与 Step 1 相同的范围/提交参数）。大变更可分批按组获取。规则按 `--rule` > `<repo>/.opencodereview/rule.json` > `~/.opencodereview/rule.json` > 内嵌 70 份系统默认规则四层解析；项目规则模板与 `merge_system_rule: true` 调试方法见 [分栈规则模板](references/rule-templates.md)。

### Step 4：只读拉取 Diff 与上下文

所有 Git 只读调用固定使用 `git --no-pager` 并关闭外部 diff 与颜色：
- **Range 模式**：`git --no-pager diff --no-ext-diff --no-textconv --no-color <merge_base>..<to> -- "<path>"`
- **Commit 模式**：`git --no-pager show --no-ext-diff --no-textconv --no-color <commit> -- "<path>"`
- **Workspace 模式**：已跟踪文件用 `git --no-pager diff --no-ext-diff --no-textconv --no-color HEAD -- "<path>"`；未跟踪新文件直接读取完整文件内容。
- 超大 diff 可加 `--output="<仓库外绝对临时文件路径>"` 分块读取后删除；若触发单组或总 Token 预算上限，保留已完成组结果，将未审文件显式记为 `skipped` / `failed(budget)`，绝不静默省略。

### Step 5：逐文件核验与 YSS 三轴统一报告

涉及前端时，即使 OCR 无告警，宿主也必须触发 `modern-web-guidance`。按本次改动检索、读取匹配指南并核对实际实现，在工程规范部分注明指南 ID、证据与未核实范围。只读工具受限时如实报告缺口，不扩大权限。

遍历 Step 1 的每一条 `(path, status)`，对照 Step 3 规则组、YSS 工程规范与关联 Spec 核验，逐项记为 `reviewed` 或 `skipped`（附具体跳过原因）。**不得静默丢弃低严重度（Low）发现的核验流程**，仅存在具体反证时才剔除误报。

输出严格遵循 YSS 三轴独立结构（永不跨轴混排或仅给单一跨轴总评级）：
1. `## 需求与验收（Spec）`（对照 FR/AC 与业务预期；无需求依据时明示限制）
2. `## 工程规范与坏味道（Standards）`（融合 OCR 多语言规则、`.opencodereview/rule.json` 与 YSS 架构规范）
3. `## 界面还原`（仅命中相关 UI 设计输入时输出；纯后端改动不输出）
4. `## 审查范围与文件覆盖率`（`total_files`、`reviewed_files`、`skipped_files` 及逐项原因、`coverage_rate`、实际引擎与规则来源、未覆盖限制）
5. `## 行为变更影响`（存在影响既有调用方或用户流程的实质行为变化时单独列出变更前后差异与位置，即使无缺陷也须报告；无实质变化可省略）

## 三、只读边界与延伸参考

- 审查默认严格只读。工作台 `readOnly` Bot 收到「顺手修复」请求时拒绝写盘并输出可执行修复清单交回研发/`test` Bot；外部可写宿主或手动提权至 `requestEdit` 的单聊仅在用户当轮显式要求「审查并修复」时按授权修改已复现缺陷。
- 分技术栈 `.opencodereview/rule.json` 模板与 `ocr rules check` 验证：[分栈规则模板](references/rule-templates.md)。
- GitLab CI / GitHub Actions 无人值守流水线按需 `include` 配方：[CI/CD 审查参考模板](references/ci-templates.md)。
