# DDD 分层实现路由

用于已有 DDD 工程维护和空工程生成后的业务实现。先读取实际代码、POM 和工程约定，按本次需求选择分层技能。已有 MVC Service 沿其分层增量维护，Service 持有规则与事务。

| 分层或适配器 | 权威 Skill | 边界 |
|---|---|---|
| Client | `yss-dto`，按需追加 `yss-validation`、`yss-openapi-governance` | 承载公开 `*Cmd`/`*Query`/`*Page`/`*Response` 与可选纯声明式线协议元注解；严禁依赖 `domain`/`application`/`infrastructure`/`web`、`spring-webmvc`、`jackson-databind`。 |
| ACL（仅七模块） | 按现有应用契约维护 | Application 可依赖 ACL，Infrastructure 不直接依赖 ACL。空骨架不提供授权策略。 |
| Application | `yss-application`，按需追加 `mapstruct` | 编排用例与事务，直接收发 `client` 契约并负责内部转换与字段权限投影，不复制领域规则、不向 Domain/Infrastructure 透传 `client`。 |
| Domain | `yss-domain` | 持有聚合、实体、值对象、领域行为和端口；严禁依赖 `*-client`。 |
| Infrastructure | `yss-repository`，按需追加 `yss-mybatis`、`mapstruct` | 实现持久化与查询端口，严禁依赖 `*-client`，不向 Domain 泄漏 PO、Mapper 或框架类型。 |
| Web | `yss-web-controller`，按需追加 `yss-dto`、`yss-exception`、`yss-validation` | 薄 HTTP 适配：直接复用 `client` 契约调用 Application Service，新六模块和七模块 DDD 零 `*WebConvertor` / 零业务 `rest.dto.*` / 零生产 MapStruct，异常与协议壳停留在 Web 边界。 |
| Scheduler / External Adapter | 按入口选择 `yss-application`、`yss-web-controller` 或 `yss-repository` | 只做协议、调度或外部系统适配，不承载领域规则。 |

Adapter 额外遵循以下约束：

- 新六模块和七模块 DDD 的 Web Controller 直接收发 `*-client` 契约并转发 Application Service，不造 `*WebConvertor`；既有未迁 5 模块 DDD 的 Web 适配器及第三方消息/外部回调适配器按需先转换为用例输入再调用 Application Service。
- 实现 Application 或 Domain 端口时，签名不得泄漏 `*-client` 契约、HTTP 协议壳、PO、Mapper 或第三方 SDK 类型。
- 使用 MapStruct 时统一 Spring 管理的构造器注入 Bean，禁止静态 `Mappers.getMapper(...)` 或 `INSTANCE`；新六模块和七模块 DDD 的 Web 层不引入生产范围 MapStruct。
- 维护已有结构时保留调用方行为与用户内容。架构调整按实际影响和当前授权推进。
