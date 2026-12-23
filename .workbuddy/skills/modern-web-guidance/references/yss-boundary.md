# Modern Web Guidance 与 YSS 前端栈适配边界

本参考用于说明 `modern-web-guidance` 在 YSS Vue 3 + Tailwind 4 + shadcn-vue 工程中的裁决边界、典型触发对照、浏览器基线覆盖及离线使用方式。

## 一、与既有技能的优先级与分工

优先级从高到低：

1. **目标工程约定与 `DESIGN.md`**（路由、主题 Token、目录结构、受限宿主基线）
2. **YSS 前端核心技能**（`yss-frontend-application`、`shadcn-vue`、`formkit`、`vueuse-functions`、`yss-frontend-loading`、`vue-best-practices`、`create-adaptable-composable`）
3. **`modern-web-guidance`**（Web 平台能力补充层）

| 涉及主题 | 主导技能 | MWG 适用方式 |
| --- | --- | --- |
| Dialog / Drawer / Popover / Select / Tabs / Accordion / Toast | `shadcn-vue`（`src/components/ui/**` + Reka UI） | 禁止改写为原生 `<dialog>` / `commandfor` / `<details>` 绕过组件库；仅借鉴不冲突的 CSS/A11y 细节（如 `overscroll-behavior: contain`、焦点回退、减少动态效果）。 |
| 表单结构、Schema、校验与错误回填 | `formkit` / 工程既有 `vee-validate` + Zod | 表单架构服从工程双轨/既有约定；MWG 仅补充原生表单语义属性（`autocomplete`、`inputmode`、`enterkeyhint`、autofill 与密码管理器兼容）。 |
| 监听、防抖、节流、计时、剪贴板、存储 | `vueuse-functions` | 优先使用项目锁定的 `@vueuse/core`；MWG 用于核验底层 Web API 演进与浏览器支持度。 |
| 启动、切页、骨架屏、表格刷新与异步提交 | `yss-frontend-loading` | 等待态与竞态保护归加载技能；MWG 补充 `content-visibility`、LCP 优先级与 CLS 布局稳定。 |
| 现代 CSS 布局与动效（Container Queries、Anchor Positioning、滚动条、暗色与对比度、视口单位） | `modern-web-guidance` | 先检索再落地，样式仍遵守 Tailwind 4 与 `DESIGN.md` 语义 Token。 |
| A11y、CWV（LCP/INP/CLS）、HTML 消毒、CSP、Passkeys、日期/时区与自研原语 | `modern-web-guidance` | 先检索再实现，按基线策略处理回退。 |

## 二、审查与开发的触发区别

前端审查、检查、验证和复验都触发本技能，按 [审查与验证](../SKILL.md#前端审查检查与验证) 核对。例如，审查已有 Dialog 的关闭行为时检索 `restore dialog focus`，读取命中的 `dialog` 指南。核对组件库默认回焦、调用方的事件处理和触发控件消失后的焦点位置。静态结论只覆盖代码路径，实际键盘操作需单列实测结果。纯后端审查不触发。

下列例子仅区分开发任务是否需要额外检索。

- **应当先检索**：
  - 「实现侧边栏折叠后内部卡片随容器宽度自适应排版」→ 命中 Container Queries
  - 「修复弹窗内滚动带动背景页面滚动穿透」→ 命中滚动与 `overscroll-behavior`
  - 「渲染富文本摘要并防止 XSS 注入」→ 命中 HTML Sanitization / 安全
  - 「优化首屏大图 LCP 与列表长内容渲染抖动」→ 命中 CWV / `fetchpriority` / `content-visibility`
  - 「完善登录/联系方式表单的自动填充与移动端键盘类型」→ 命中表单 autofill 与语义属性
  - 「在组件库没有对应控件时自研时间轴/吸顶对比表」→ 命中自研交互原语与现代 CSS
- **只做开发且没有平台行为变化时可跳过检索**：
  - 「用现有 Dialog、FormKit Schema 和 DataTable 拼一个列表新增/编辑页」
  - 「把按钮文案从保存改为提交，主色按 DESIGN.md 调整」
  - 「接入 Orval 生成的新接口并补 Vitest 单测」
  - 「修改 Vite、ESLint、tsconfig 或后端 Java 代码」

## 三、Vue 3 + Tailwind 4 + TypeScript 适配要点

上游指南示例均为原生 HTML/CSS/JS，落地到 YSS 前端工程时保持以下约定：

- **每实例唯一标识**：用 Vue 3.5+ `useId()` 生成表单关联 ID、`aria-labelledby` 目标及 CSS `anchor-name`（避免多实例冲突）。
- **全局与顶层 CSS 规则**：`:root`、`@starting-style`、`@property` 与传送到 `body` 的弹层样式保持非 scoped（放在语义样式层或独立样式块），防止 scoped 属性选择器失效。
- **新属性类型处理**：遇到 TypeScript DOM 类型尚未覆盖的新属性（如 `popover`、`commandfor`、`interestfor`），采用局部类型断言或绑定对象展开，不因类型报错回退到陈旧写法。
- **命令式 DOM API 与 SSR**：仅在非 Vue 虚拟 DOM 托管的节点上通过模板 ref 调用原生命令式 DOM 操作；涉及 SSR 路径时守卫 `window` / `document` / `HTMLElement`；禁止把第三方 polyfill 文件直接拷贝出 `node_modules`。

## 四、浏览器基线与工程 `AGENTS.md` 覆盖示例

模板默认策略为：**Baseline Widely Available 直接使用；Newly Available / 受限特性仅在可优雅降级或轻量原生回退时采纳，默认不引入重型外部 Polyfill**。

具体业务工程可在自家 `AGENTS.md` 中添加一行覆盖策略，例如：

- 企微内置 WebView + 移动端混合场景：
  `**Browser Support:** 以 Baseline Widely Available 为准，兼顾企业微信桌面/移动端 WebView 与 iOS Safari；Newly Available 特性必须无损降级，禁止新增外部 polyfill。`
- 现代内网桌面浏览器场景：
  `**Browser Support:** 面向 Chrome/Edge 130+，允许直接使用 Baseline Newly Available 特性，轻量特性检测即可，不编写冗余 polyfill。`

## 五、初始化和离线使用

Frontend 初始化时，按 [前端初始化](../SKILL.md#前端初始化) 实际检索一次并读取正文。新建工程使用锁定的开发依赖，安装完成后可以离线检索。内网工程可复用已有依赖、包缓存或配置好的内部 npm 源。离线且无可用包时，明确说明初始化未完成，保留项目原配置与锁文件。
