# 一次声明能减少多少改稿工作

2026-12-16 上海时间 · [返回体验入口](../README.md) · [题面](inputs/tasks.json) · [指标明细](metrics.json) · [会话与构建摘录](events.json)

## 主要结果

**本次验证了修改范围和输出量的减少，未验证端到端提速。** 本版四次只改 `src/task.form.schema.json`，共增加 32 行，无删除。上一版四次都改表单和 .oui，共增删 54 行。普通 Vue 四次都改组件，共增删 146 行。12 份首轮交付全部通过相同浏览器验收，无法据此推断返工率下降。

与普通 Vue 相比，本版总耗时增加 8.2%，输出 Token 减少 53.4%，扣除缓存的输入减少 6.1%。与上一版 OpenUI 相比，本版总耗时增加 13.5%，输出 Token 减少 19.3%，扣除缓存的输入减少 16.2%。

从首个命令开始到最后的检查命令结束，本版比 Vue 少 31.146 秒，比上一版少 9.153 秒。与 Vue 相比，本版首个命令之前多用 28.700 秒，检查结束到回答完成又多用 27.363 秒，最终多用 24.917 秒。等待、模型回复和重试都可能造成波动，现有日志无法区分每一秒的原因。若下一轮目标是缩短交付时间，建议优先保持同等启动与缓存条件，分开记录首个命令之前、修改检查、最终答复三个阶段。

| 四次合计 | 普通 Vue | 上一版 OpenUI | 本版 OpenUI |
|---|---:|---:|---:|
| 总耗时（秒） | 305.607 | 291.327 | 330.524 |
| 到首个命令开始（秒） | 127.319 | 129.448 | 156.019 |
| 首个命令开始至检查命令结束（秒） | 156.773 | 134.78 | 125.627 |
| 检查命令结束至回答完成（秒） | 21.515 | 27.099 | 48.878 |
| 输入 Token，含缓存 | 436,891 | 510,860 | 338,355 |
| 命中缓存 | 355,515 | 419,703 | 261,974 |
| 扣除缓存的输入 | 81,376 | 91,157 | 76,381 |
| 输出 Token | 3,885 | 2,245 | 1,812 |
| 命令次数 | 19 | 22 | 15 |
| 失败命令 | 0 | 0 | 0 |
| 日志中的响应流重试 | 0 | 2 | 1 |
| 累计文件修改次数 | 4 | 8 | 4 |
| 新增行 | 119 | 42 | 32 |
| 删除行 | 27 | 12 | 0 |

## 每份改稿和回读

多选题在任务名称之后新增验收材料，双字段题在同一位置依次新增复盘日期与外协支出。点击组别可查会话号和时间线。

| 题目 | 轮次 | 组别 | 总耗时（秒） | 首个命令至检查结束（秒） | 输出 Token | 增 / 删 | 交付 |
|---|---:|---|---:|---:|---:|---:|---|
| 多选 | 1 | [普通 Vue](changes/vue-multi-1.json) | 95.199 | 47.622 | 760 | 26 / 6 | [差异](changes/vue-multi-1.diff) · [回读](changes/vue-multi-1.browser.json) |
| 多选 | 1 | [上一版 OpenUI](changes/old-multi-1.json) | 75.990 | 45.168 | 627 | 16 / 3 | [差异](changes/old-multi-1.diff) · [回读](changes/old-multi-1.browser.json) |
| 多选 | 1 | [本版 OpenUI](changes/new-multi-1.json) | 73.796 | 27.148 | 506 | 14 / 0 | [差异](changes/new-multi-1.diff) · [回读](changes/new-multi-1.browser.json) · [最终版](replay/new-multi-1.browser.json) |
| 多选 | 2 | [普通 Vue](changes/vue-multi-2.json) | 73.762 | 32.544 | 873 | 27 / 6 | [差异](changes/vue-multi-2.diff) · [回读](changes/vue-multi-2.browser.json) |
| 多选 | 2 | [上一版 OpenUI](changes/old-multi-2.json) | 68.301 | 27.189 | 552 | 16 / 3 | [差异](changes/old-multi-2.diff) · [回读](changes/old-multi-2.browser.json) |
| 多选 | 2 | [本版 OpenUI](changes/new-multi-2.json) | 83.371 | 30.322 | 473 | 14 / 0 | [差异](changes/new-multi-2.diff) · [回读](changes/new-multi-2.browser.json) · [最终版](replay/new-multi-2.browser.json) |
| 双字段 | 1 | [普通 Vue](changes/vue-pair-1.json) | 71.055 | 44.102 | 1214 | 28 / 8 | [差异](changes/vue-pair-1.diff) · [回读](changes/vue-pair-1.browser.json) |
| 双字段 | 1 | [上一版 OpenUI](changes/old-pair-1.json) | 96.453 | 35.066 | 543 | 5 / 3 | [差异](changes/old-pair-1.diff) · [回读](changes/old-pair-1.browser.json) |
| 双字段 | 1 | [本版 OpenUI](changes/new-pair-1.json) | 85.498 | 28.650 | 386 | 2 / 0 | [差异](changes/new-pair-1.diff) · [回读](changes/new-pair-1.browser.json) · [最终版](replay/new-pair-1.browser.json) |
| 双字段 | 2 | [普通 Vue](changes/vue-pair-2.json) | 65.591 | 32.505 | 1038 | 38 / 7 | [差异](changes/vue-pair-2.diff) · [回读](changes/vue-pair-2.browser.json) |
| 双字段 | 2 | [上一版 OpenUI](changes/old-pair-2.json) | 50.583 | 27.357 | 523 | 5 / 3 | [差异](changes/old-pair-2.diff) · [回读](changes/old-pair-2.browser.json) |
| 双字段 | 2 | [本版 OpenUI](changes/new-pair-2.json) | 87.859 | 39.507 | 447 | 2 / 0 | [差异](changes/new-pair-2.diff) · [回读](changes/new-pair-2.browser.json) · [最终版](replay/new-pair-2.browser.json) |

## 试验范围与限制

同一模型在干净目录内独立读题，实际改本地代码、类型检查并构建。每组两道题、各跑两次，共 12 个互不继承上下文的会话。每个会话只发[公共要求和对应题目](inputs/tasks.json)。没有给出其他组答案或限定修改文件数。三份初稿均为同一条任务「整理会议纪要」，已有任务名称和备注，未出现“验收材料”“复盘日期”“外协支出”三个字段名称。

- **普通 Vue** 复用上一轮的单文件场景与基础组件，带一段说明组件位置的 README。
- **上一版 OpenUI** 是本轮动工前生成的 `--fields` 工程。支持日期、金额和多选。与上一次试验的区别是这次直接使用生成工程，没有人为附加技能文档。
- **本版 OpenUI** 按交付方式带有自动生成的 README。仅要求有 README 时优先读它。比较衡量模板和说明共同作用，无法单独估计二者各自贡献。

按顺序串行执行。第一轮为上一版多选、Vue 双字段、Vue 多选、上一版双字段、本版双字段、本版多选。第二轮为本版多选、上一版双字段、Vue 多选、本版双字段、Vue 双字段、上一版多选。首次安装在计时前完成，所有副本使用各自锁文件离线安装。Codex CLI 0.178.0、Node 26.15.0、pnpm 10.32.1。调用方式如下。

```sh
codex exec --ignore-user-config --skip-git-repo-check --ephemeral \
  -m gpt-6.3-astra -c 'model_reasoning_effort="medium"' -s workspace-write --json "$prompt"
```

- 总耗时从创建 CLI 进程开始，到 turn.completed 到达。包括启动、模型等待、工具、检查、构建和回答，排除退出清理、离线安装及外部复验。另列从首个命令开始到最后一个 pnpm 命令结束的用时，仍包含推理、工具往返和等待。日志中的 first 为首个 item 事件，可能早于首个命令。
- Token 取 turn.completed。累计输入含缓存及重复上下文，扣除缓存仅作参考。命令次数只计 command_execution。增删行数按统一补丁计，不含文件头。会话出现过连接超时与流重试，均保留原始用时。统计相对变化以对照组合计为分母。
- 外部验收用 Chrome 1360 × 860 打开真实 dist。核对列表和详情的字段顺序、旧记录空值、编辑取消、保存回读、重开、全部清空、名称必填和新增。多选勾选签收单与回执，检查中文显示。日期检查 2028-02-29。金额检查 -1 和 1.234 的拦截及提示，0 和 12.3 分别显示 0.00 与 12.30。未改交付代码来迎合验收。
- 样本只覆盖本地表单改稿，不包含生成初稿、建立组件能力、远端数据、复杂联动或生产权限实现成本。等待波动较大，不能从两次重复推断长期平均耗时或返工率。

## 复核方法

可查阅[会话与构建事件摘录](events.json)、[汇总与逐次指标](metrics.json)、[初稿文件摘要](inputs/manifest.json)和[浏览器操作](browser-check.cjs.txt)。留档脚本仅调整本机 Playwright 和输入路径，结果改为打印。会话文件含独立标识、起止、工具时间点、用量和答复，未收录原始环境日志。

所有操作在新建的仓库外临时副本进行，排除 node_modules、dist、.git 和 .DS_Store。每一步在相应副本里用 `git apply` 应用对应补丁。

1. 从[本轮工作区](../source/) 应用 [final.diff](inputs/final.diff)，得到最终交付版任务初稿。另复制一份应用 [new.diff](inputs/new.diff)，得到评测用本版初稿。计时版冻结后调整了改稿预览文案、操作栏和记录字段含义的调用位置。评测目录未随之改写。
2. 从[上一轮工作区](../../2026-12-16-openui-workspace/source/) 应用 [old.diff](inputs/old.diff)，得到上一版任务初稿。再复制一份，移除 src/page.oui 和 src/task.form.schema.json，src/kit 仅保留 BusinessList、ClearField、FieldClearButton、RecordFields、RecordPanel 五个 .vue 文件，应用 [vue.diff](inputs/vue.diff) 得到 Vue 初稿。
3. 每个题目单独从对应初稿应用结果补丁，运行 `pnpm install --frozen-lockfile`、`pnpm typecheck`、`pnpm build`。浏览器脚本另存为 .cjs，旁边放 changes 和各会话同名工程，在提供 Playwright 与 Chrome 的环境下传入会话名。例为 `node browser-check.cjs new-pair-1`。
4. 工程摘要按相对路径升序，对每个文件原始字节计算 SHA-256，再拼接每行「小写摘要、两个空格、相对路径、LF」求 SHA-256。初稿和结果按文件内容比对。最终交付模板还单独应用本版四份原始补丁，复验记录见 [replay](replay/)。此步骤不再调用模型，不计入计时。
