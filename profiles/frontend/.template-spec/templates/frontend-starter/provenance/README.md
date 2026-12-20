# 来源与许可

最小工程改编自 SCRM scrm-frontend 提交 `a5a331548bf7d2d4c46153506c4b823b4bcd14eb` 的 frontend scaffold 资源。未复制业务页面、请求演示、生成 API、mock、补丁、脚本或测试套件。

Button、Input、Popover 和 cn 工具保留 shadcn-vue 原始字节；`copied-files.json` 只登记实际保留的文件，`registry-manifest.json` 保留上游固定 revision 与组件目录信息（不是本工程已安装组件清单）。MIT 许可见 `SHADCN-LICENSE.txt`。

DESIGN 与 src/styles/tokens.css 来自 YSS 模板。src/appearance 取自 yss-design-ui 同名资产，配色与动效参照 YSS CLI 工作台。theme.css 映射组件角色。YSS 许可见 YSS-DESIGN-LICENSE.txt。生成时调整工程名及 README 入口。

依赖及其许可证通过包管理器安装。请求与 OpenAPI 按任务选用，不内置于最小工程。

`components.json` 为 YSS 编写的工程配置，描述上述现有源码，不是上游复制文件，不加入 `copied-files.json`。后续按需取得的新组件在目标应用中记录其固定来源、原始摘要与实际适配；不能把本文件或旧清单当成其已安装/验证记录。
