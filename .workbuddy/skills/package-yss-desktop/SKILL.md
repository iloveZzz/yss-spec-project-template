---
name: package-yss-desktop
description: 构建或校验 YSS 工作台的 macOS ARM64 桌面候选。当前工作台使用 Electron 和随包 Node.js。
---

# 打包 YSS 工作台桌面版

先进入用户指定的 `yss-cli` 检出，未指定位置时从 `~/Projects/yss-cli` 核对目标分支。读取该检出的 `AGENTS.md` 和 `docs/desktop-build.md`，按实际构建入口选择方式。默认交付 macOS ARM64。Windows x64 仅在用户明确要求时构建或校验。

优先核对同一提交的 GitHub Actions 和实际工作树。独立工作流 `desktop-release.yml` 提供 `yss-desktop-macos-arm64`，核对 headSha 和 SHA256SUMS 后按本地校验说明检查 DMG、ZIP。手动联合构建可从 `rust-release.yml` 选择 `macos`，各产物独立校验。旧版按目标检出的实际工作流核对。仅交付用户要求的产物。

- Electron 桌面使用 `workbench-node/` 的 Electron 应用、Node.js 服务和 Vue 界面。按 [Electron 本地构建与校验](references/local-build.md) 生成 macOS ARM64 DMG 和 ZIP。
- 用户指定旧版 Tauri 或构建入口为 `desktop/tauri.conf.json` 时，读取 [Tauri 候选构建与校验](references/tauri-build.md)。
- 桌面独立提供本机服务、Vue 和随包维护入口。验证无 CLI 也能启动，关闭窗口和退出遵循原常驻偏好，CLI 与 DSH 退出不停止服务。工程维护按需调用兼容的本机 CLI。接管和 WAL 操作参照 `docs/desktop-build.md`，在隔离副本停服后验证锁、备份和恢复保护。DSH 插件构建从 `plugins/dsh-workbench/README.md` 进入。

本地候选记录实际 HEAD、工作树状态和参与构建的未跟踪源码。按用户选定的改动固化源码快照，已有产物用独立构建目录保护。明确要求多个平台时，共用同一份源码快照。使用远端产物时核对工作流真实构建入口、`headSha`、平台结果和产物来源。

交付目标平台安装包的绝对路径、SHA-256、版本与已完成的验证。按对应授权执行触发远端构建、签名、公证、安装、提交、推送和发行。

按授权发布到桌面独立标签 `desktop-v<版本>`，始终指定 `--latest=false`。ad-hoc 签名的包仅作为预发布候选，说明未公证。核对发布前后 CLI latest 和远端资产摘要。
