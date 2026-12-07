# DSH 桌面构建与打包

## 核对输入

在用户指定的 DSH 检出读取根 `package.json`、`pnpm-lock.yaml`、`docs/development.zh.md` 和 `apps/desktop/packaging/README.zh.md`。用 `git rev-parse HEAD` 和 `git status --short` 记录实际输入，步骤以该检出的脚本为准。存在未提交源码时说明实际构建使用了哪些变更。重建可能覆盖目标目录的旧产物，先核对调用方是否仍在使用，必要时在独立检出构建。

检查实际选中的 Node.js 和 pnpm。使用 `package.json` 的 `engines.node` 与 `packageManager`，保留仓库锁文件。若当前 PATH 的工具链不匹配，先找已安装的匹配版本或使用本机认可的版本管理方式。只查询时可跳过依赖和编译准备。

## 选择实际命令

以下命令在 DSH `0.2.3-alpha.4` 的源码中存在。每次先核对目标检出是否仍支持。安装依赖时从根执行 `pnpm install --frozen-lockfile`；已有匹配依赖可直接进入对应分支。

| 交付物 | 从仓库根目录运行 |
|---|---|
| 构建运行产物 | `pnpm run build:artifacts` |
| macOS Apple 芯片本地可运行应用目录 | `pnpm run package:desktop:mac:arm64:unsigned --dir` |
| macOS Apple 芯片本地 DMG | `pnpm run package:desktop:mac:arm64:unsigned` |
| 预查上一条的配置和工具 | `pnpm run package:desktop:mac:arm64:unsigned --check` |

`build:check` 读取已有产物的声明，适用于类型核对。桌面打包命令会重新构建并准备目标运行时，可以直接运行。macOS 本地无发布签名模式可在无发布凭据时使用，应用由构建器作本地 ad hoc 签名，DMG 省略发布签名及更新配置。用户明确要求其他架构或发布签名时，核对目标检出支持的入口、对应平台工具和授权，按仓库打包指南处理。保留系统保护设置。

## 核验交付

- 以本次命令打印的实际路径和对应运行日志定位产物。当前源码的目标状态在 `apps/desktop/.desktop-build/targets/<target>/`，阶段日志在 `apps/desktop/.desktop-build/packaging-runs/`。失败时优先读首个失败阶段和对应目标，复用仍适用的产物。
- 对实际 `.dmg` 或 `.zip` 计算 SHA-256。macOS 可用 `hdiutil verify` 核对 DMG 或 `unzip -tq` 核对 ZIP。对实际 `.app` 核对 Info.plist 版本、主程序架构和签名类型，使用 `codesign --verify --deep --strict` 检查包完整性。可读取包内运行时版本清单，必要时核对实际内置 CLI 或插件版本。
- 请求包含启动验收时，在目标平台用独立的 `DSH_HOME` 和 Electron 用户数据目录启动候选，按目标检出支持的启动参数执行。先核对没有误用日常 DSH 实例、原 profile 或原工作台数据。需要复验 YSS 时单独选择脱敏工程和原版宿主插件入口，记录插件来源、启用状态与实际页面结果。
- 交付时写明实际源码提交与工作树状态、宿主版本、平台、产物路径、SHA-256、签名情况及执行过的检查。目录包、DMG、应用冷启动、安装或升级、正式发布各对应自己的结果。
