# existing-domain-driven-maven

读取现有 Maven 模块和实际依赖。若工程采用七模块或六模块的独立 `*-client` 拓扑，保持 Web 零 `*WebConvertor` 并直接转发给 Application；若仍为存量 5 模块结构（`rest.dto.*` + `*WebConvertor`），沿原结构增量维护（`WebConvertor` 保持纯声明式且不承载业务/校验），不为局部需求擅自新建模块或批量迁移。保持权限、输入校验和错误处理。
