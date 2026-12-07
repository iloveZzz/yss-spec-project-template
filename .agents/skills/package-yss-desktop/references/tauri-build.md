# Tauri 候选构建与校验

为明确指定的 Tauri 版本或检出构建时，按该检出的 `docs/desktop-build.md`、`desktop/tauri.conf.json` 和 `.github/workflows/desktop-build.yml` 核对命令。下面的命令从 `yss-cli` 根目录起步。使用专门的构建目录或本次获准写入的构建产物位置。已有的 `ui/dist`、`assets/bundle.tar.gz` 和 `desktop/binaries` 也可能含有其他任务的生成物。

## 共用构建输入

- 核对目标架构、`rust-toolchain.toml`、UI 的 Node/pnpm 约束、候选工作流中的 Tauri CLI 版本和模板提交。优先使用已满足约束的工具。
- 与 CI 对齐时，使用工作流固定提交的干净模板 Git 检出，并核对实际 commit。用户指定本地模板时，记录真实 commit、工作树状态与 Bundle 摘要。
- 依次执行以下命令。将示例路径替换为实际模板检出。保存 Bundle 生成器的 JSON 输出并将其中的 `sha256` 与文件实测摘要对照。

```text
pnpm --dir ui install --frozen-lockfile
pnpm --dir ui typecheck
pnpm --dir ui lint
pnpm --dir ui build
cargo run --locked --bin yss-bundle -- --source-root <模板 Git 工作树绝对路径> --out assets/bundle.tar.gz
```

检出要求构建终端页面时，执行 `pnpm --dir ui build:desktop-terminal`。

候选配置写入构建临时目录，例如 `candidate.json`，内容为 `{"bundle":{"createUpdaterArtifacts":false}}`。Tauri CLI 使用工作流锁定版本，必要时用 `npm install --prefix <临时工具目录> --no-save --no-package-lock --ignore-scripts @tauri-apps/cli@<版本>` 安装，再从该目录用 `node .../node_modules/@tauri-apps/cli/tauri.js --version` 核对。构建命令中的 `tauri_cli` / `$tauriCli` 需要指向这个 JS 入口，`candidate_config` / `$candidateConfig` 需要指向临时配置的绝对路径。Cargo 使用非默认输出目录时，从 `cargo metadata --locked --no-deps --format-version 1` 读取 CLI 的 `target_directory`，并替换示例的 `target`。用 `cargo metadata --manifest-path desktop/Cargo.toml --locked --no-deps --format-version 1` 单独定位桌面输出。

跨主机构建本地改动时，在目标宿主临时检出同一 HEAD。通过获授权的渠道传输本次构建需要的已跟踪变更（含删除）和选定的未跟踪源码。传输范围限于构建输入，排除凭证、用户数据和原仓库的 `.git`。Windows 临时检出使用与矩阵一致的 `core.autocrlf=false`，核对实际输入和构建来源。缺少合适的传输或构建环境时，先交付当前宿主可验证的产物。

## macOS ARM64

在 ARM64 macOS 上逐步执行，每步成功后继续。最终候选位于桌面输出目录的 `aarch64-apple-darwin/release/bundle/dmg/`。

```bash
(
  set -e
  cargo build --locked --release --bin yss --target aarch64-apple-darwin
  mkdir -p desktop/binaries
  cp target/aarch64-apple-darwin/release/yss desktop/binaries/yss-aarch64-apple-darwin
  cd desktop
  node "$tauri_cli" build --ci --no-sign --no-bundle --target aarch64-apple-darwin --config "$candidate_config" -- --locked
  CI=true TAURI_BUNDLER_DMG_IGNORE_CI=true node "$tauri_cli" bundle --ci --no-sign --target aarch64-apple-darwin --bundles dmg --config "$candidate_config"
)
```

要生成仓库配置的 Finder 安装窗口布局，打包会话需要现成的 Finder 自动化权限。无交互会话可省略 `TAURI_BUNDLER_DMG_IGNORE_CI=true` 生成开发用 DMG，并在交付时说明布局跳过。用 `hdiutil verify` 检查 DMG，再只读挂载到临时目录。对 `.app/Contents/MacOS/` 中的程序运行 `lipo -archs`，对照主程序与 sidecar 摘要。在原生架构运行包内 `yss version --json`，验证完毕后卸载映像。

## Windows x64（明确要求时）

在现有 x64 Windows 主机上使用可用的 MSVC 构建工具、Windows SDK 和 NSIS，或沿用现有原生矩阵。下面示例使用 PowerShell 7.4 及以上。最终候选位于桌面输出目录的 `x86_64-pc-windows-msvc/release/bundle/nsis/`。

```powershell
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
$target = 'x86_64-pc-windows-msvc'
$priorRustFlags = $env:RUSTFLAGS
$priorEncodedRustFlags = $env:CARGO_ENCODED_RUSTFLAGS
try {
  $env:CARGO_ENCODED_RUSTFLAGS = $null
  $env:RUSTFLAGS = '-C target-feature=+crt-static'
  cargo build --locked --release --bin yss --target $target
  $env:RUSTFLAGS = $null
  New-Item -ItemType Directory -Path 'desktop/binaries' -Force | Out-Null
  Copy-Item -LiteralPath "target/$target/release/yss.exe" -Destination "desktop/binaries/yss-$target.exe"
  Push-Location desktop
  try {
    node $tauriCli build --ci --no-sign --no-bundle --target $target --config $candidateConfig -- --locked
    node $tauriCli bundle --ci --no-sign --target $target --bundles nsis --config $candidateConfig
  } finally {
    Pop-Location
  }
} finally {
  $env:RUSTFLAGS = $priorRustFlags
  $env:CARGO_ENCODED_RUSTFLAGS = $priorEncodedRustFlags
}
```

使用 7-Zip 按 `-tNSIS` 提取载荷，检查包内 `yss.exe` 和桌面程序的 PE Machine 为 AMD64（`0x8664`）。NSIS 启动程序可以是 x86。核对包内 sidecar 的长度和 SHA-256 与本次新构建一致。在可用的原生 Windows 上运行包内 `yss.exe version --json`。若要验收安装器，可使用获授权且已有的独立 Windows 用户；在已有 YSS 的同一账户指定其他安装路径，仍会共用安装和卸载注册表记录。

## 核对候选来源

- 检查候选对应实际输出的唯一安装包，核对桌面 `Cargo.toml` 和 `tauri.conf.json` 版本，计算安装包 SHA-256。
- 记录桌面和 CLI 版本、目标 triple、实际源码提交及工作树状态、模板提交与 Bundle SHA-256、包内 sidecar SHA-256。已知时保留 `version --json` 的源码快照以及实际平台和工具链。附上安装包摘要和验证结果。
- 报告实际做过的架构检查、原生版本命令和桌面或 Pi 验收，并注明覆盖的平台及版本。

## 现有 CI 与发行

使用仓库的 Tauri `Desktop candidate build` 时，核对 run 的 `headSha`、目标平台 job 和对应的 artifact。对照 `candidate.json`、`yss-build.json`、`bundle-build.json` 和 `SHA256SUMS`。触发工作流须有对应授权。使用已有 GNU 交叉工具链的开发候选应记录实际 Rust target、PE 架构和已完成的校验。

签名候选按该检出的 `.github/workflows/desktop-signed-candidate.yml` 与发行说明执行。使用指定凭证渠道，分别核对系统签名、Tauri updater 签名和 macOS 公证。经授权发行时使用 `desktop-v<SemVer>` 和 `make_latest=false`，发行前后核对 CLI `/releases/latest`。
