# 独立 Agent 改稿实测

2026-12-16 上海时间 · [工作区与交付副本](../README.md) · [题面](inputs/tasks.json) · [三组初稿指纹](inputs/manifest.json) · [会话与构建事件摘录](events.json) · [逐次指标](metrics.json)

## 结论

在已有的合成任务页面上，分别交给独立 Codex 会话追加复核日期、材料费、交付渠道。**增强版三题用时合计 138.194 秒，比普通 Vue 少 29.4%，比上一版 OpenUI 少 45.5%。** 九份交付都通过编译和同一组实际操作。增强版每题仅改表单 Schema 和页面声明，三次均未改 Vue 或 TypeScript。普通 Vue 每题只改一个文件，改动集中在组件代码中。

| 三题合计 | 普通 Vue | 上一版 OpenUI（P0） | 增强版 OpenUI |
|---|---:|---:|---:|
| 从启动到回答完成，秒 | 195.623 | 253.507 | **138.194** |
| 从 turn.started 到完成，秒 | 165.957 | 228.128 | **115.534** |
| 输入 Token（含缓存） | 277,155 | 395,982 | 210,653 |
| 其中命中缓存 | 214,355 | 323,521 | 154,760 |
| 扣除缓存后的输入 | 62,800 | 72,461 | **55,893** |
| 输出 Token | 2,402 | 3,658 | **1,229** |
| 命令次数 | 12 | 16 | 9 |
| 新增行 / 删除行 | 82 / 18 | 141 / 71 | 24 / 9 |
| 修改文件累计次数 / 其中 .vue 与 .ts | 3 / 3 | 13 / 7 | 6 / 0 |
| 首次交付通过浏览器验收 | 3/3 | 3/3 | 3/3 |

输出量相对 Vue 和 P0 分别减少 48.8% 和 66.4%。扣除缓存后的输入仅减少 11.0% 和 22.9%。**多选这题普通 Vue 快 24.744 秒**。增强版虽然改动更少、输出更少，仍耗时 72.852 秒。剔除会话启动后仍是 Vue 更快，无法仅凭日志认定具体原因。三组均无失败命令、补题、人工改产物或验收后返工。样本没有验证返工率降低。

## 九次原始交付

点击会话查看起止、模型、阶段、用量和答复。每行均有独立的源码差异与验收实测值。

| 题目 | 会话 | 秒 | 输出 Token | 增 / 删 | 核对 |
|---|---|---:|---:|---:|---|
| 复核日期 | [Vue](changes/vue-date.json) | 84.352 | 666 | 16 / 6 | [补丁](changes/vue-date.diff) · [回读](changes/vue-date.browser.json) |
| 复核日期 | [P0](changes/p0-date.json) | 48.521 | 747 | 12 / 6 | [补丁](changes/p0-date.diff) · [回读](changes/p0-date.browser.json) |
| 复核日期 | [增强](changes/new-date.json) | 32.804 | 373 | 4 / 3 | [补丁](changes/new-date.diff) · [回读](changes/new-date.browser.json) |
| 材料费 | [Vue](changes/vue-money.json) | 63.163 | 954 | 32 / 6 | [补丁](changes/vue-money.diff) · [回读](changes/vue-money.browser.json) |
| 材料费 | [P0](changes/p0-money.json) | 82.812 | 767 | 24 / 13 | [补丁](changes/p0-money.diff) · [回读](changes/p0-money.browser.json) |
| 材料费 | [增强](changes/new-money.json) | 32.538 | 391 | 4 / 3 | [补丁](changes/new-money.diff) · [回读](changes/new-money.browser.json) |
| 交付渠道 | [Vue](changes/vue-multi.json) | 48.108 | 782 | 34 / 6 | [补丁](changes/vue-multi.diff) · [回读](changes/vue-multi.browser.json) |
| 交付渠道 | [P0](changes/p0-multi.json) | 122.174 | 2,144 | 105 / 52 | [补丁](changes/p0-multi.diff) · [回读](changes/p0-multi.browser.json) |
| 交付渠道 | [增强](changes/new-multi.json) | 72.852 | 465 | 16 / 3 | [补丁](changes/new-multi.diff) · [回读](changes/new-multi.browser.json) |

## 如何比较

1. 三组使用名称、备注、同一条旧任务和相同的基础组件与主题。Vue 用 [直接绑定的组件](inputs/Plain.vue) 和[简短说明](inputs/vue/README.md.txt)。P0 用上一轮交付的开放字段工程及[当时的字段说明](inputs/p0/README.md.txt)。增强组有日期、金额、多选的通用能力和[新版说明](inputs/new/README.md.txt)。初稿逐文件搜索过，均没有三题的具体字段名称。比较包括组件与文档共同带来的收益。题目刻意覆盖新增控件，不能据此推断任意需求的效果。
2. 每个任务从干净的独立临时副本开始，事先离线安装固定依赖，先读本组 README。只发 common 与本题文本，未提供其他组解法。不在同一项目上累积三次修改。顺序为 Vue 日期、P0 日期、P0 金额、Vue 多选、增强日期、Vue 金额、增强多选、P0 多选、增强金额。串行执行，无上下文继承。Codex CLI 0.178.0，Node 26.15.0，pnpm 10.32.1，Vue 3.5.40。会话参数如下。

```sh
codex exec --ignore-user-config --skip-git-repo-check --ephemeral \
  -m gpt-6.3-astra -c 'model_reasoning_effort="medium"' -s workspace-write --json "$prompt"
```

3. 单调时钟从创建 CLI 进程前计到收到 turn.completed 事件。包括会话启动、等待、读写、类型检查、构建与回答。排除准备初稿、安装、进程退出清理和外部复验。first 是第一个 item.started。用量取每次 turn.completed 的 usage，含各轮上下文与缓存，未换算费用。耗时降幅为 1 减去增强组合计除以对应基准合计。差异行不含补丁头。命令计 command_execution，不把 file_change 或命令里的每个子步骤单独计数。
4. 构建后由外部 Chrome 159 在 1360 × 860 打开九份 dist。核对名称、新字段和备注顺序、旧值为空、编辑取消、保存回读、重开清空、名称必填、新增和列表展示。闰日用 2028-02-29，金额用 -1、1.234、0 和 12.3，多选勾邮件与快递再全部取消。每份 .browser.json 关联对应补丁摘要。见[本次浏览器操作](browser-check.cjs.txt)，留档版仅调整本地依赖与输入路径，并将输出改到终端。
5. 每组每题只有一次，缓存与服务等待存在差异。这里衡量已有能力下的单次改稿成本，未计入研发能力、初稿和首次安装成本，没有证明长期回报、复杂业务或真实客户项目上的平均提速。此前[联系人与设备借用双场景](../../2026-12-16-openui-declarative-fields/evidence/results.md)验证了保留草稿的操作路径，计时方式不同，未计入这九次。

## 复核与重建

- 从 [source](../source/) 的独立副本出发，排除 node_modules 和 dist。把 [new 说明](inputs/new/README.md.txt) 存为根 README.md，在副本内对 [new.diff](inputs/new.diff) 运行 `git apply`，得到计时增强组。计时快照未包含后续工作区路由与最终样式，也早于多对象提示键和多选差异摘要调整。
- 从计时增强组另复制一份，替换为 [P0 说明](inputs/p0/README.md.txt)，应用 [p0.diff](inputs/p0.diff) 得到计时 P0。再取一份独立的 P0 副本，根 README.md 和 src/App.vue 换成 Vue 组文件，删除 src/page.oui 与 src/task.form.schema.json，src/kit 仅保留 BusinessList、ClearField、FieldClearButton、RecordFields、RecordPanel 五个 .vue 文件。只在新副本处理。
- 初稿与各题结果已逐个按上述方法重建、逐文件对比。manifest 中单文件取原始字节 SHA-256，工程摘要按相对路径升序，拼接每行「小写摘要、两个空格、路径、LF」再取 SHA-256。每道题单独从对应初稿应用该行补丁，再运行 `pnpm install --frozen-lockfile`、`pnpm typecheck`、`pnpm build`。浏览器回放时将脚本另存为 .cjs，旁边放 changes 及对应会话名的工程目录，在可用 Playwright 和 Chrome 的环境传入会话名。
- 当前交付模板另生成三份 `--fields`，直接应用原始增强补丁，均通过类型检查、构建和浏览器复验。见[日期](replay/new-date.browser.json)、[金额](replay/new-money.browser.json)、[多选](replay/new-multi.browser.json)。这一步未再调用模型，也未改写计时结果。
