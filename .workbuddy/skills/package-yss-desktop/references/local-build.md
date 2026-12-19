# Electron 候选构建与校验

## 构建输入

从 `yss-cli` 根目录执行。以 `docs/desktop-build.md` 的「Electron 本地候选」、`workbench-node/package.json`、`workbench-node/electron-builder.yml` 和 UI、Node.js 工程各自的 pnpm 锁文件为准。桌面版本取自 `workbench-node/package.json`，应用名称和身份取自打包配置。

独立桌面打包输入为 `ui/dist`、`workbench-node/dist`、生产依赖、`build/Release/workbench_lock.node`、目标平台 Node.js 运行时及配置内的桌面资源。在目标平台用匹配的 Node.js 执行 `workbench-node` 的 `build`，由 `node-gyp` 生成原生锁模块。当前打包配置直接使用这个模块（`npmRebuild: false`）。按宿主准备 Python 和 C++ 工具链。 [node-gyp 构建要求](https://github.com/nodejs/node-gyp#installation) · [electron-builder 跨平台构建](https://www.electron.build/v26/docs/features/multi-platform-build/)

桌面发行跟随当前构建环境的 Node.js，兼容范围见项目 package.json。使用同一环境安装依赖、编译原生模块和打包，切换 Node.js 后重新构建。打包脚本从运行 electron-builder 的 process.execPath 复制二进制和许可证到 `workbench-node/runtime/desktop-node/`。缺少许可证时用 `YSS_NODE_LICENSE` 指向对应版本的许可证文件。核对包内 Node.js 版本与构建环境一致。

在本次源码快照中构建。已有 `ui/dist`、`workbench-node/dist`、`build` 或 `release` 属于其他任务时，用独立检出保留它们。`electron-builder` 的默认输出为 `workbench-node/release/`。可用 `--config.directories.output` 指定本次输出目录。

## 本地候选

在相应平台从仓库根目录依次执行共用步骤，每步成功后继续。

```text
pnpm --dir ui install --frozen-lockfile
pnpm --dir ui build
pnpm --dir workbench-node install --frozen-lockfile
```

**macOS ARM64** 在 Apple 芯片 macOS 上使用 Xcode Command Line Tools 构建。当前部署目标按仓库配置取 13.5。将 `desktop_output` 设为本次输出目录的绝对路径。使用配置声明的 DMG 和 ZIP 目标。

```bash
MACOSX_DEPLOYMENT_TARGET=13.5 pnpm --dir workbench-node build
CSC_IDENTITY_AUTO_DISCOVERY=false pnpm --dir workbench-node run package --mac --arm64 --config.mac.identity=- "--config.directories.output=$desktop_output"
```

**Windows x64（明确要求时）** 在可用的原生 x64 Windows 主机或获授权的对应 CI 上构建。使用 Visual C++ 构建工具与 Windows SDK。将 `$desktopOutput` 设为本次输出目录的绝对路径。

```powershell
pnpm --dir workbench-node build
pnpm --dir workbench-node run package --win nsis --x64 "--config.directories.output=$desktopOutput"
```

GitHub Actions 的 `macos` 只构建 CLI 和 DSH 插件，`windows` 只构建 CLI。桌面包独立构建。

## 从安装包提取并核验

- macOS 对 DMG 执行 `hdiutil verify`，只读挂载后检查其中的 `.app`，完成后卸载。单独交付 ZIP 时也解压核对其中的 `.app`。用 `lipo -archs` 检查 Electron 主程序、随包 Node 和原生锁模块是否为 `arm64`。读取应用版本、最低系统版本及实际签名状态。
- 用户明确要求校验 Windows 候选时，用 7-Zip 检查 NSIS 安装器。若有内嵌应用压缩包，继续解出该载荷。检查应用主程序、`node.exe` 和 `workbench_lock.node` 的 PE Machine 是否为 AMD64（`0x8664`）。安装器引导程序的架构单独记录。
- 在 `.app/Contents/Resources` 或 Windows `resources` 中核对 `app/package.json`、`app/dist/desktop.js`、`app/dist/cli.js`、`app/build/Release/workbench_lock.node`、`node-runtime/` 内的可执行文件和许可证、`workbench-ui/index.html` 及配置列出的桌面资源。将包内运行时、原生模块和 UI 资源摘要与本次构建输出对照。
- 在目标平台用包内 Node 执行 `--version`，再用它执行包内 `app/dist/cli.js --version`。需要试跑时，用同一入口执行 `serve --data-dir <隔离空目录绝对路径> --assets <包内 workbench-ui 绝对路径> --port 0 --initialize`，用 `inspect --data-dir <同一绝对路径>` 核对服务和数据目录，完成后正常结束该服务。

## 验证实际调用的 Rust CLI

本地构建和 CI 候选均按入口技能固定的最新正式版验证。包内 `app/dist/cli.js --version` 只核对桌面维护组件。另起隔离服务前，将该进程的 `YSS_WORKBENCH_ENGINEERING_CLI` 设为已校验的 Rust `yss` 绝对路径，不复用已运行实例或旧目录缓存。

通过该实例已认证的 `GET /api/engineering/catalog` 读取 `processVersion` 和 `bundleDigest`，逐项比对指定程序的 `version --json`，并核对 `profileCatalog` 和 `skillCatalog` 可用。仅版本和摘要均匹配且目录可用时报告联调通过。缺字段、请求失败或不匹配时记录差异，核对服务进程环境与实例后复验。保护连接凭据，结束临时服务。独立记录无 CLI 启动结果，隔离验证不代表用户日常入口已升级。

记录实际 HEAD、工作树状态、源码快照、桌面及工具链版本、运行时来源、平台、产物 SHA-256 和已完成的验证。开发候选由 `package` 脚本以 `--publish never` 生成。签名、公证、真实安装、升级和迁移演练按任务授权执行并记录实际结果。正式 Electron 发行按目标检出的签名和更新配置验证对应平台。按桌面发行约定核对 CLI `/releases/latest`。
