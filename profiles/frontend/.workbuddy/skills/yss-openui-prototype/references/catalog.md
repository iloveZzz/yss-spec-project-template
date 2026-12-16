# OpenUI 组件速查

只读当前任务所需的一行和对应示例。下表路径相对生成工程的 src/kit。已生成的工程先检查实际版本。

| 需求 | 先读 | 组件和边界 |
|---|---|---|
| 临时增改字段 | [字段声明](fields.md) | 先查工程 README.md。x-ui 用一份表单定义，fieldLayout.ts 计算位置与影响。旧稿显式改 .oui。宿主管理权限与保存 |
| 导航、列表与卡片、多页 | [工作区](workspace.md) | WorkspaceShell 接收授权后的导航项。ViewDeck 的列表、卡片、触控插槽共享同一集合 |
| 搜索、清空、筛选和分页 | [组件目录](components.md) | QueryForm、FilterBar、SingleSelect、ClearField、TablePagination、usePagedList。筛选草稿和已采用条件分开 |
| 详情、抽屉、页签 | [连续改稿](revision.md) | BusinessList、RecordPanel、RecordFields、OrderedTabs。用稳定标识保持当前记录 |
| 批量预检、结果与重试 | [企业组件](components.md#企业组件) | ActionBar、BatchPrecheckSummary、BatchResultTable、batch.ts。重试只在原资格范围内 |
| 看板、异步反馈 | [企业组件](components.md#企业组件) | StageBoardShell、LoadFeedback、useSnapshot。切身份时放弃旧范围返回 |
| 历史、导入与工程固化 | [工程固化](project.md) · [历史](revision.md) | RevisionSurface、revision.ts、document.ts。组合编辑只改变设计，固化只创建副本 |
| 修订旧工程 | [改稿与复现](editing.md) | scene.ts、Surface 支持旧版。未经明确要求不迁移、不替换旧工程的 kit |
| 权属、素材和许可 | [来源](sources.md) | 独立工程保留两份许可和 COMPONENT-SOURCES.md，业务组件不自动取得公开发行许可 |
