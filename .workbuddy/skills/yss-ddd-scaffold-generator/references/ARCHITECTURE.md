# YSS DDD 分层职责

新建 DDD 空工程优先使用现装 CLI 支持的 `scaffold ddd`；目标架构为 6 模块布局（`*-client`、`*-domain`、`*-application`、`*-infrastructure`、`*-adapter/*-web`、`*-bootstrap`）。若现装 CLI 仅生成 5 模块，先说明 CLI 版本边界，再在授权下按 `assets/templates/pom/` 增量补齐 `*-client`。已有 5 模块 DDD 工程维护时先读取其实际架构并增量编辑，不强制整仓迁移。

### Client

- 独立对外业务契约模块（`*-client`），承载公开请求与响应契约（`*Cmd`/`*Query`/`*Page`/`*Response`、`BasePage`）及按需采用的纯声明式线协议元注解（`client.wire`）。
- 仅允许轻量契约依赖：`yss-component-dto`、`jakarta.validation-api`（Boot 2 显式选型为 `javax.validation:validation-api`）、`jackson-annotations`、`lombok (provided)`，按需 OpenAPI 注解。
- 严禁依赖 `domain`、`application`、`infrastructure`、`web`、`spring-webmvc`、`tools.jackson.databind` / `com.fasterxml.jackson.databind` 或持久化组件。
- 请求与响应严格分包，嵌套类型、继承与泛型方向完全隔离；不混用协议错误壳（协议错误响应留在 Web）。

推荐包：

```text
{base_package}.client
├── dto
│   ├── request
│   │   ├── common        // BasePage 及跨模块共享请求基类/值结构
│   │   └── {segment}     // *CreateCmd / *UpdateCmd / *Query / *Page
│   └── response
│       ├── common        // 跨模块共享响应结构（不含 HTTP 协议错误壳）
│       └── {segment}     // *Response
└── wire                  // 可选：纯声明式线协议元注解（如 @WireId / @WireVersion / @WireMoney）
```

### Domain

- 聚合根、Entity、Value Object、领域行为、不变量、Domain Event。
- 聚合持久化使用 Domain Gateway/Port，只交换 Domain Model、领域值和领域标识。
- 严禁依赖 `*-client`、Application、Infrastructure、Repository、Web、YSS DTO/Exception、Jackson、Swagger 或 Validation。
- Domain error 使用稳定领域错误标识和参数，不决定 HTTP status 或公开消息。

推荐包：

```text
{base_package}.domain.{segment}
├── model
├── gateway
├── service
└── event
```

### Application

- 定义并编排 Use Case、事务边界、幂等与跨聚合协作。
- 新 6 模块 DDD 直接接收 `*-client` 请求契约（`*Cmd`/`*Query`/`*Page`）并返回 `*-client` 响应契约（`*Response` / YSS `Result` 包装），在用例内部完成与 Domain 模型及存储/查询事实之间的转换与字段权限投影，不强制 1:1 复制同名内部 Command/Query/Result；确有跨用例复用或复杂投影时保留包内 `*Projection` 与 `*ApplicationConvertor`。（既有未迁 5 模块 DDD 继续沿用内部 Command/Query/Result。）
- 写用例调用 Domain Model/Domain Gateway，禁止将 `*-client` 契约透传给 Domain。
- 分页、列表和读模型通过 Application Query Port（使用 Application 内部查询条件与投影模型），不把 `PageQuery`、`PageResult` 或 `client` DTO 放入 Domain，也不让 Infrastructure 依赖 `*-client`。
- 不依赖 Infrastructure 或 Web。

推荐包：

```text
{base_package}.application.{segment}
├── service      // 用例服务（直接收发 client 契约）
├── port         // Application Query/事实 Port 及内部查询条件
├── projection   // 仅供 Port 与本层组装/权限投影使用的内部事实视图（按需）
└── convertor    // 确有机械转换需求时使用的包内 MapStruct 转换器（按需）
```

### Infrastructure

- 实现 Domain Gateway 和 Application Query Port。
- MyBatis-Plus Repository、PO、SQL、数据源配置和 `PO <-> Domain/Projection` MapStruct 转换位于本层。
- 严禁依赖 `*-client` 或 Web；Query Port 实现只返回 Application 内部投影/事实模型，不构造或返回 `client` DTO/Response。
- 持久化技术沿用工程基线与当前需求，具体映射和 SQL 按实际依赖实现。
- 事务边界由 Application 持有，不在 GatewayImpl 重复制造边界。

### Adapter/Web

- 保持薄 HTTP 适配：路由映射、鉴权上下文注入、Bean Validation（`@Valid`）、全局异常到 HTTP/YSS Result 的翻译（协议错误壳保留在 `rest.dto.response.common`，如 `DesignedErrorResponse`）、以及 Jackson 3 线协议编解码模块 / Spring Formatter / `@InitBinder`。
- 新 6 模块 DDD 直接复用 `*-client` 契约作为 Controller 入参与出参，直接转发 Application Service：**零 `*WebConvertor`、零业务 `rest.dto.*`、零生产 MapStruct**（`web/pom.xml` 不引入生产范围 MapStruct）。
- 既有未迁 5 模块 DDD 兼容保留 `{base_package}.rest.dto` 与构造器注入的 `@Mapper(componentModel = "spring")` `*WebConvertor`。
- Web 不直接依赖 Infrastructure，不把 Domain Model、PO 或 Mapper 作为 Controller seam。

### Bootstrap

- 组合 Web 和 Infrastructure，提供机械 Spring Boot 入口与环境配置。
- 默认配置使用 INFO。DEBUG 和 MyBatis stdout SQL 仅存在于 `application-local.yml`。

## 2. 依赖方向

```text
Web -> Application + Client
Application -> Domain + Client
Infrastructure -> Application + Domain
Bootstrap -> Web + Infrastructure
```

禁止：

- `Domain → Client / Application / Infrastructure / Web`
- `Infrastructure → Client / Web`
- `Client → Domain / Application / Infrastructure / Web / spring-webmvc / jackson-databind`
- `Application → Infrastructure / Web`
- `Web → Infrastructure`（新 6 模块 DDD 同时禁止 Web 生产源码持有 `*WebConvertor`、业务 `rest.dto.*` 或 `org.mapstruct.*`）
- Domain Gateway 接收 `client`/HTTP DTO、返回 `Response`/`VO`/`PageResult`
- Repository 把 PO 直接返回给 Application/Web

实现或审查时核对上述依赖方向，推荐通过 JUnit 架构边界测试（`LayerDependencyBoundaryTest` / `RestDtoBoundaryTest`）固化守卫。当前 CLI 生成空骨架，架构测试按实际需求另行添加。

## 3. 调用链

写模型：

```text
HTTP JSON -> Web Controller (client *Cmd + @Valid) -> Application Service (转换/编排)
  -> Domain Model/Domain Gateway -> GatewayImpl -> Repository/MyBatis -> PO
```

读模型：

```text
HTTP Page/Query -> Web Controller (client *Page/*Query + @Valid) -> Application Service
  -> Query Port -> Infrastructure Query Adapter -> Application Projection
  -> Application 字段权限投影与转换 -> client *Response
```

异常：

```text
Domain Error -> Application propagation/translation -> Web Exception Translator
  -> HTTP status + stable error code + sanitized public message
```

## 4. 生成与演进

现装 CLI 支持时生成空模块、POM、机械启动配置、Maven Wrapper 和 `.yss/scaffold.json` 来源收据。若现装 CLI 尚未内置 `*-client`（仅生成 5 模块），须明确说明版本边界并按 [资产使用边界](standalone-generation.md) 与 `assets/templates/pom/` 模板增量补齐 `*-client`。`assets/reference` 保留为教学资料，业务实现按当前需求继续；已有 5 模块 DDD 工程沿现有结构增量维护并保留用户文件。

文件生成、构建和实际运行分别报告，工程命令按任务需要使用根 `./mvnw`。
