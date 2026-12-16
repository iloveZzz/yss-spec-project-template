# OpenUI 项目空间

[三组独立 Agent 改稿实测](evidence/results.md) · [字段与双场景记录](../2026-12-16-openui-declarative-fields/evidence/results.md) · [按需查组件](../../.agents/skills/yss-openui-prototype/references/catalog.md)

| 入口 | 体验路径 |
|---|---|
| [桌面工作区](http://127.0.0.1:5635/) | 搜索「手册」，打开项目编辑备注。去交付日程编辑另一条，再进草稿箱。保存一份，另一份还在。点击列表、卡片和收起导航切换布局 |
| [移动模式](http://127.0.0.1:5635/?mode=mobile) | 用底栏切换收藏、日程和草稿。编辑页改选阶段、预算与团队，点底部保存项目。窄屏自动进入该模式 |
| [独立评审副本](http://127.0.0.1:5636/) | 默认表格、隐藏概览、交付日期前移，新增交付负责人。刷新后保留设计。进入修改组合可从第 0 稿继续编排 |
| [联系人改稿与下拉框](http://127.0.0.1:5625/) | 点新增联系人，展开接待方式，选择后可清空并继续输入。[修正记录](../2026-12-16-openui-declarative-fields/evidence/results.md#新增联系人下拉框显示修正) |

两个工作区工程分别在 [source](source/) 和 [review](review/)。均为单角色、本地合成样例，未接生产数据。搜索、收藏、业务改动和草稿只在当前页面会话保留。刷新或重置会恢复样例数据。业务权限、联动与必填资格由宿主处理。桌面和移动共用对象，触控布局使用独立列表、单列编辑与底部操作区。

## 启动与交接

在任一工程目录内执行以下命令。预览副本时把端口换为 5636，继续开发用 `pnpm dev`。

```sh
pnpm install --frozen-lockfile
pnpm typecheck
pnpm build
pnpm preview --port 5635 --strictPort
```

从项目根运行 `python3 .agents/skills/yss-openui-prototype/scripts/compose.py --workspace prototypes/my-projects` 可新建另一工程。默认起步页、`--fields` 与 `--workspace` 均已单独生成、类型检查并构建。

[本次固化文件](evidence/workspace-copy.json) 由 source 的「修改组合 → 应用改稿 → 修改组合 → 固化工程」导出。进入 source 运行 `node project.mjs ../evidence/workspace-copy.json ../another-review`，输出目录须未被占用。副本只改变 [page.oui](review/src/page.oui) 与 [project.form.schema.json](review/src/project.form.schema.json)。保留工程源码、固定依赖、许可和组件来源。业务草稿、操作记录和未应用候选未进入固化文件。导入设计包与生成工程副本的适用范围见[固化说明](../../.agents/skills/yss-openui-prototype/references/project.md)。

## 实际复验

- [桌面全页](evidence/desktop-all.png) · [单选](evidence/desktop-choices.png) · [操作记录](evidence/desktop.json)。验证浏览器后退与前进、分页面搜索、无效地址、两条草稿、移除控件的影响提示与放弃候选。
- [移动全页](evidence/mobile-all.png) · [单选](evidence/mobile-choices.png) · [触控记录](evidence/mobile.json)。Chrome 390 × 844 触控模拟，验证切页、保存与取消、日期排序、金额零值、多选回读。未在实体手机或系统软键盘下验收。
- [固化副本](evidence/review.png) · [两次刷新和保存回读](evidence/review.json) · [文件保护](evidence/protection.json)。另验证单独的字段样例，非法金额阻止保存，撤销与清空可用，部分选项停用时保留已存项与仍有效的新选择。
