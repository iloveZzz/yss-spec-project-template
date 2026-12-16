# OpenUI 持续改稿评审

沿用[已批准的业务规格](../../docs/spec/2026-12-16-openui-continuous-revision/2026-12-16-openui-continuous-revision-spec.md)，SHA-256 为 `30ab48c9f46d3c82582838ec63df3ce2f02b11834cd934995e71780c4aad46ed`。未改动批准稿或工作台答复。可直接查看[现场验收记录](evidence/results.md)和[联系人同任务对照](evidence/comparison.md)。

| 本机入口 | 建议操作 |
|---|---|
| [联系人](http://127.0.0.1:5315/) | 搜索周晴，点姓名，编辑备注。点弹窗内“修改组合”，连续选“改为抽屉”“添加联系电话”“双列排布”。检查差异，一次应用。输入 00123，先保存，再试撤销及重做 |
| [资料审批](http://127.0.0.1:5315/?sample=approval) | 勾选“暂停模拟返回”，仅选 M-003 批量通过。返回结果后再选 M-001。分别从这个混选状态尝试通过和重试。处理中进入“修改组合”可切换身份并手动放行 |
| [医疗就诊](http://127.0.0.1:5315/?sample=medical#care-records) | 在明细表查看 JR0001，选择管理团队，点详情里的“修改组合”，将医疗资料前移。关闭后切到“按患者看”，核对 JZ20261201。关闭详情，点顶栏切换医生和管理员 |
| [普通 Vue 最终稿](http://127.0.0.1:5315/plain/) | 对照组停在第五步，备注仍可查看，编辑区已移除备注。首版和中间步骤见[工程差异](evidence/changes/vue-0.diff) |
| [首版对照说明](../2026-12-16-openui-business-prototypes/README.md) | 保留三个首版工程。首版不参与普通 Vue 成本比较 |

## 回放设计

“撤销”“重做”先显示目标差异，再点“应用撤销”或“应用重做”。放弃改稿会保留业务现场。要复验失败回退，可选“模拟下次接替失败”。要复验过期同意，在移除有输入的备注时先点应用，再模拟更新备注，旧确认会触发重新核对。

在初始副本中点“修改组合 → 导入设计”，从本目录的 evidence/changes 选择文件，核对后应用。联系人 [第 3 步](evidence/changes/step-3.json) 包括抽屉、电话与双列，[第 5 步](evidence/changes/step-5.json) 还调整列序、工作区和备注控件。另有[只移除备注](evidence/changes/remove.json)、[审批操作栏后移](evidence/changes/bar.json)、[医疗资料前移](evidence/changes/jz.json)。每份都是从各场景起点导出的净变更。可逐份刷新后试，勿在连续改稿过程中刷新。

页面重置按钮或主动刷新恢复初始样例。所有数据、身份和结果均为本地模拟，无真实服务写入。刷新会丢弃整个会话，包含设计历史与业务输入。交接文件不含模拟现场。运行时不要求 Agent、工作台、旧工程或外部模型。每个浏览器标签页互相独立。

## 本地重新启动

本目录使用 Node 26.15.0 与 pnpm 10.32.1。只需增强组时执行前三行和最后一行。开发期可直接使用 pnpm dev。普通 Vue 对照也能在 plain 内独立运行。

```sh
pnpm install --frozen-lockfile
pnpm typecheck
pnpm build
(cd plain && pnpm install --frozen-lockfile && pnpm exec vite build --base ./)
cp -R plain/dist dist/plain
pnpm preview --port 5315 --strictPort
```

[独立表单](src/contact.form.schema.json)、[联系人布局](src/page.oui)、[审批布局](src/approval.oui)和[就诊布局](src/medical.oui)是设计入口。共用 [src/kit](src/kit)，各自注册业务动作和约束。源自[共享技能](../../.agents/skills/yss-openui-prototype/references/revision.md)及[组件来源记录](COMPONENT-SOURCES.md)。审批复用企业稿 useBatch 和真实的等待、预检、结果、历史组件，医疗沿用首版独立的 JR 与 JZ 模拟。未接入企业稿的多页查询、医疗异步加载和设备借用，未对整份企业稿作验收判断。
