---
name: release-yss-cli
description: 构建和校验独立 YSS CLI 发行包，按授权发布指定版本，默认目标为 macOS ARM64。
---

# YSS CLI 构建与发布

先区分构建、校验和发行，只有明确授权发行时才改动远端。默认目标仅为 macOS ARM64（`aarch64-apple-darwin`）。Windows x64 仅按明确要求追加，单平台发行不等 Windows，不沿用旧版归档。说明本次平台范围及 Windows 在线升级限制。

依据用户指定的 CLI 仓库、模板源、版本、target 和发布范围执行。先读实际 `Cargo.toml`、`rust-toolchain.toml`、构建文档与内部 `yss-bundle --help`；未发布的接口称开发构建，不宣称旧程序支持。不要补建发布脚本、测试套件或资格流程。

固定真实 CLI 与模板来源。工作树存在改动时保留实际 HEAD、工作树状态和内容摘要，不能把 HEAD 冒称全部产物来源。保留无关工作，不覆盖已有发行资产；`docs/template-release.json` 的既有标签不自动指向当前模板。

## 优先复用同一提交的产物

核对目标检出的 `.github/workflows/rust-release.yml`。按 headSha 查找已有运行，核对模板完整提交、版本、目标、构建来源和 SHA256SUMS。轻量版独立产物为 `yss-cli-macos-arm64`，Windows x64 按需手动选择 `windows`。缺少匹配产物且已获授权时，单独构建 CLI 选 `cli`。只有旧版工作流使用联合目录，按对应版本的实际清单取包。

手动选择 `macos` 并行构建 CLI 和 DSH 插件。GitHub Actions 不构建可视化桌面端。桌面和 DSH 插件各自打包，不向 CLI 提供任何运行组件。核实纯工程命令和 `workbench local-scan` 可离线运行，隔离空目录下 `workbench snapshot --json` 返回 `NOT_READY` 且目录未创建。桌面使用独立标签及非 latest 发行，CLI 保留 latest。构建不自动发行。

## 本机构建

轻量版仅需 Rust 工具链、平台编译工具与模板源码。先生成 Bundle，再编译用户程序。可给构建打包工具的 Cargo 命令增加 `--config 'profile.dev.package.miniz_oxide.opt-level=3'` 加速压缩。

```text
cargo run --locked --bin yss-bundle -- --source-root <模板绝对路径> --out assets/bundle.tar.gz
cargo build --locked --release --bin yss --target <target>
cargo run --locked --bin yss-bundle -- package --binary <实际程序> --version <Cargo中的版本> --target <target> --out <发行归档>
```

Bundle 必须先生成。只分发 `yss`/`yss.exe`；内部 `yss-bundle` 不分发。打包器从实际程序的构建记录读取来源，并核对版本和目标架构；不手写来源、不执行外平台程序取版本。用实际归档生成 `SHA256SUMS`，再用同平台新程序执行离线 `upgrade --dry-run` 验证。

Windows x86_64 MSVC 用户程序沿用实际发行工作流的 `-C target-feature=+crt-static` 配置。仅对相应用户程序构建设置 RUSTFLAGS，保留原有设置并在之后恢复，不扩散到内部打包工具。实际版本和工具链分别来自 Cargo 与工具链文件，不将本次观察到的版本写成未来发行目标。

本地与远程工作流都核对模板完整提交；修改模板来源时同步相应构建固定值，并核对产物记录，不能只改文档就称 CI 已消费新内容。跨平台分别比较 CLI/模板来源、资源、架构和摘要；文件模式差异可能导致模板快照与 Bundle 摘要不同，不要求摘要必然相同，也不能凭版本号相同忽略资源差异。

归档名为 `yss_<版本>_<完整Rust target>.tar.gz`，Windows 为 `.zip`；包内只有程序和 `release-manifest.json`。发行清单使用 `format: yss.release`、`formatVersion: 1`，工具收据 `.yss/tool.json` 由安装器生成。发行目标仅为 macOS ARM64（`aarch64-apple-darwin`）和 Windows x86_64（`x86_64-pc-windows-msvc`）。分别报告编译、静态包检查、同平台用户程序运行与正式发布；Windows 工作流只有构建和静态校验时不能称原生运行通过，也不能将交叉编译或模拟器结果称为原生验证。

Rust 在线默认 GitHub 固定仓库 `iloveZzz/yss-cli`；公开读取不携带鉴权。`--source gitlab` 显式选择固定次级来源 `https://gitlab.yss.test:9443/yss/yss-cli`，使用显式 `YSS_GITLAB_CA_FILE` 与受限 PAT `YSS_GITLAB_TOKEN`；动态核验项目 ID、完整路径、Web URL、Release 和同项目资产，资产 HEAD 必须返回真实 Content-Length。保留 TLS 主机校验，不关闭验证或发送凭据到其他来源。离线 `--artifact` 不与 `--source` 混用；不自动跨来源回退。CI Job Token 只用于受支持的 CI 身份通道；模板源码从 GitHub 固定仓库读取真实提交，不向 CI 注入 PAT。

仅构建不产生远端发行。获得对应发布授权后，默认在 GitHub 固定仓库核对实际标签与资产，用可用连接器/API 上传真实产物；仅用户选择 GitLab 时向其固定项目发布；标签创建、提交和推送仍需其真实授权。不要自动双发或在来源失败后改投其他平台。报告实际源码状态、产物及摘要、发布结果和仍未执行的平台检查。
