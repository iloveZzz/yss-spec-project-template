# 安装或升级程序

优先采用用户指定版本。未指定时查询所选来源的最新正式 Release，排除草稿、预发布和未来发行。固定版本、来源、完整 Rust target 与归档摘要，核实当前系统有对应资产。轻量 CLI 内嵌模板与技能，工程命令无需 Node.js 或桌面服务。YSS Desktop 独立提供工作台。

## 选择发行包

以 [YSS CLI 4.4.3](https://github.com/iloveZzz/yss-cli/releases/tag/v4.4.3) 为例，两个平台共用一份 [SHA256SUMS](https://github.com/iloveZzz/yss-cli/releases/download/v4.4.3/SHA256SUMS)。其他版本按其实际资产选择，不沿用示例版本或摘要。

| 平台 | 归档 | 在下载目录计算 SHA-256 |
| --- | --- | --- |
| macOS 13.5 及以上，Apple Silicon | `yss_4.4.3_aarch64-apple-darwin.tar.gz` | `shasum -a 256 yss_4.4.3_aarch64-apple-darwin.tar.gz` |
| Windows x64，PowerShell | `yss_4.4.3_x86_64-pc-windows-msvc.zip` | `(Get-FileHash .\yss_4.4.3_x86_64-pc-windows-msvc.zip -Algorithm SHA256).Hash.ToLowerInvariant()` |

只下载当前平台的包时，按完整文件名匹配清单中的唯一一行。对比归档本身的 64 位小写摘要，不能用解压后程序的摘要代替。来源不明、条目缺失、重复或摘要不符时停止安装。

## 已有 Rust 安装

默认使用 [GitHub 公开发行](https://github.com/iloveZzz/yss-cli/releases)，匿名读取。已确认授权升级到 4.4.3 且入口所在目录有 Rust 工具收据时，可执行以下命令。仅要求预览时止于第一条。

```text
yss upgrade --to 4.4.3 --dry-run --json
yss upgrade --to 4.4.3 --json
yss version --json
```

`--to` 指定稳定版本。目标安装不在当前程序目录时，预览和执行均显式传 `--tool-root <实际工具目录>`。核对预览中的 `targetVersion`、`target`、`archiveSha256`。同版同包且程序完整时可返回 `unchanged`。禁止降级，不强行覆盖同版本不同来源的程序。

`--source gitlab` 只访问 CLI 固定的 `https://gitlab.yss.test:9443/yss/yss-cli`，不会跟随工程的 Git 远端。仅此在线来源使用显式 CA `YSS_GITLAB_CA_FILE` 和有项目、Release、资产读取权限的受限 PAT `YSS_GITLAB_TOKEN`。核实完整项目路径、Web URL 和动态正数项目 ID。令牌只经内存中的受限请求头发送，URL、参数、日志和产物保持无凭据。

## 首次安装与离线升级

使用其他 GitLab 实例时，从用户指定项目的同一版本 Release 下载平台归档和校验清单，按上表核对。HTTP 镜像需通过可信渠道复核同一归档的摘要。双端发布相同包时可对照同版本 GitHub Release 的 SHA256SUMS。若组织策略阻止下载，保留安全设置，报告受阻文件。不要把内网地址传给 `--source`，也不要向镜像发送固定来源的令牌。`--artifact` 和 `--sha256` 必须配对，不能与 `--source` 混用。

首次安装或替换旧 Go 入口时，先核验归档摘要。检查归档根目录仅有 `yss` 或 `yss.exe` 和 `release-manifest.json`，拒绝越界、链接、重复路径与特殊文件。在独立的物理临时目录解包，核对清单的 `format: yss.release`、`formatVersion: 1`、构建来源、精确 target 和程序载荷摘要。核实后才运行新程序查看版本和帮助。初装在 Git 工作树外选择新目录或空目录，保留旧安装及收据。

```text
<已核验程序> upgrade --artifact <归档绝对路径> --sha256 <归档摘要> --tool-root <工具目录> --dry-run --json
<已核验程序> upgrade --artifact <归档绝对路径> --sha256 <归档摘要> --tool-root <工具目录> --json
<工具目录中的程序> doctor --root <工具目录> --json
```

已有 Rust 安装离线更新时可用原程序，目标指向原工具目录。使用真实物理路径，避免 `..` 和符号链接。安装后对照 `.yss/tool.json` 的 `build` 和 `archiveSha256`，分别核实程序版本、架构、来源提交、Bundle 和归档摘要。按授权更新 PATH 或入口链接，保留恢复方式，重新解析入口并运行 `yss version --json`。使用 `yss license` 查看本机程序的许可证。

遇到 `NOT_READY` 核实正式发行与平台资产。遇到 `NETWORK` 核实网络、来源、CA 或访问权限，保留原来源重试。遇到 `DIGEST_MISMATCH` 停止使用该归档，核查发行摘要。不要自动切换来源。

## 轻量 CLI 与桌面服务

为桌面打包或校验准备 CLI 时，按上节固定最新正式版，比较本机入口与发行清单的版本、target、构建来源及 Bundle 摘要。仅获打包授权时使用隔离程序，不替换用户安装。已获升级授权时，升级后同时核对终端入口与桌面服务实际调用的版本。桌面优先使用 `YSS_WORKBENCH_ENGINEERING_CLI` 指定的路径，否则按服务进程的 PATH 和平台默认目录查找。通过工作台工程目录接口核对 `processVersion` 和 `bundleDigest`。若仍命中旧版，检查覆盖路径和常驻服务，按授权重启后复核。

先核对目标版本帮助。轻量版工程命令、脚手架、团队远程客户端和 `workbench local-scan` 独立运行。使用本机在线功能时启动 YSS Desktop，在设置中选对目录，运行 `yss workbench instances --root . --json` 核实实例。多个实例匹配时指定 `--data-dir <绝对路径>`。运行 `yss workbench` 取得一次性浏览器链接后退出，`--no-open` 只显示链接。在线命令默认只复用已运行服务，兼容 `--if-running` 和 `--port 0`。

从 3.26.6 升级 CLI 保留业务库、原运行缓存、常驻偏好及在途作业。独立保留旧程序、收据和备份，升级器禁止直接降级。需要接管更早的 Rust 数据时，先在旧版本核对未完成作业、取回草稿，原始 JSON 先在旧入口转为 SQLite。经授权停服后，在桌面资源目录调用随包组件，先核对所装桌面版本的维护命令，参见[桌面维护说明](https://github.com/iloveZzz/yss-cli/blob/v4.4.3/docs/desktop-build.md)。macOS 使用 `./node-runtime/node ./app/dist/cli.js`，Windows 使用对应的 node.exe。

```text
./node-runtime/node ./app/dist/cli.js adopt --data-dir <旧库隔离副本> --backup-dir <独立新备份目录>
./node-runtime/node ./app/dist/cli.js storage-upgrade-wal --data-dir <已接管目录> --cold-backup <独立冷备文件路径>
./node-runtime/node ./app/dist/cli.js storage-downgrade-delete --data-dir <已接管目录>
```

以上操作按需单独执行。仅当已明确决定原样带入历史待恢复作业时，接管可加 `--carry-recovery-required`。保留备份、目录锁和恢复检查。恢复后在桌面设置选择目标目录。
