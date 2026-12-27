# OpenUI 业务组件来源

2026-12-16 按工作树文件取样。下表 A 为 yss-cli@3372a5d1 的 ui/src/components，B 为 scrm-frontend@835b8023 的 src/components。两仓当时另有未提交工作，下列文件与各自 HEAD 一致。括号内为文件 SHA-256 前 12 位。实现均在生成工程的 src/kit 内，使用方不需要来源仓。

| 操作与组合位置 | 来源文件 | 实际沿用与差异 |
|---|---|---|
| FilterBar 或表单的中文回车 | B common/filters/QueryForm.vue (8d24f2fbee05) | 直接用 QueryForm 的合成事件跟踪、捕获阶段拦截及 submit 保护 |
| 清空并继续输入 | B common/forms/FieldClearButton.vue (9b5a949051d5) | 保留按钮、指针事件、可访问名称和局部样式。去掉全局隐藏规则，ClearField 在变更后回焦。只用于可编辑值 |
| FilterBar 插槽单选 | A SingleSelect.vue (f53f28336cf4) | 沿用选项形状、选中项查找、去空白与忽略大小写的多字段过滤。桌面使用 Popover 搜索，iOS 使用带确认的选择面板，不分组，不提交隐藏字段 |
| BusinessList、Pagination | B common/tables/DataTable.vue (aadf70734548)、TablePagination.vue (fcdce90f7b7e) | 保留行标识、选择反馈、可见列、加载时抑制空态、分页边界和页码导航。以 usePagedList 处理本地数组，复用原型表格，去掉表格引擎、虚拟化、列宽、工作区和远端依赖 |
| RecordPanel 弹窗和抽屉 | B common/overlays/FormDrawer.vue (9291e52fcc12) | 适配受控开关和 locked 关闭保护。沿用本地 Dialog、Sheet 和场景草稿，不接生产工作区或退出快照 |
| ActionBar 内的预检 | B business/shared/BatchPrecheckSummary.vue (87baaf7494b2) | 适配 total、eligibleCount、资格反馈和带名称的汇总区域。取消三卡弹窗，将原因放在对应行，增加动作分计和单位 |
| Results 与 History | B business/shared/BatchResultTable.vue (d62dd33e4315) | 沿用逐条状态表、复选框与非成功过滤。结果由场景受控，零问题时仍可取消过滤。batch.ts 新增按编号更新、批次、尝试记录和不可重试冲突 |
| StageBoard、ReadState | B business/shared/StageBoardShell.vue (de192a36ecd1) | 沿用 groups、按行标识的 card 插槽、可聚焦滚动区域与阶段空态。加载、错误和重试拆为 LoadFeedback，列表和看板共用 useSnapshot，在新范围废弃迟到结果 |
| Surface 组合与回退 | A openui/OpenUiSceneHost.vue (ab1478e5e0fb) | 参考 Vue 渲染异常及非警告错误处理。沿用模板 6afade61 的受限声明、动作白名单和上一版回退，新增等待期间的应用拦截。无工作台工具调用 |

## 使用范围

A、B 为项目内来源，未在所取业务文件、工程根许可或 package.json 找到单独授予这些业务组件公开再分发的声明。本轮在获授权的 YSS 本地原型与技能副本中使用，未发布。项目内适配不表示取得了外部发布许可。基础控件、主题来自同项目 yss-design-ui 快照，保留 SHADCN-LICENSE.txt（MIT，unovue）与 YSS-DESIGN-LICENSE.txt（MIT，iloveZzz）。这两份许可不代替业务源码的权属说明。依赖按各自安装包许可使用。

## 两端样式来源

当前默认外观对照 yss-cli 工作台 `69ac0476` 的 Grok，取色和效果见设计技能的 `references/integration-source.md`。工程内的 `src/platform.css` 保留端侧布局、触控与安全区，Grok 使用实底和中性导航。下面的壁纸和玻璃材质只用于经典浅色。

2026-12-16 按用户指定的 yss-cli 工作树取样，基线 ef00ac01。ui/DESIGN.md 含本地修订，实际读取工作树。SCRM 沿用输入、清空和选择行为，样式由以下两端定义。

- 桌面采用 ui/DESIGN.md、src/App.vue、src/styles/workbench-palette.css、tokens.css、glass.css、motion.css 和 src/components/SingleSelect.vue。使用普通工作台浅色主题，随工程保留 ui/src/assets/bot/tide.svg 背景。仅在演示所需范围内复用导航、表单和浮层，无 Electron 窗口控件。
- iOS 采用 mobile-app/src/ui 下的 foundation.css、materials.css、workspace.css、motion.css、NavigationBar.vue、Panel.vue 与 cockpit.css 中的面板样式。适配 Web 安全区、触控目标、滑块、下拉取消和动态效果偏好。原生触感与系统窗口由设备宿主负责。
- 生成时本地携带 src/platform.css 和 src/tide.svg，无需连接来源仓。后续基准有调整时对照两端当前工作树更新。共享设计快照仍提供基础组件与回退样式。
