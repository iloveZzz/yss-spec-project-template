# YSS 工作台插件打包

在实际 YSS CLI 检出读取 `plugins/dsh-workbench/README.md`。核对插件版本、宿主接口、共享协议类型及图标。轻量版两种插件都通过协议 v2 直连 YSS Desktop，不改 DSH 内核。旧版维护以对应提交为准。

## 普通生态插件

在仓库根执行下列命令。使用插件锁定的 pnpm 版本，构建无需 Rust、CLI、桌面包或 Vue 产物。

```sh
pnpm --dir plugins/dsh-workbench install --frozen-lockfile
pnpm --dir plugins/dsh-workbench run typecheck
pnpm --dir plugins/dsh-workbench run build
plugin_out="$(mktemp -d)"
pnpm --dir plugins/dsh-workbench pack --pack-destination "$plugin_out"
```

核对本次 `dsh-plugin-yss-workbench-<version>.tgz` 的 SHA-256、补丁、Host 和 Client 入口、语言与图标。检查两种包都没有 bin 目录、原生 CLI 和工作台服务。CI 的 `yss-dsh-plugin` 产物使用 ordinary、installation 两个目录区分同名包。

用 `YSS_DSH_DATA_DIR` 指向桌面选定的隔离目录。停服时验证提示启动 YSS Desktop，启动后重连，核对一次性授权、Spec 上下文和原生会话。按实际包的能力和授权核对只读审查、差异确认、单次写入及回执。响应丢失先按原请求号读回。退出或卸载插件后服务和在途任务应继续。不要在日志中输出凭证。

## 宿主随包集成产物

按需求提供宿主集成包。复用插件依赖和检查结果，使用全新输出目录。

```sh
bundle_out="$(mktemp -d)"
pnpm --dir plugins/dsh-workbench run build --installation "$bundle_out/yss-workbench"
npm pack "$bundle_out/yss-workbench" --pack-destination "$bundle_out" --offline --ignore-scripts
```

检查外层补丁指向其声明的 `dsh-plugin-yss-workbench-runtime` 模块，核对内层 JS 入口、语言及图标。发行方负责可选入口、签名和升级。分别说明包结构、实际宿主联调和签名安装包验证结果。
