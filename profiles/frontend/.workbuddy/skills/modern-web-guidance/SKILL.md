---
name: modern-web-guidance
description: 检索 Google Modern Web Guidance 现代 Web 平台最佳实践，在涉及现代 CSS 布局与动效、无障碍与语义细节、CWV 性能、客户端安全、原生 Web API 或组件库未覆盖的自研交互时提供 Baseline 规范与回退策略；常规 shadcn-vue / FormKit / VueUse 拼装、纯文案或 Token 微调及后端/工具链任务不触发。
---

# Modern Web Guidance（YSS 平台补充层）

在编写或审查涉及现代 Web 平台能力的浏览器端代码前，通过 `modern-web-guidance` CLI 按需检索最新平台规范与 Baseline 兼容回退，避免沿用过时的 DOM/CSS/JS 变通方案或盲目引入重型依赖。

## 优先级与触发边界

本技能定位为 **Web 平台能力补充层**，必须服从 YSS 前端工程栈优先级：

> **目标工程约定与 `DESIGN.md` > `yss-frontend-application` / `shadcn-vue` / `formkit` / `vueuse-functions` / `yss-frontend-loading` / `vue-best-practices` > `modern-web-guidance`**

- **严禁越界替换底座**：凡可由本地 `src/components/ui/**`（shadcn-vue / Reka UI）、`FormKit` / 既有表单栈、`@vueuse/core` 或 `yss-frontend-loading` 覆盖的弹窗、抽屉、菜单、表单、监听与加载反馈，**不得**按上游指南改写为原生 `<dialog>`、`commandfor` 或绕过组件库；仅可采纳不冲突的底层增强（如 `overscroll-behavior: contain`、滚动与无障碍细节）。详见 [YSS 适配边界](references/yss-boundary.md)。
- **命中以下领域时必须先检索（Scoped Mandatory）**：
  1. **现代 CSS 布局、滚动与动效**：Container Queries、Anchor Positioning、滚动驱动动效、`@starting-style` / View Transitions、`overscroll-behavior`、滚动条样式、暗色模式/高对比度、动态视口单位（`dvh`/`svh`）与安全区。
  2. **无障碍与交互语义**：非标组件的键盘导航与焦点管理、语义化 HTML、表单 `autocomplete` / `inputmode` / autofill、移动端触摸目标与手势。
  3. **性能与 CWV**：LCP / INP / CLS 优化、`content-visibility`、`fetchpriority`、响应式图片与字体资源加载。
  4. **客户端安全与原生 Web API**：HTML 消毒（Sanitization）、CSP、Passkeys、日期/时区与国际化原生能力、文件/剪贴板等原生平台 API。
  5. **自研交互原语**：现有 `shadcn-vue` / `FormKit` / `VueUse` 未覆盖的新型自定义交互或底层 DOM 行为。
- **以下场景不触发**：常规组装现有 `shadcn-vue` / `FormKit` / `DataTable` 的业务页面、纯文案/颜色 Token/间距微调、纯业务状态/Pinia/OpenAPI 联调、测试/构建/ESLint/Vite 配置及后端或脚本任务。

## 运行命令与离线降级

本技能以薄包形式托管，运行期通过固定版本的 CLI 检索语料（要求 **Node.js ≥ 22**）：

1. **优先项目本地安装**：若目标工程 `devDependencies` 已安装 `modern-web-guidance`，执行 `pnpm exec modern-web-guidance ...`。
2. **默认按需调用**：否则优先使用 `pnpx modern-web-guidance@1.0.3 ...`（无 `pnpm` 时回退 `npx -y modern-web-guidance@1.0.3 ...`；Windows 用 `npx.cmd`）。
3. **权限与缓存**：请求命令放行时仅放行锁定命令 `pnpx modern-web-guidance@1.0.3 *`（或 `npx -y modern-web-guidance@1.0.3 *`），不放行裸 `pnpx *` / `npx *`。若 `~/.npm` 只读，可临时设置 `NPM_CONFIG_CACHE=/tmp/npm-cache`。
4. **离线或受限降级**：无外网时先尝试 `pnpx --offline` / `npx --offline`。若因离线、内网隔离或 Node 版本低于 22 导致 CLI 无法运行，**不阻塞当前任务**，按既有工程规范完成开发并在交付说明中注明「MWG CLI 不可用，相关 Web 平台条目未对照检索」。

## 标准检索与落地流程

### 1. 检索用例（Search）

使用 **2–5 个英文动作词** 描述单一 Web 平台能力或隐含 UI 原语；去除框架名（`Vue`、`Tailwind`）与业务域名词，多特性拆分为多次检索：

```sh
pnpx modern-web-guidance@1.0.3 search "<english-query>" --skill-version 2026_11_26-0b45137d
```

- 返回 `[{ "id", "description" }, ...]` 后按 `description` 筛选，命中即直接 `retrieve`，不必再跑 `list`。
- 若返回空或弱匹配，改用具体 HTML/CSS/UI 名词重搜一次（如 `overscroll`, `popover`, `container query`, `autofill`）；仍无匹配则停止检索，不硬套无关指南。

### 2. 拉取指南（Retrieve）

按逗号分隔一次拉取相关具体指南及必要的通识指南（如 `css`、`html`、`accessibility`、`performance`、`security`、`forms`）：

```sh
pnpx modern-web-guidance@1.0.3 retrieve "<id1>,<id2>"
```

若 `retrieve` 因内容超过 9.5 KB 将输出写入临时文件，使用文件读取工具完整读取该文件，不要用 `cat` 或 `head` 截断。

### 3. 过滤、基线裁决与框架适配

1. **冲突过滤**：按上述 YSS 优先级剔除与 `shadcn-vue` / `FormKit` / `VueUse` / `DESIGN.md` 冲突的原生控件替换建议。
2. **默认浏览器基线与回退**：
   - 模板默认将 **Baseline Widely Available** 视为无需回退的安全基线。
   - 对 **Baseline Newly Available** 或受限支持特性，仅在具备清晰渐进增强或轻量原生回退时采纳；**默认禁止为单个前沿特性新增重型外部 Polyfill 依赖**。
   - 若目标工程在自身 `AGENTS.md` 中声明了 `Browser Support` 策略（如企业微信 WebView、Electron 或限定版本内网浏览器），以工程声明覆盖模板默认值。
3. **Vue 3 / Tailwind 4 / Vite 适配**：
   - 保持现代特性不退化：使用 Vue `useId()` 生成每实例唯一 ID 与 `anchor-name`；`:root` 与 `@starting-style` 保持非 scoped 或置于语义样式层；新 HTML 属性在 TS 中按需断言而非删除；仅在非 VDOM 托管节点上通过模板 ref 调用原生命令式 DOM API；SSR 路径守卫 `window` / `HTMLElement`；严禁从 `node_modules` 手动拷贝文件。
4. **不要在日常任务中运行 `legacy-scan`**。

### 4. 轻量化中文披露

仅当检索到的指南**实际影响了代码实现、CSS 规则或兼容回退取舍**时，在交付说明中简短注明采用的 guide ID 与关键依据（例如：`参考 modern-web-guidance（prevent-page-scroll-under-modal-dialog）：通过 overscroll-behavior: contain 避免弹层滚动穿透`）。检索后未采纳或零命中时，无需输出额外披露段落。

## 存量现代化体检（`legacy-scan`，仅显式触发）

**仅当用户明确要求**「存量代码现代化」「扫描过时 Web 写法」「前端技术债体检」等宽泛审计时运行，不得纳入日常开发、常规 `code-review` 或 CI 门禁：

```sh
pnpx modern-web-guidance@1.0.3 legacy-scan <path> --json
```

1. **扫描并注明边界**：明确告知 `legacy-scan` 仅覆盖约 20% 具备确定性旧模式规则的指南子集。
2. **双重复核降噪**：逐条按输出中的 `keepWhen` / `dropWhen` 规则剔除误报（回退代码、封装工具、第三方代码），并额外剔除 YSS 架构有意保留的模式（如 `src/components/ui/**` 的 Reka 封装与工程表单底座）。
3. **先报告、按授权改造**：仅在用户明确要求改造时，逐条 `retrieve` 对应指南并按 YSS 优先级和基线策略实施替换，改后对变更文件复扫确认；不得为追求 0 告警而改动安全代码或回退分支。
