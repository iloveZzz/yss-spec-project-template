# YSS 工作台插件打包

在实际 YSS CLI 检出读取 `plugins/dsh-workbench/README.md` 和 `docs/build-install.md`。先确认用于同一交付组合的 Vue、YSS CLI、模板 Bundle 与插件源码。插件 Client 会引用同仓 `ui/src` 的共享类型，从包含这些输入的检出执行类型检查。以插件目录的 `packageManager` 为准选择 pnpm。DSH 源码仓与 YSS 前端所需版本各自核对。

## 普通生态插件

在 YSS CLI 仓库根执行本节。按 `docs/build-install.md` 先构建 `ui/dist` 和锁定来源的 `assets/bundle.tar.gz`，再构建 Apple 芯片 Rust 组件。核对实际二进制的目标架构、版本和源码状态。使用匹配且已有可核对来源的组件时可复用，不需要重复编译。准备插件文件时选择本次构建的检出或独立暂存，避免覆盖其他候选赖以复验的文件。

```sh
cargo build --locked --release --bin yss --target aarch64-apple-darwin
pnpm --dir plugins/dsh-workbench install --frozen-lockfile
pnpm --dir plugins/dsh-workbench run typecheck
pnpm --dir plugins/dsh-workbench run build
install -d plugins/dsh-workbench/bin/darwin-arm64
install -m 755 target/aarch64-apple-darwin/release/yss plugins/dsh-workbench/bin/darwin-arm64/yss
plugin_out="$(mktemp -d)"
pnpm --dir plugins/dsh-workbench pack --pack-destination "$plugin_out"
```

取本次命令输出的 `dsh-plugin-yss-workbench-<version>.tgz`。检查 `package/cordis.patch.yml`、Host 和 Client 构建产物、语言与图标，以及 `package/bin/darwin-arm64/yss`。核对包内 Rust 摘要与拟交付二进制一致。测试随包运行时，清除 `YSS_DSH_CLI` 覆盖并核对实际监听进程；仅凭 PATH 上的 `yss --version` 无法定位写入者。

使用普通包验收时先核对默认「仅查阅」，再按本轮授权选择是否验证原生编辑。用独立数据目录验证共享服务，记录同一 Rust 写入者和原 Vue 入口。旧服务已经占用数据目录时，先核对进程身份、在途作业和恢复方式，保持业务记录可恢复。编辑复验通过用户差异确认检查单次写入，冷重开后从插件和独立 CLI 查回同一轮及回执。

## 宿主随包集成产物

只在明确需要为宿主打包方提供嵌入产物且目标插件仍提供 `--installation` 时使用。本地打包前先完成普通包所需的 Rust 准备。

```sh
bundle_out="$(mktemp -d)"
pnpm --dir plugins/dsh-workbench run build --installation "$bundle_out/yss-workbench"
npm pack "$bundle_out/yss-workbench" --pack-destination "$bundle_out" --offline --ignore-scripts
```

按实际包检查外层组合及其随附的 `dsh-plugin-yss-workbench-runtime`。核对补丁指向外层所声明的运行模块、内层入口完整且包含目标二进制。宿主打包时应按其现行规则解包本机二进制，并由发行方负责登记可选入口、签名及升级。静态检查、构建后冷启动与正式签名安装包的干净环境验收分别记录。
