# 高保真原型默认主题

用于 Vue 3 + shadcn-vue 产品页面；低保真草稿与完善版共用组件和场景，仅简化视觉装饰。颜色、字体、尺寸仍以当前项目根 DESIGN.md 为准；主题只选择已定义的角色和组件变体。既有批准原型不自动迁移，局部修改先登记保持项。

## 密度与视觉角色

无设计基线的新后台默认 Grok 浅色、绿色、柔和效果。small 紧凑控件采用 `components.button-default.height`（24px），容器采用 `components.card-compact.padding`（16px）。`data-density="compact"` 与默认 small 均使用 24px 控件，显式 medium / `comfortable` 使用 36px 控件和 20px Card 内边距。小于 720px 或粗指针时常用控件优先 44px，并让筛选、动作换行。表格按任务选择局部滚动或显式 `.responsive-list` 摘要，不能给所有表格强制转卡片。密度不压缩正文、焦点或错误说明，不把生产 compact algorithm 的排版结果直接套给原型，也不再次运行算法。

正文使用 `typography.body`，页面标题和分区标题分别使用 `heading-lg`、`heading-md`，辅助信息才用 `caption`。页面、内容、浮层分别使用对应表面角色；主操作使用 button-primary 系列，不能回退到品牌 seed。筛选、列表、表单和审批优先用边界与分组表达层次。

`variables.css` 中 `--yss-colors-*`、`--yss-typography-*`、`--yss-components-*` 是规范角色投影；既有 `--brand-*` 保留运行时桥接。兼容别名引用规范角色，不手工维护第二套值。修改 DESIGN 或 Token 后，同步本次采用的直接映射；只有项目工具真实支持时才调用派生。摘要登记已同步的 Grok 默认基线。七套主题及深浅色使用 appearance 运行时，历史暗色和 compact 快照仅供旧项目兼容。新主题的计算样式须与当前根规范比对，历史缺少角色别名的快照不作为当前规范一致性的证据。

## 默认页面结构

相应 YSS 原型合同的多页面企业任务可采用根规范 workspace 应用壳：全宽顶部模块导航、业务侧栏、已开页面标签栏和流式任务区。标题使用 workspace-title；既有页面保持项不被新框架覆盖。原型技能可用时参考其工作区状态；否则记录未验证的多页行为，不把页签缓存视为持久保存。

- 查询：条件与筛选动作对齐；列表标题、排序/选择状态位于紧凑工具栏，分页在结果后。窄屏按任务保留局部表格滚动，或转为带身份、名称、状态和操作的摘要列表。
- 表单：按任务分组，控制阅读宽度；错误靠近字段且可定位，返回保留输入，确认动作保持可见。
- 审批：身份、状态、责任人与操作沿行组织；不可操作原因保留可读文本，失败项保持可重试。
- 分析：指标主次与明细共用筛选；横向滚动限定在数据区域，提供提示、固定关键列与键盘访问。

页签、组合筛选、日期、视图切换和看板的具体组合见 [标准页面模式](standard-theme-patterns.md)。表头与新标准数据行的基础高度均为 40px，仍分开映射；表格正文使用 table-body 的 13px、1.5 倍行高，数据行可自然增高。已有项目保持实际密度。平面列表仅在 .list-surface 内去除整行 hover 底色，保留选中态和操作/焦点反馈。

## 交互与检查

键盘焦点、禁用、选中与校验状态均须可辨。输入组仅在外层保留一处清晰焦点，错误不被焦点覆盖。按下、按住和取消保持悬停或焦点的原外观。强制颜色下使用系统轮廓。

弹出选项不使用通用控件粗外框：Select 的选中态使用主操作色、500 字重与勾选，Hover / 当前项使用灰底，Select / Combobox / DropdownMenu 的键盘当前项使用左侧细指示线；强制颜色模式保留系统色内轮廓。核对焦点移动与选中值分别表达，Enter 确认、Escape 关闭和焦点返回仍可用。

按[原位点击反馈](../assets/DESIGN.md#原位点击反馈)检查组件和页面覆盖。逐帧检查按钮和行内操作不改尺寸或位置，禁用动作不误触父行，弹层退场即时停止交互。

用实际 shadcn-vue 组件、Lucide SVG 与完整基础样式核验主题；原生控件替身不能证明组件边框、图标和焦点一致。按钮明确重置原生 appearance / outset 边框，轮廓按钮保留实线边框；输入与下拉图标核对实际尺寸、颜色和对齐。按当前风险检查当前计算样式、文字对比度、选中/错误状态、桌面和窄屏、键盘与焦点返回、200% 缩放、减少动效及 console。密度变小不能作为质量提升的证据；同时检查每屏信息量、主操作可发现性与恢复任务可完成性。前后对照必须采用相同内容、状态和视口，视觉取舍复用用户已有决定。

## 主题、选择器与动效的装配

复制 `assets/appearance/` 到 `src/appearance/`，保留同目录的 CSS、SVG 和 TypeScript。按顺序引入项目主题变量、`prototype-theme.css`、shadcn 语义映射和 `appearance/desktop.css`。Tailwind 的入口 CSS 应一起导入提供 `@custom-variant dark` 的 `shadcn-vue-authoring/theme.css`，确保手选模式优先于系统。使用新的工作区或选择器时，同时复制固定版 button、input、popover 组件组及 `utils.ts`。不改动上游组件。以实际 DOM 的 `data-slot` 为准，带方向的 SheetContent 同步传递 `side` 与 `data-side`。

在挂载前执行 `app.use(createAppearance('稳定的应用标识'))`。使用现有的 `mountWorkspace` 时已经初始化。单页和工作区入口保持相同，业务按需放置 `ThemePicker.vue`。示例通过 `VITE_YSS_APPEARANCE=true` 展示。使用应用自己的存储时传入第二个参数，提供同步的 `read()` 与 `write(value)`。缺省使用按应用隔离的浏览器存储。预览只影响当前页面，取消或关闭即恢复。保存失败要提示用户，仍允许本次使用。

从 `@/appearance` 引入 `useAppearance`。用 `preview('ocean')` 临时预览、`preview(null)` 取消，`apply({ theme: 'grok', mode: 'system', grokColor: 'green', grokEffect: 'soft' })` 确认。读取 `saved` 获取已确认偏好，`current` 包含临时主题。新建或无有效偏好时使用 `grok / light / green / soft`，旧记录逐项补缺。选择器中的颜色和效果直接保存。临时预览不写入存储。

文档根的 `data-theme`、`data-scheme` 和 `data-reduced` 同时控制正文与 Teleport。仅 Grok 激活时设置 `data-grok-color` 和 `data-grok-effect`。色值与变体见[默认规范](../assets/DESIGN.md#grok-的表面和操作)。导航当前项使用 `--yss-colors-nav-selected`，主操作、正文链接和焦点使用 `--yss-color-primary-control`。柔和与扁平切换时核对面板、浮层、分段控件和可选的 `--yss-bubble` 消息背景。系统或应用任一选择减弱动效都应生效。不要用主题作为业务组件 key。

页面开合沿用 `appearance/motion.css`。用 `useWaiting(busy, 'table')` 延迟显示等待提示，给装饰指示器添加 `data-yss-wait`，保留独立的状态文字与正在处理的语义。禁止把动画结束作为业务成功。
