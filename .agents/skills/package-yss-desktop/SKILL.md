---
name: package-yss-desktop
description: 构建或检查 macOS ARM64 的 YSS 工作台 Electron 桌面候选及随包 Node.js。
---

# 打包 YSS 工作台桌面版

先区分构建候选、检查已有安装包和公开发行。只核验现有候选时保留原件，记录包来源、架构和缺少的运行证据。独立 CLI 的发行由 `release-yss-cli` 处理。

先进入用户指定的 `yss-cli` 检出，未指定位置时从 `~/Projects/yss-cli` 核对目标分支。读取该检出的 `AGENTS.md` 和 `docs/desktop-build.md`，按实际构建入口选择方式。默认交付 macOS ARM64。Windows x64 仅在用户明确要求时构建或校验。

## 核对最新 YSS CLI

打包前和复用 CI 产物前，按 `setup-yss-harness` 的“安装或升级程序”查询所选发行源最新正式版，固定版本、目标平台和 SHA-256。默认查 [GitHub 最新正式版](https://github.com/iloveZzz/yss-cli/releases/latest)，排除桌面标签、草稿、预发布和未来发行。仅用户明确指定历史版本时按指定版本校验并标明差异。

桌面工程维护和 Bot 内置技能验证必须使用该版本的 Rust `yss`。核对实际路径、`yss version --json` 的版本、target、源码提交及 bundleDigest。缺失、过旧或来源不符时，按发行清单和 SHA256SUMS 校验目标归档，在隔离目录使用已验证的程序。仅有安装或升级授权时才切换用户入口。最新版本无法核实或缺目标平台资产时，继续独立打包及静态检查，明确报告联调未完成，禁止静默降级。

## 构建与交付

当前版本在本地构建可视化桌面端，按本地校验说明检查 DMG、ZIP 和 SHA256SUMS。GitHub Actions 不提供桌面构建。仅交付用户要求的产物。

- Electron 桌面使用 `workbench-node/` 的 Electron 应用、Node.js 服务和 Vue 界面。按 [Electron 本地构建与校验](references/local-build.md) 生成 macOS ARM64 DMG 和 ZIP。
- 用户指定旧版 Tauri 或构建入口为 `desktop/tauri.conf.json` 时，读取 [Tauri 候选构建与校验](references/tauri-build.md)。
- 桌面独立提供本机服务、Vue 和随包维护入口。验证无 CLI 也能启动，关闭窗口和退出遵循原常驻偏好，CLI 与 DSH 退出不停止服务。按[本地校验说明](references/local-build.md)另验最新 CLI 联调，分别报告桌面版本、实际 CLI 路径、版本及 Bundle 摘要。接管和 WAL 操作参照 `docs/desktop-build.md`，在隔离副本停服后验证锁、备份和恢复保护。DSH 插件构建从 `plugins/dsh-workbench/README.md` 进入。

本地候选记录实际 HEAD、工作树状态和参与构建的未跟踪源码。按用户选定的改动固化源码快照，已有产物用独立构建目录保护。明确要求多个平台时，共用同一份源码快照。使用远端产物时核对工作流真实构建入口、`headSha`、平台结果和产物来源。

交付目标平台安装包的绝对路径、SHA-256、版本与已完成的验证。按对应授权执行触发远端构建、签名、公证、安装、提交、推送和发行。

按授权发布到桌面独立标签 `desktop-v<版本>`，始终指定 `--latest=false`。ad-hoc 签名的包仅作为预发布候选，说明未公证。核对发布前后 CLI latest 和远端资产摘要。
