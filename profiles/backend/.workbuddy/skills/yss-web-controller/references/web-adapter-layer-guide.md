# YSS Web Adapter Target Profile 指南

本页描述七模块或六模块 DDDWeb Adapter 的薄 HTTP 边界、客户端契约归属、严格线协议、YSS Result 包装、异常翻译与边界守卫。Web 只调用 Application 并直接复用 `*-client` 契约，不直接访问 Domain Gateway、Repository 或 PO，且保持 **0 个 `*WebConvertor`**。既有 5 模块 DDD 沿原位置增量维护；MVC 的 Server 按 [MVC 结构说明](profiles/layered-mvc-service.md) 调用已有 Service 并保留 Server 侧 MapStruct 转换。

## 1. 模块与包结构（七模块与六模块 DDD）

```text
{project}-client
└── {base_package}.client
    ├── dto
    │   ├── request
    │   │   ├── common/BasePage.java
    │   │   └── {segment}/*Cmd.java, *Query.java, *Page.java
    │   └── response
    │       ├── common/
    │       └── {segment}/*Response.java
    └── wire/                  # 按需：纯声明式元注解（@WireId/@WireVersion/@WireMoney）与 FieldFilteredResponse，零 jackson-databind / spring-webmvc

{project}-adapter/{project}-web
└── {base_package}.rest
    ├── common
    │   ├── wire/              # 统一 JsonMapper.Builder 严格配置；按需承载 Jackson 3 SPI、PropertyFilter、Formatter 与 WireDataBinderAdvice
    │   └── exception/         # CentralExceptionTranslator / DesignedExceptionHandler
    ├── dto/response/common/   # 仅保留 HTTP 协议级统一错误响应壳（如 DesignedErrorResponse），严禁放业务 DTO
    ├── security/              # RequestActors 等只读安全上下文门面
    └── {segment}/*Controller.java
```

- 既有 5 模块 DDD 工程若尚未迁出 `*-client`，继续沿现有 `rest.dto.*` 与 `*WebConvertor` 增量维护，不自动批量重构。

## 2. Wire 约定与严格反序列化

- Request/Response 字段必须来自当前 OpenAPI 和实际公开字段白名单，请求与响应严格分包且逐层隔离嵌套类型、集合元素、Map 值与泛型参数；禁止响应类继承或实现 `Map`/`LinkedHashMap`。
- 数据库 metadata 只补充 Java 类型候选，不能自行扩大公开字段。
- 请求 DTO 按 `cmd / query / page` 三类组织：
  - 写操作：`*Cmd extends CommandDTO`（如 `QualityRuleCreateCmd`、`QualityRuleUpdateCmd`）；
  - 非分页查询：`*Query extends QueryDTO`（如 `QualityRuleQuery`；1～2 个简单 GET 标量参数可直接用 `@PathVariable` / `@RequestParam`，3 个及以上条件收口为 `@Valid` 查询对象）；
  - 分页查询：`*Page extends BasePage`（如 `QualityRulePage`）。工程 `client.dto.request.common` 维护**唯一的** `BasePage extends QueryDTO`，仅声明 `pageIndex`、`pageSize`、`orderBy`、`orderDirection` 及标准 Bean Validation 注解（含 `@NotNull` 防止显式 `null` 破坏 `nullable: false` 契约；`pageSize` 上限以当前 OpenAPI 契约为准，默认示例 100；特定接口需 `groupBy` 时按白名单在具体 `*Page` 子类声明），并显式标注 `@JsonIgnoreProperties({"offset", "needTotalCount", "tempTotalCount"})`，不继承含内部协作字段的 `PageQuery`。
- **Boot 4 / Jackson 3 严格配置**：统一通过 Web 公共 `JsonMapper.Builder`（同时服务 `JsonMapperBuilderCustomizer` 与 `MockMvcBuilders.standaloneSetup`）开启 `FAIL_ON_UNKNOWN_PROPERTIES`、`USE_BIG_DECIMAL_FOR_FLOATS` 并对 `Textual`/`Boolean`/`Integer`/`Float` 设置 `CoercionAction.Fail`，防止只读/未知属性被静默忽略、跨类型标量强转（如 `17 → String`、`"true" → Boolean`）及大数浮点精度丢失。
- **部分更新与校验层次**：严禁手写业务级 `JsonNode` 解析器；部分更新区分“保持/清空”优先用显式清空标记（如 `clearXxx`）或独立解绑接口；确需区分省略与显式 `null` 时使用 `@JsonIgnore boolean xxxSupplied` 标记位。Bean Validation 仅负责语法/结构校验（400），业务策略校验（422）留给 Application/Domain。
- **按需线协议 SPI 与字段权限裁剪**：仅当契约要求字符串 ID/版本/金额或按字段权限区分“HIDDEN 省略键 / 可见空值保留 null”时，按 [Jackson 3 线协议 SPI 指南](../../yss-dto/references/jackson3-wire-spi-guide.md) 落地纯元注解 + Jackson 3 `SimpleModule`/`AnnotationIntrospector` + `FieldFilteredResponse` + `WireDataBinderAdvice`（`@InitBinder` 防 Spring `CustomNumberEditor` 静默兜底）。
- `orderBy` / `groupBy` 必须在 Application/Infrastructure 映射到数据库列白名单；`offset`、`needTotalCount`、`tempTotalCount` 永不进入业务绑定面。

## 3. Controller（新 DDD 薄适配）

```java
@RestController
@RequestMapping("/api/quality/quality-rule")
@RequiredArgsConstructor
@Tag(name = "质量规则管理")
public class QualityRuleController {
    private final QualityRuleService service;

    @PostMapping("/page")
    public PageResult<QualityRuleResponse> page(@Valid @RequestBody QualityRulePage page) {
        return service.page(RequestActors.subject(), page);
    }

    @GetMapping("/list")
    public MultiResult<QualityRuleResponse> list(@Valid QualityRuleQuery query) {
        return MultiResult.of(service.list(RequestActors.subject(), query));
    }

    @PostMapping
    public SingleResult<Long> create(@Valid @RequestBody QualityRuleCreateCmd cmd) {
        return SingleResult.of(service.create(RequestActors.subject(), cmd));
    }
}
```

- 只使用 OpenAPI 3 `io.swagger.v3.oas.annotations`；Swagger 2 为 `unsupported`，不存在 legacy Profile。
- Controller 不捕获通用 `Exception`，不写业务规则，不手工执行持久化分页，不注入 `*WebConvertor`。
- Controller seam 只出现 `*-client` 契约类型（及协议错误壳）与 Application Service。
- **当前操作者上下文收口**：需要已认证员工/用户主体时，不在每个端点方法重复声明 `@AuthenticationPrincipal Jwt`，统一在 Web 安全包通过轻量只读静态门面（如 `RequestActors.subject()` / `sessionId()`，直接读取 Spring Security `SecurityContextHolder` 或已接入的 `CurrentUserProvider`）获取后，以显式参数传给 Application，保持 Application 零安全框架与零 `ThreadLocal` 耦合。
  - 严禁为此引入 AOP 切面、自建第二套 `ThreadLocal`，或在 Filter/AOP 中预查数据库破坏用例层事务边界与行锁顺序；
  - 门面严格 fail-closed：上下文为空、未认证（`!isAuthenticated()`）、匿名、非预期 token 类型或 `sub` 为空白时一律抛 `AuthenticationCredentialsNotFoundException`，绝不回退 `"system"` 或 `null`；
  - `StreamingResponseBody` 等异步流端点须在返回响应实体之前于 Servlet 请求线程同步读取操作者身份，避免跨线程上下文丢失；
  - 服务端会话展示属性（来自 `HttpServletRequest` attribute）与 JWT 主体职责分离，保留在对应端点读取而不反向耦合 `RequestContextHolder`；
  - 建议在 Web 边界测试同时检查字节码类型引用与反射参数注解，防止后续代码回退在 Controller 中再次引入 `@AuthenticationPrincipal` 或 `Jwt`。

## 4. 转换层归属与兼容边界

- **七模块或六模块 DDD**：Web 层不创建 `*WebConvertor`，`web/pom.xml` 不在生产范围依赖 `org.mapstruct:mapstruct`（仅测试如需调用 Application 转换器时设为 `test` 作用域）。`client` 契约与 Domain 领域模型/Query Port 事实之间的转换与投影统一收口在 Application 层。
- **MVC 与既有 5 模块 DDD（兼容）**：仍需使用 `*WebConvertor` 时，须遵循构造器注入的纯声明式 `@Mapper(componentModel = "spring")`（见 `assets/templates/WebConvertor.java.template`），禁止静态 `INSTANCE`、禁止 0 抽象方法空壳 `@Mapper`、禁止接口常量泄漏、禁止引用 `JsonNode` 或输入异常、禁止导入 Domain Model 或 Repository PO。

## 5. Exception Translator

- Domain/Application 错误经专门 Translator 映射为现有 API 的 HTTP status、YSS error code 和消毒后的公开消息。
- Jackson 3 绑定失败（`UnrecognizedPropertyException`、`MismatchedInputException`、`InvalidFormatException`）与 Bean Validation 失败统一翻译为 `400 INVALID_REQUEST` 并附带 RFC 6901 JSON Pointer 路径。
- known business、known system、unknown/runtime 三类分别保持明确的 HTTP 状态、业务错误与脱敏策略。
- unknown/runtime 保留内部 cause/stack 用于日志，但公开响应禁止返回 `getLocalizedMessage()`。
- `@RestControllerAdvice` 运行在 `DispatcherServlet` 内且早于 Spring Security `ExceptionTranslationFilter`；所有带兜底 `Exception`/`RuntimeException` 的异常处理器（含自定义业务处理器与全局状态处理器）必须显式原样重抛 `AuthenticationException` 与 `AccessDeniedException`，防止请求上下文门面或方法鉴权抛出的安全异常被吞成 `500 INTERNAL_ERROR`，确保仍由安全过滤链输出标准 `401` / `403`。
- 复用 YSS global handler 前必须实测 auto-configuration 和 precedence；未经验证不能仅凭依赖存在宣称生效。

## 6. 直接实现与文件保护

按现有接口和代码增量修改，CRUD 需求参考 [直接实现说明](crud-generation.md)。不要求已退役生成脚本、生成合同或 Manifest 状态。

写入前检查实际仓库与授权路径，先读已有文件，保护无关用户修改、符号链接及未知内容；新建文件不覆盖现有文件。批量修改说明实际完成与失败部分，不能把部分写入称为全部成功。

## 7. 验证与推荐边界守卫范式

- 推荐在消费工程的 JUnit 边界测试（如 `RestDtoBoundaryTest` 与 `LayerDependencyBoundaryTest`）中通过字节码与反射守住以下红线（零白名单锁死；存量迁移中的工程可按子包递减白名单推进直至清零）：
  - **七模块与六模块依赖约束**：`domain ↛ client`、`infrastructure ↛ client`、`client ↛ {domain, application, infrastructure, rest, adapter, spring-web, spring-http, jakarta.servlet, tools.jackson.databind, mybatis, sql}`。
  - **Web 纯薄红线**：`G-NO-WEB-CONV`（生产源码 0 个 `*WebConvertor`）、`G-NO-REST-DTO`（`rest.dto.*` 仅保留统一错误壳）、`G-NO-WEB-MAPSTRUCT`（Web 生产源码 0 个 `@Mapper` / `org.mapstruct.*` 引用）。
  - **DTO 与响应红线**：`G-DTO-01`（零裸 `JsonNode`/`Map`/`MultiValueMap` 入参，第三方回调协议除外）、`G-DTO-02`（`@RequestBody` 与 `QueryDTO` 全量 `@Valid`）、`G-DTO-03`（零 `PageQuery` 继承与成员泄漏）、`G-CONV-02`（响应模型禁止继承 `Map`）。
  - **安全门面红线**：Controller 不直接引用 `@AuthenticationPrincipal`、`Jwt`、`JwtAuthenticationToken` 或 `@CurrentSecurityContext`。
- 按影响选择项目已有命令，优先根 `./mvnw`；实际 HTTP、序列化和异常观察用于对应结论，编译不等于接口测试通过。

## 非 CRUD 适配

认证、OAuth 回调、Cookie、流式响应及协议端点可以手工实现，不强行套 CRUD metadata；仍消费当前 wire 约定、Application seam 和平台配置。Controller 不直连 Domain Gateway，也不自行编排登录、撤销或持久化。

协议转换、Cookie/Header 处理归 Web；业务决策归 Application/Domain。异常翻译器可以依赖领域错误类型，不能据此允许 Controller 调用领域端口。

新建 DDD Web 可沿用 `rest` 布局；已有 `adapter.web` 等布局按实际工程维护。审查按模块、实际 Controller 类型和依赖方向进行，包名偏离不能让检查空匹配通过。
