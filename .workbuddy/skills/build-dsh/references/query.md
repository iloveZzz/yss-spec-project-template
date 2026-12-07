# DSH 本机只读查询

先明确要查询的对象。需要比较来源时，分列源码检出、PATH 命令、运行中的 Desktop、插件 profile 与磁盘上的候选包。结果只包含需要的字段。

| 对象 | 查证方式 |
|---|---|
| 源码版本和构建入口 | 在指定源码根执行 `git rev-parse HEAD`、`git status --short`。查看根 `package.json` 的 `version`、`engines.node`、`packageManager` 和所需脚本。 |
| PATH 的 CLI | `command -v dsh`、`dsh --version` 和需要时的 `dsh --help`。若命令来自链接，查明它实际指向哪个安装。 |
| 正在运行的 Desktop | 先定位实际程序路径和进程。macOS 可用 `ps -axo pid,comm` 并筛选 `DeepSeek Harness`，区分主程序和 Helper。用运行实例对应的 `.app/Contents/Info.plist` 查版本，用 `file` 查主程序架构。安装目录和运行路径有冲突时，以运行路径为准。 |
| 插件 | 核实目标实例的 `DSH_HOME` 与 profile，Desktop 常用 `desktop`，默认 home 通常为 `~/.dsh`。从该 profile 的 `package.json` 选择该插件的依赖是否存在、是否在 `dsh.profile.bundles`，从对应 `node_modules` 包的 `package.json` 查实际版本和 `engines.dsh`。插件设置里的启用记录只证明配置；实际加载由目标进程的插件界面或诊断结果证明。 |
| 候选包 | 在打包日志给出的目录核对文件名、完成记录和 SHA-256。对 `.app` 可用 `plutil -extract CFBundleShortVersionString raw <Info.plist>`、`file <主程序>`、`codesign -dv --verbose=2 <应用>`，对归档使用 `shasum -a 256 <文件>`。同版本的多个包用摘要区分。 |

只读查询继续沿用已在运行的应用和 profile；查插件时避免启动可能初始化或重写配置的命令。获取故障信息时优先使用当前实例的诊断入口和日志，只摘录相关行并去除凭证、请求内容和个人数据。页面已经显示但接口报错时，沿该接口定位实际响应者和监听进程，再比对各组件版本。YSS 插件与旧 YSS 工作台服务共用同一数据目录时，分别核对宿主插件版本与实际写入服务的可执行文件。
