# 规格来源同步

仅在用户明确授权更新本工程宿主配置时执行。先核实工程、用途、现有配置和 CLI 帮助。用 `yss workbench spec-reader --help` 和 `yss workbench register --help` 核实查阅与 `--refresh-only` 能力。

以下命令从目标工程根运行。先核实工程内 `.agents/skills/setup-yss-harness/scripts/` 的配置和运行脚本齐全，实际路径归属该工程。仅安装用户级技能时，先按授权补齐工程内技能，不把钩子指向用户目录或其他仓库。下例只更新 Codex，按授权使用 `claude`、`codex`、`antigravity` 或 `pi`，明确要求全部宿主才选 `all`。

```sh
node .agents/skills/setup-yss-harness/scripts/configure-hooks.mjs --host codex --root . --dry-run
node .agents/skills/setup-yss-harness/scripts/configure-hooks.mjs --host codex --root .
node .agents/skills/setup-yss-harness/scripts/configure-hooks.mjs --host codex --root . --uninstall
```

按需选择预览、启用或卸载。启用会把本工程旧版受管条目迁到新的保存后刷新入口，保留用户自定义配置。升级技能不会改写宿主配置。旧路径仍在使用且未授权修改时，告知该宿主同步尚未迁移。配置文件损坏时保留原文。按宿主要求重新加载并核实发现。

编辑成功后，在当前工程核对 Markdown 来源，只刷新已经登记的主文件。未登记、目标不明确、服务离线或 CLI 过旧时静默跳过。不会启动服务、创建登记、保存会话内容、写入业务决定或发送提醒。来源更新以工作台回读为准。环境变量 `YSS_SPEC_HOOK=off` 可禁用，`YSS_BIN` 可指定程序，`YSS_WORKBENCH_DATA_DIR` 可指定工作台数据目录。
