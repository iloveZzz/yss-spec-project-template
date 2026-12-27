---
version: alpha
name: YSS Grok
description: YSS 桌面设计基线。默认 Grok 浅色、绿色、柔和效果。七套主题均支持浅色、深色及跟随系统。

colors:
  primary: "#05a35c"
  primary-control: "#0d7546"
  primary-control-hover: "#0f6840"
  primary-control-active: "#0f6840"
  primary-hover: "#0f6840"
  primary-active: "#0f6840"
  primary-disabled: "#e4e4e4"
  primary-bg: "#eaeaea"
  on-primary: "#ffffff"
  text-title: "#1c1c1c"
  text: "#1c1c1c"
  text-secondary: "#626262"
  text-tertiary: "#626262"
  decorative-muted: "#737373"
  text-disabled: "#828282"
  canvas-layout: "#fbfbfb"
  surface: "#ffffff"
  surface-elevated: "#ffffff"
  surface-subtle: "#f1f1f1"
  surface-nav: "#f5f5f5"
  nav-selected: "#e4e4e4"
  surface-hover: "#f1f1f1"
  surface-editing: "#eaeaea"
  stage-new: "#365fd5"
  stage-won: "#00ae83"
  stage-lost: "#ff6b6b"
  overlay: "rgba(0, 0, 0, 0.4)"
  border: "#e9e9e9"
  border-control: "#d6d6d6"
  border-secondary: "#e9e9e9"
  success: "#086445"
  success-hover: "#0b593f"
  success-active: "#0b593f"
  success-disabled: "#b0cdc3"
  success-bg: "#e9f1ee"
  success-text: "#086445"
  warning: "#834309"
  warning-hover: "#743d0c"
  warning-active: "#743d0c"
  warning-disabled: "#d7c3b0"
  warning-bg: "#f4eee9"
  warning-text: "#834309"
  error: "#a42a30"
  error-hover: "#90282d"
  error-active: "#90282d"
  error-disabled: "#e2bbbd"
  error-bg: "#f7ecec"
  error-text: "#a42a30"
  info-bg: "#eaeaea"
  chart-primary-1: "#e1f4eb"
  chart-primary-2: "#cdedde"
  chart-primary-3: "#aae0c8"
  chart-primary-4: "#8fd6b6"
  chart-primary-5: "#69c89d"
  chart-primary-6: "#37b57d"
  chart-primary-7: "#05a35c"
  chart-primary-8: "#059353"
  chart-primary-9: "#04824a"
  chart-primary-10: "#047240"
  chart-primary-11: "#036237"
  chart-primary-12: "#03522e"
  chart-primary-13: "#024125"

typography:
  body:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif'
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
  body-strong:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif'
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.5
  heading-lg:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif'
    fontSize: 24px
    fontWeight: 600
    lineHeight: 1.5
  heading-md:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif'
    fontSize: 16px
    fontWeight: 500
    lineHeight: 1.5
  caption:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif'
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.5
  button:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif'
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.5

  code:
    fontFamily: '"SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace'
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.5

  table-heading:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif'
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
  table-body:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif'
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
  toolbar-heading:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif'
    fontSize: 13px
    fontWeight: 600
    lineHeight: 1.5
  overlay-title:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif'
    fontSize: 16px
    fontWeight: 500
    lineHeight: 1.375

rounded:
  none: 0px
  sm: 6px
  md: 6px
  lg: 12px
  xl: 20px
  pill: 999px

spacing:
  xxs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  card: 20px
  lg: 24px
  xl: 32px
  xxl: 48px

components:
  workspace-header:
    height: 40px
    backgroundColor: "{colors.canvas-layout}"
    typography: "{typography.body}"
  workspace-sidebar:
    width: 168px
    backgroundColor: "{colors.surface-nav}"
  workspace-sidebar-collapsed:
    width: 62px
  workspace-tabs:
    height: 40px
    backgroundColor: "{colors.surface}"
  workspace-detail:
    width: 384px
    backgroundColor: "{colors.surface}"
  workspace-title:
    typography: "{typography.heading-lg}"
  separator:
    backgroundColor: "{colors.border}"
    height: 1px
  button-primary:
    backgroundColor: "{colors.primary-control}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: 2px 8px
    height: 24px
  button-primary-hover:
    backgroundColor: "{colors.primary-control-hover}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: 2px 8px
    height: 24px
  button-primary-disabled:
    backgroundColor: "{colors.primary-disabled}"
    textColor: "{colors.text}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: 2px 8px
    height: 24px
  button-default:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: 2px 8px
    height: 24px
  input-default:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: 2px 8px
    height: 24px
  input-error:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: 2px 8px
    height: 24px
  table-header:
    backgroundColor: "{colors.surface-subtle}"
    textColor: "{colors.text-secondary}"
    typography: "{typography.table-heading}"
    padding: 4px 10px
    height: 40px
  table-row:
    textColor: "{colors.text}"
    typography: "{typography.table-body}"
    padding: 4px 10px
    height: 40px
  table-row-selected:
    backgroundColor: "{colors.primary-bg}"
    textColor: "{colors.text}"
    typography: "{typography.table-body}"
    padding: 4px 10px
  modal-default:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg}"
  button-primary-active:
    backgroundColor: "{colors.primary-control-active}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: 2px 8px
    height: 24px
  page-shell:
    backgroundColor: "{colors.canvas-layout}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
    padding: "{spacing.md}"
  alert-success:
    backgroundColor: "{colors.success-bg}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "{spacing.xs} {spacing.sm}"
  alert-warning:
    backgroundColor: "{colors.warning-bg}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "{spacing.xs} {spacing.sm}"
  alert-error:
    backgroundColor: "{colors.error-bg}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "{spacing.xs} {spacing.sm}"
  alert-info:
    backgroundColor: "{colors.info-bg}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "{spacing.xs} {spacing.sm}"
  badge-processing-solid:
    backgroundColor: "{colors.primary-control}"
    textColor: "{colors.on-primary}"
    typography: "{typography.caption}"
    rounded: "{rounded.sm}"
    padding: "{spacing.xxs} {spacing.xs}"
  badge-success-solid:
    backgroundColor: "{colors.success}"
    textColor: "{colors.on-primary}"
    typography: "{typography.caption}"
    rounded: "{rounded.sm}"
    padding: "{spacing.xxs} {spacing.xs}"
  badge-warning-solid:
    backgroundColor: "{colors.warning}"
    textColor: "{colors.on-primary}"
    typography: "{typography.caption}"
    rounded: "{rounded.sm}"
    padding: "{spacing.xxs} {spacing.xs}"
  badge-error-solid:
    backgroundColor: "{colors.error}"
    textColor: "{colors.on-primary}"
    typography: "{typography.caption}"
    rounded: "{rounded.sm}"
    padding: "{spacing.xxs} {spacing.xs}"
  secondary-copy:
    textColor: "{colors.text-secondary}"
    typography: "{typography.caption}"
  card-default:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "{spacing.card}"
  button-compact:
    height: 24px
  button-small:
    height: 24px
  button-large:
    height: 40px
  button-touch:
    height: 44px
  card-compact:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "{spacing.md}"
  project-rail:
    width: 64px
  application-rail:
    width: 62px
    backgroundColor: "{colors.surface-nav}"
    textColor: "{colors.text}"
  module-navigation:
    width: 168px
    backgroundColor: "{colors.surface-nav}"
  saved-view-sidebar:
    width: 130px
    backgroundColor: "{colors.surface}"
  list-surface:
    backgroundColor: "{colors.surface}"
    padding: 12px 20px
    rounded: "{rounded.lg}"
  list-toolbar:
    height: 46px
  list-filter-label:
    width: 70px
  page-tab:
    height: 40px
    typography: "{typography.body}"
    textColor: "{colors.text}"
  page-tab-active:
    textColor: "{colors.primary-control}"
  select-option:
    height: 28px
    padding: 2px 8px
    typography: "{typography.table-heading}"
  select-option-selected:
    textColor: "{colors.primary-control}"
    typography: "{typography.body-strong}"
  select-option-highlighted:
    backgroundColor: "{colors.surface-hover}"
  view-switch:
    height: 24px
    rounded: "{rounded.sm}"
  drawer-default:
    width: 520px
    padding: 16px 20px
    backgroundColor: "{colors.surface-elevated}"
    rounded: "{rounded.none}"
  date-range-popup:
    width: 662px
    rounded: "{rounded.lg}"
    backgroundColor: "{colors.surface-elevated}"
  team-picker-popup:
    width: 680px
    rounded: "{rounded.lg}"
    backgroundColor: "{colors.surface-elevated}"
  team-picker-body:
    height: 320px
  calendar-cell:
    size: 28px
  calendar-date:
    size: 24px
    rounded: "{rounded.pill}"
  stage-column:
    width: 290px
    rounded: "{rounded.none}"
    backgroundColor: "{colors.surface}"
  stage-heading:
    height: 40px
    padding: 0 8px
    typography: "{typography.body}"
  stage-marker:
    height: 3px
  stage-empty:
    height: 200px

---

# YSS 桌面设计规范

无既有设计基线的企业后台、交互原型和新工程默认采用 YSS 可视化工作台的 **Grok 浅色、绿色、柔和效果**。已有项目优先沿用指定设计、品牌、组件和交互约定，获得迁移授权后再调整。升级保留有效偏好。主题选择不改变权限、数据、业务校验或草稿归属。

## 颜色与语义

文档头部定义 Grok 默认浅色角色。七套主题共用语义名称，按实际明暗模式取值。用文字或图形说明状态，业务阶段色与成功、警告、错误保持独立。

| 名称 | 标识 | 浅色强调色 | 深色强调色 | 表面 |
|---|---|---|---|---|
| Grok（默认） | grok | #05A35C | #52DF9C | 中性实底，导航选中用灰色。绿色可换，效果独立 |
| YSS 经典 | classic | #365FD5 | #91B4FF | 浅色使用暖杏、雾蓝、浅紫渐变与浅色毛玻璃 |
| 简净灰 | graphite | #445267 | #B6C5D9 | 实色、低阴影 |
| 海蓝 | ocean | #006198 | #6AC8FF | 冷蓝 |
| Vercel | vercel | #0070F3 | #52A8FF | 实色，主按钮使用反色文字与背景 |
| 暖砂 | sand | #904611 | #F5B47A | 暖棕 |
| 暮紫 | violet | #6940AA | #C8ACFF | 淡紫 |

### Grok 的表面和操作

| 角色 | 浅色 | 深色 |
|---|---|---|
| 工作区与顶栏 / 侧栏 | #FBFBFB / #F5F5F5 | #171717 / #1D1D1D |
| 输入、卡片与浮层 / 次级表面 | #FFFFFF / #F1F1F1 | #222222 / #2B2B2B |
| 标题与正文 / 辅助文字 | #1C1C1C / #626262 | #F5F5F5 / #B3B3B3 |
| 分隔线 / 控件边界 | #E9E9E9 / #D6D6D6 | #353535 / #505050 |
| 选项底色 / 导航选中 | #EAEAEA / #E4E4E4 | #363636 / #3C3C3C |
| 默认主操作 / 操作前景 | #0D7546 / #FFFFFF | #52DF9C / #121212 |
| 成功 / 警告 / 错误 | #086445 / #834309 / #A42A30 | #80DFB7 / #FFCA81 / #FFAEAB |

工作区与顶栏连成同一平面，侧栏加深一级。表格固定列、输入、卡片和弹层保持不透明。Grok 不铺壁纸、彩色渐变或毛玻璃。用分隔线、间距和文字层级组织内容，避免逐层套卡。经典浅色保留原有背景和玻璃效果。

颜色与效果分别保存为 `grokColor` 和 `grokEffect`。切去其他主题时停用，切回 Grok 时恢复。两者都不改变控件密度与字号。

| 强调色 | 绿色 green | 蓝色 blue | 紫色 violet | 橙色 orange | 石墨灰 graphite |
|---|---|---|---|---|---|
| 浅色 | #05A35C | #207FED | #8856D9 | #D26A10 | #404040 |
| 深色 | #52DF9C | #78B9FF | #C6A2FF | #FFB36A | #D4D4D4 |

强调图形与色样取 `primary`。链接、文字按钮、主按钮底色、勾选和输入焦点取 `primary-control`。浅色用 sRGB 混合 66% 强调色和 34% 正文色，深色直接使用强调色。主按钮使用 `on-primary` 前景，悬停底色混入 15% 正文色。导航选中只用 `nav-selected` 和加深的图文。危险操作沿用错误角色。避免用亮绿承载浅底小字。

柔和（`soft`）的面板和导航选中圆角 12px，消息气泡与组合输入区 20px，搜索及分段选择可用 999px 胶囊。轻阴影用于卡片和浮层，细微渐变仅用于消息气泡。扁平（`flat`）对应 6px、8px 和 6px，使用纯色、细边界和无阴影表面。普通单行表单保持下表尺寸。增强对比度、减少透明度或强制颜色时去除装饰阴影和渐变，强化边界。强制颜色保留系统焦点与选中标记。

选择器按业务需要放置。鼠标停留 180ms 才临时预览，方向键立即预览。Esc、关闭或移除选择器撤销预览，点击或 Enter 确认后保存。保留页面、滚动位置、输入、校验和已打开的浮层。明暗模式支持浅色、深色、跟随系统，只有最后一种响应系统切换。保存模式本身，避免将跟随系统固化成一次解析结果。

## 字体、尺寸与密度

| 对象 | 默认 | 调整规则 |
|---|---|---|
| 排版 | 系统字体，正文 13px，辅助 11–12px，标题 24px | 中文长标题和说明可换行，必要时允许区域自然增高 |
| 表单 | 常规单行控件高 24px、12px 字、圆角 6px | 字段组间距 10px，纵向标签间距 4px，行内标签与复选框居中。多行说明和错误不裁切 |
| 表格 | 表头与行高基准 40px、正文 13px | 有副行可采用 52px 或随内容增高，横滚限于表格，固定列不透底 |
| 触摸 | 窄于 720px 或粗指针时主要控件至少 44px，输入 16px，控件圆角 8px | 容器圆角跟随效果，动作换行，避免输入时放大或横向溢出 |

## 图标

优先使用 [Lucide](https://lucide.dev/guide/) 的 SVG 图标，使用项目已锁定的 Vue 包（当前原型为 `@lucide/vue`），按需导入，不因换主题升级依赖。常规图标 16px，导航 20px，插图类 24px 起，统一描边风格。品牌标识采用有授权的原始 SVG；普通标点、数值单位和正文 Unicode 不在禁用范围。

正式操作、导航与状态不使用 Emoji / Unicode 字形代替图标。装饰图标从辅助技术隐藏；仅图标按钮必须提供可访问名称，必要时补充 Tooltip，不能只依赖 Hover 提供名称。图标尺寸与点击目标分别定义。

## 响应式与布局

按业务组合布局。独立表单可以只有内容和操作区。多模块工作台可选用 40px 通栏顶栏、主导航和 40px 标签栏。主导航默认可收起为 62px，宽度达到 720px 时可展开到 168px。多工程场景可增加 64px 工程栏。窄屏将工程入口改为横向滚动或抽屉，保证主要操作可达。浏览器内不预留桌面窗口控制区。

导航收起时保留可访问名称。主导航选中加深图标与文字，使用中性底色。工程选中用中性底色，柔和效果可加轻阴影。两者都不加彩色边框或短竖线。焦点、禁用、只读、错误与选中状态单独表达。关闭有修改的页签先执行草稿保护，取消关闭保留内容，返回恢复列表和阅读位置。

## 圆角、阴影与动效

| 交互 | 默认时间 | 行为 |
|---|---|---|
| 悬停和勾选 | 100ms | 轻显底色或勾选标记，颜色缓出 |
| 页签 | 140ms | 仅首次呈现时淡入，指示器随选择移动 |
| 弹窗、遮罩、菜单 | 进入 170ms、退出 130ms | 弹窗保持原尺寸与居中锚点，遮罩同步淡入淡出。菜单定位后原地出现 |
| 抽屉 | 进入 170ms、退出 130ms | 沿实际侧边移动，入场曲线 cubic-bezier(.22,1,.36,1) |
| 折叠内容 | 展开 210ms、收起 135ms | 使用测得的内容高度，展开曲线 cubic-bezier(.16,1,.3,1) |
| 等待 | 骨架延迟 160ms，行内和表格延迟 180ms | 立即保护冲突操作，短请求跳过动画，普通等待动画 4.4s 后保留静态提示，真实结果决定结束 |

退场开始即禁止交互，保留内容至卸载，快速重开从当前位置反向过渡。内容切换不重放容器入场。系统或应用选择减弱动效时即时切换，可见选择、焦点、等待和错误不丢失。组件卸载所用的内部信号不增加可见等待。

### 原位点击反馈

在相同视口、悬停、焦点且业务值未变时，按下、按住、移出取消及松开均不额外变色、加阴影、缩放或回弹。文字、图标、边界与点击范围的位置和尺寸变化为 0 CSS px。生效后通过选中、等待、成功或错误反馈。此规则适用于全部主题，包括 Vercel 的黑白按钮。

行内菜单、复制、关闭等只响应自身，禁用控件不把点击交给父行。拖动直接跟随输入。键盘焦点可见，Tab、方向键、Enter、Space 和 Escape 各按组件语义工作。关闭后回到触发点或合理后继，主动转移焦点时尊重用户选择。

普通单选菜单左对齐触发器，间隔 4px，宽度随触发器并限制在视口内，临边翻转或避让。区分已选值与键盘当前项，确认前不提交候选。嵌套弹层仅顶层接收键盘操作。

## 列表、筛选与阶段看板

- **列表面板**：可使用 `list-surface` 的 12px × 20px 内边距和 8px 外部沟槽。筛选行列间距 20px、行间距 10px；桌面标签与控件间距 10px，窄屏标签置上并采用表单 4px 间距。长标签可换行，必要信息不只显示省略号。分页位于结果后，零条数据不显示可执行的翻页。
- **工具与筛选区**：工具栏最小 46px，换行可增高；宽屏筛选列参考最小 360px、标签最小 70px，窄屏按容器宽度重排。查询/重置放网格最后一列并右对齐，允许按钮换行。批量动作复用现有工具栏，选中后不新增“已选 N 项”栏推动表格；说明当前页或跨页选择、清空与禁用项语义。
- **平面列表**：仅 `.list-surface` 内可去除整行 hover 底色，保留选中态、操作 hover 与键盘焦点；其他表格沿用实际规范。需要时移除外框、保留行分隔，不全局取消 hover。
- **可选外壳细节**：导航、顶栏搜索、头像和在线标记按项目组合，尺寸为 CSS px；不从高分屏截图物理像素反推。头像使用项目有授权的图像或已有图标/文字，占位图有邻近姓名时使用空 alt；不引入来源不明素材或通用的联系人/公司业务动作。
- **页内 Tabs** 用 14/20 常规字重，标签间距 24px，选中项用主操作色和 2px 底线，桌面命中区域至少 28px 高，触屏采用 44px。内容较多时只在页签区横向滚动。
- **组合筛选** 中相邻 Select / Input 共用控件外圆角、内部直角和单条 1px 分隔。只有当前操作的子控件使用焦点色。每个子控件有独立名称，组标签不能代替子控件的可访问名称。独立控件仍保留正常键盘顺序。
- **下拉** 使用 28px 基础选项行和上下 4px 菜单留白。浮层圆角跟随面板，宽度至少等于触发器且不超出视口。当前项和选中值分开，禁用项不可确认，长项自然增高。下拉箭头、搜索与勾选统一使用 16px Lucide SVG。
- **日期区间**：24px 高的开始/结束输入与日历图标组成单一外边框；端点各自有名称，正在编辑的端点用 `surface-editing`。标准日期样例宽屏使用双月，浮层参考 662px（快捷项 102px + 双月各 280px）；窄屏实际只渲染单月、快捷项换行，不能让整个页面横向溢出。日期点击格 28px、可见圆形日期 24px，触摸目标优先采用 44px；极窄屏日历七列可按可用宽度均分，保证至少 24px，区间与端点分别表达。日期、时区、包含边界和清空行为由业务合同决定。
- **团队选择**：范围 Select 与员工选择触发器相连；弹层宽 680px、主体基准高 320px，左侧搜索及部门/员工，右侧已选清单与清空。部门支持半选，选择数量与标签可读；窄屏上下排列，底栏确认/取消可达。搜索、移除和清空先改草稿，确认才生效；候选隐藏不删除已选，显示全部不扩大数据权限。
- **视图切换**：卡片 / 列表使用 24px 分段控件，外圆角 6px、内部直角，激活主操作底色与对应前景、无阴影。只切换呈现，保留同一查询、排序和筛选；改变查询须由交互合同明确。不要直接复用带底线的页内 Tabs 外观。
- **阶段看板**：列最小宽 290px、列间距 12px、1px 装饰边框、无圆角及阴影；表头 40px、左右 8px，顶部 3px 短色条与阶段名称同时存在。`stage-new / won / lost` 为业务阶段色，不能替换 success / error 等反馈色。列宽随空间分配，横向滚动只发生在看板；空态块参考 200px 并允许内容增高。拖拽、阶段权限和卡片字段不由空数据截图推导。
- **覆盖层**：详情抽屉常用宽 520px，上限为视口宽；正文 16px × 20px，表头 16px × 20px，底栏 12px × 24px。确认弹窗按内容选宽，常用 416px、内边距 24px。两者保留关闭、焦点陷阱、Escape 与返回触发器；窄屏正文 12px、操作可换行。遮罩使用 overlay 角色。

## 图表与交互

`chart-primary-1…13` 由当前主题强调色与白色或黑色混合，表达有序量的连续色阶。浅阶用于填充，线条、图例与文字分别核验对比度。分类系列需有可区分颜色及名称、线型或标记，避免把相邻色阶当作不同类别。明暗、零基线、单位、精度、缺失值和无数据表达由图表任务决定。

需要交互的图表使用实际 SVG / Canvas / 图表组件，支持 Hover Tooltip 及键盘或点击/触摸的等价读数入口；必要时提供数据表或文字摘要。静态展示图按用途提供摘要，不强制添加无意义 Hover。不用截图冒充可交互图表。

可操作交付中，Button、Tab、Dropdown、Input 必须实现其承诺行为；加载防重复提交，成功/失败可见，错误可恢复，禁用有原因，只读可复制。不得将所有按钮连接到 `alert()`、以 TODO 或“此处省略”交付核心行为。纯展示允许静态成果；页面结构用正常文档流、Flex / Grid，绝对定位仅用于合理浮层或局部装饰。还原已有稿时保持已指定结构；用户要求设计或优化时可以给出有依据的改动。

## 同步与适用范围

模板根 DESIGN.md 记录默认规则。主题变量覆盖文档根与 Teleport，布局、组件和动效使用语义变量。实际效果按最终样式层叠及真实组件核对。以同一内容、状态与视口比较默认、悬停、焦点、按住、选中、禁用和错误状态。保留组件来源与许可，历史 compact 和旧暗色快照仅供兼容参考。
