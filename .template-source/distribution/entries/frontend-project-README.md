# __YSS_PROJECT_NAME__

Frontend 项目入口见 [AGENTS.md](AGENTS.md)。默认安装 25 项工程与协作技能（含 `yss-home-repo` 与 `prototype-review`），可用库共 37 项。设计、A2UI 动态原型、逻辑原型和业务词汇维护按需补装。

全团队工作方式见[用户手册](.template-spec/user-guide/用户手册.md)，团队讲义、演示和练习见[培训材料](.template-spec/user-guide/培训材料.md)，前端接入见[Frontend 教程](.template-spec/user-guide/cli/tutorial-frontend.md)。

完整案例见[客户跟进项目 Demo](.template-spec/user-guide/客户跟进项目全生命周期Demo.md)，沿同一项目学习技能协作、研发、问题修复与测试环境交付。

- 技能：`.agents/skills/`；业务词汇：`CONTEXT.md`；方法参考：`.template-spec/`。
- 明确研发由 `implement` 协调，显式拆票由 `to-tickets` 按业务或工程意图组织；局部开发和只读 review 可直接进入专业技能。
- PR/MR 正文草稿使用默认技能 `pr`，通过 PR/MR 交付选定材料使用 `yss-deliver-pr-mr`。用户明确要求复盘 Agent 会话时可补装 `retro`。
- 使用 `yss-frontend-application` 承接选定规格、高保真原型及已有 `prototype-review` 结论，按项目的 `shadcn-vue` 组件、主题和服务实现已确认的体验。加载与过渡使用 `yss-frontend-loading`，按实际请求与回执实现。`vueuse-functions` 随包提供官方函数索引及离线参考，可按项目版本选用组合式函数。
- Vue 或 Nuxt 工程的 FormKit 表单、验证、Schema 和自定义输入使用 `formkit`，按目标项目版本查阅官方资料，沿用已有的 shadcn-vue 组件和主题。FormKit npm 依赖按任务采用。
- Frontend 必装 `modern-web-guidance`。新建、接入或首次同步到新版技能后，按项目根 `.agents/skills/modern-web-guidance/SKILL.md` 完成初始化，在目标工程检索并读到指南正文。未成功时说明原因和待补步骤，不将安装成功算作初始化完成。
- 前端审查、检查、验证和修复复验必须触发 `modern-web-guidance`。围绕本次改动检索并读取匹配指南，在工程规范结论中注明指南 ID、核对证据和未验证范围。初始化记录不能替代本次核对。
- 前端命令优先 `pnpm`，依赖、启动和构建命令以实际工程为准；此安装只提供技能与入口，不生成 Vue 应用。
- 支持 frontend 的 CLI 可用 `yss skills list --root .` 查询，`yss skills ensure yss-design-ui --root .` 补装设计能力，`yss sync --root . --dry-run` 预览同步。

完整交付说明设计依据、实现范围、运行方式、工程与浏览器验证及真实接口状态。模拟运行明确待联调，未执行的检查不声称通过。无关文件与本地修改保留，提交、推送、部署和发布使用对应授权。

新建 Vue 工程使用 CLI 3.3.0 起支持的 `yss scaffold frontend --project-name my-frontend --output-dir .`，父目录须存在且目标须不存在，先查看实际帮助。需要技能再单独 attach skills，应用源码与技能资源分开维护。
