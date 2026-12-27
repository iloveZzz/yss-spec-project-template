# YSS 前端应用

Vue 3 + TypeScript + Vite，以 shadcn-vue、Tailwind CSS 4 和 Reka UI 为组件底座，内含本地 Button、Input、Popover、VueUse 与 YSS 主题。

使用 package.json 声明的 Node 与 pnpm；安装前检查父目录 workspace 是否会包含当前工程。确认环境后运行：

```sh
pnpm install --frozen-lockfile
pnpm exec modern-web-guidance search "prevent modal background scroll" --skill-version 2026_12_03-43a3eefc --telemetry=false
pnpm exec modern-web-guidance retrieve "prevent-page-scroll-under-modal-dialog" --telemetry=false
pnpm lint
pnpm typecheck
pnpm build
pnpm dev
```

页面按 `src/views/<Page>/{index.vue,components,hooks,schemas}` 组织，通用组合函数放 `src/hooks`，跨页面组件放 `src/components`。请求、API 类型与测试按任务接入。默认页面无业务请求。

读取 DESIGN.md，并沿用项目确认的原型和规范。来源与许可见 [provenance](provenance/README.md)。

`components.json` 声明 new-york-v4 风格、CSS 入口和别名，其中 `ui` 指向 `src/components/ui`，`composables` 指向 `src/hooks`。Frontend Profile 的 `shadcn-vue` 技能指导组件开发。新增组件时用兼容版本的 shadcn-vue CLI 运行 `info --json`，核对本地组件与导出，按需从 registry 添加。用 `src/styles/theme.css` 将组件需要的语义色映射到 YSS tokens。

完整初始化前端工程时，若尚未接入 YSS，在本目录执行 `yss attach --root . --profile frontend --installation skills`。用 `yss skills list --root .` 确认 `modern-web-guidance` 已安装。上面的检索应返回 `prevent-page-scroll-under-modal-dialog`，读取命令应输出该指南正文。两项均成功后，才算完成此技能的初始化。`.mwgrc` 默认采用 Baseline Widely Available 并关闭遥测。技能同步保留项目自定义配置，`.yss/scaffold.json` 只记录生成来源。

## 桌面主题

首次访问默认使用 YSS 工作台 Grok 浅色、绿色、柔和效果。运行 `VITE_YSS_APPEARANCE=true pnpm dev` 可在首页试用选择器，或将 `src/appearance/ThemePicker.vue` 放进业务设置区。入口隐藏时主题照常应用。七个主题均支持浅色、深色和跟随系统，可搜索、悬停预览、用方向键浏览、按 Enter 确认或 Esc 取消。Grok 另有五种强调色和柔和、扁平两种效果，切回时保留设置。

`src/main.ts` 按应用名初始化一次。组件调用 `useAppearance()`，用 `preview('ocean')` 预览、`preview(null)` 撤销、`apply({ theme: 'grok', mode: 'system', grokColor: 'blue', grokEffect: 'flat' })` 保存。默认保存到当前浏览器，可给 `createAppearance` 传入自有的同步读写接口。使用 `saved` 读取已确认值，`current` 包含临时预览，`notice` 给出保存异常。系统减弱动效始终生效。

主题由文档根控制。使用 `.yss-panel`、`.yss-form`、`.yss-field` 与 `.yss-fixed-column` 组合卡片、表单、字段和表格固定列。请求保护由业务状态驱动。需要等待提示时使用 `src/appearance/useWaiting.ts` 延迟显示，给装饰指示器加 `data-yss-wait`，保留可读状态。

使用 Reka 浮层时，从 `@/appearance/focus` 导入 `preserveOutsideFocus`，在内容组件上绑定 `@close-auto-focus="preserveOutsideFocus"`。已有自定义回焦逻辑时先调用它，返回 `true` 即保留用户移到的新控件。普通关闭仍回到原入口。单选菜单沿用共享样式的 4px 间隔，避免重复增加偏移。
