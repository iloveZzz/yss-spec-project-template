# 独立或用户级技能

从[公开技能仓](https://github.com/iloveZzz/yss-spec-dev-skills)选择实际存在的技能。使用 [skills CLI](https://github.com/vercel-labs/skills) 时，先读取 npm 元数据和 `node --version`，再用所选精确版本核对帮助、列出和安装技能。

```text
npm view skills@latest version engines.node --json
npx skills@<已核实版本> add iloveZzz/yss-spec-dev-skills --list
npx skills@<已核实版本> add iloveZzz/yss-spec-dev-skills --skill setup-yss-harness --agent codex
```

默认安装到当前项目。用户要求用户级安装时加 `--global`，宿主参数按实际目标填写，例如 Claude Code 使用 `--agent claude-code`。同名时先查已有来源、内容和宿主发现路径，保留用户定制。环境不适合运行 skills CLI 时，可将选定技能、引用资源与许可证放入宿主确认支持的目录。独立技能沿自身安装来源更新，受管项目按项目收据同步。
