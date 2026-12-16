# 我的文件 · OpenUI 交互验证

[本机原型](http://127.0.0.1:5497/) · [同尺寸拖动对比](http://127.0.0.1:5498/) · [离线对比页](compare.html)

2026-12-16 按用户提供的 ProcessOn 文件工作区截图制作独立样例。沿用 yss-openui-prototype 的 Vue 3、OpenUI Vue Lang 1.3.0、RevisionSurface 和 QueryForm。截图是本次视觉参考，没有迁移其他工程或更改技能。使用 Node 26、pnpm 10.32.1。进入本目录执行 `pnpm install --frozen-lockfile`，之后可用 `pnpm dev` 编辑，或 `pnpm typecheck && pnpm build && pnpm preview --port 5497 --strictPort` 重启预览。对比页可在本地直接打开，右侧截图固定为本次构建结果。

## 尝试改稿

从右上角头像打开“修改页面组合”。选择“文件前移”和“排序按钮前移”，核对差异后应用。再在搜索状态试“隐藏更新时间”，可撤销、重做。改稿不重建文件集合。编辑器中的导出只保存设计，下载图标导出当前可见文件清单。刷新恢复初始样例。

[page.oui](src/page.oui) 声明 FileNavigation、SearchHeader、FileToolbar、FolderGrid、FileGallery、FileActions 六个区块。[App.vue](src/App.vue) 注册区块、可调整参数与动作，[files.ts](src/files.ts) 维护目录、查询、排序和本地状态。用 [Artwork.vue](src/Artwork.vue) 在每张卡片内独立显示对应参考素材。字标和头像同样从附件局部取用，文件名、日期、按钮和导航由界面实际渲染。

## 实测结果

- 冻结锁文件离线安装、类型检查和 Vite 构建通过。Chrome 以 [3961 × 1487](screens/reference-size.png) 对照原图。初态 3 个文件夹和 16 张卡片，8 列。搜索框左上角为 (584,54)，首文件夹 (584,341)，首图 (586,519)。字形、图标笔画及省略位置存在小幅差异。
- 检查 [1440 宽桌面](screens/desktop.png) 和 [390 宽触控模拟](screens/narrow.png) 整页。两端实测进入 12 项和空目录、搜索和无结果恢复、筛选两张思维导图、按时间排序、切换列表和网格、新建空名和同名拦截、打开预览、收藏、重命名、回收及还原、最近与协作、建文件夹、导入测试图片、从模板创建、AI 模拟、改稿隐藏日期及撤销。另在桌面验证快捷键、导出清单、通知和区块调序。将 FileGallery 换成未注册组件时应用被禁用，放弃后 16 张卡片仍在。对比页已核对两图尺寸、切换按钮和键盘调整。
- 仅用本地会话数据。部分原图省略的文件名、第二行日期和目录内容是演示补值。搜索覆盖模拟名称、类型和主题词，不读取真实文档正文。图片导入使用浏览器本地 URL，其他文件仅展示名称。AI 助手按固定规则生成示意图，无模型调用。未连接 ProcessOn 账号、云端协作或真实图表编辑器。附件原图作为本地素材随工程保留，未经外发或发布。
