# YSS Web Adapter Target Profile 指南

本页描述 DDD Web Adapter 的 HTTP 边界、Wire DTO、校验、YSS Result 包装、WebConvertor 和异常翻译。它只调用 Application，不直接访问 Domain Gateway、Repository 或 PO。MVC 的 Server 按 [MVC 结构说明](profiles/layered-mvc-service.md) 调用已有 Service。

## 1. 包结构

```text
{base_package}.rest
├── dto
│   ├── request
│   └── response
├── convertor
├── exception
└── *Controller.java
```

新 DDD 布局的 DTO 属于 Web module。既有工程沿用真实 Web/client 模块，保持 HTTP 模型与 Domain、PO 的边界。确需发布复用制品时，按当前需求评估依赖、字段暴露和兼容性，并在相应授权内修改。

## 2. Wire 约定

- Request/Response 字段必须来自当前 OpenAPI 和实际公开字段白名单。
- 数据库 metadata 只补充 Java 类型候选，不能自行扩大公开字段。
- 请求 DTO 按 `cmd / query / page` 三类组织：
  - 写操作：`*Cmd extends CommandDTO`（如 `QualityRuleCreateCmd`、`QualityRuleUpdateCmd`）；
  - 非分页查询：`*Query extends QueryDTO`（如 `QualityRuleQuery`；1～2 个简单 GET 标量参数可直接用 `@PathVariable` / `@RequestParam`，3 个及以上条件收口为 `@Valid` 查询对象）；
  - 分页查询：`*Page extends BasePage`（如 `QualityRulePage`）。工程 Web 公共包维护**唯一的** `BasePage extends QueryDTO`，仅声明 `pageIndex`、`pageSize`、`orderBy`、`orderDirection` 及标准 Bean Validation 注解（含 `@NotNull` 防止显式 `null` 破坏 `nullable: false` 契约；`pageSize` 上限以当前 OpenAPI 契约为准，默认示例 100；特定接口需 `groupBy` 时按白名单在具体 `*Page` 子类声明），不继承含内部协作字段的 `PageQuery`。
- 默认使用标准 Jackson + `@Valid` + Bean Validation 完成绑定和校验，不手写 `JsonNode` 解析器或重型自定义 Jackson 模块；部分更新确需区分“保持/清空”时，优先通过显式清空标记（如 `clearXxx`）或独立清空/解绑接口表达。
- `orderBy` / `groupBy` 必须在 Application/Infrastructure 映射到数据库列白名单。
- `offset`、`needTotalCount`、`tempTotalCount` 禁止进入 HTTP 绑定面。

## 3. Controller

```java
@RestController
@RequestMapping("/api/quality/quality-rule")
@RequiredArgsConstructor
@Tag(name = "质量规则管理")
public class QualityRuleController {
    private final QualityRuleService service;
    private final QualityRuleWebConvertor webConvertor;

    @PostMapping("/page")
    public PageResult<QualityRuleResponse> page(@Valid @RequestBody QualityRulePage page) {
        return webConvertor.toResponsePage(service.page(webConvertor.toPageQuery(page)));
    }

    @GetMapping("/list")
    public MultiResult<QualityRuleResponse> list(@Valid QualityRuleQuery query) {
        return MultiResult.of(webConvertor.toResponses(service.list(webConvertor.toQuery(query))));
    }

    @PostMapping
    public SingleResult<Long> create(@Valid @RequestBody QualityRuleCreateCmd cmd) {
        return SingleResult.of(service.create(webConvertor.toCreateCommand(cmd)));
    }
}
```

- 只使用 OpenAPI 3 `io.swagger.v3.oas.annotations`；Swagger 2 为 `unsupported`，不存在 legacy Profile。
- Controller 不捕获通用 `Exception`，不写业务规则，不手工执行持久化分页。
- Controller seam 只出现 Web Request/Response 和 Application Service。

## 4. WebConvertor

```java
@Mapper(componentModel = "spring")
public interface QualityRuleWebConvertor {
    QualityRuleCreateCommand toCreateCommand(QualityRuleCreateCmd source);
    com.example.application.query.QualityRuleQuery toQuery(QualityRuleQuery source);
    QualityRulePageQuery toPageQuery(QualityRulePage source);
    QualityRuleResponse toResponse(QualityRuleResult source);
}
```

- 使用构造器注入，不定义静态 `INSTANCE`。
- Request（`*Cmd`/`*Query`/`*Page`）→ Application Command/Query/PageQuery；Application Result → Response。Web `*Query` 与 Application `*Query` 同名时，在 Convertor 中用全限定名或用例层显式后缀区分。
- 嵌套对象、集合元素与泛型参数逐层遵守相同方向；缺失、null 和空值按项目根 `.template-spec/agents/backend-architecture-profiles.md` 与具体接口约定处理。
- 不导入 Domain Model 或 Repository PO。
- 按当前父 POM 的处理器配置核验 MapStruct processor、Lombok 与适用的 `lombok-mapstruct-binding`，验证生成实现真实编译。

## 5. Exception Translator

- Domain/Application 错误经专门 Translator 映射为现有 API 的 HTTP status、YSS error code 和消毒后的公开消息。
- known business、known system、unknown/runtime 三类分别保持明确的 HTTP 状态、业务错误与脱敏策略。
- unknown/runtime 保留内部 cause/stack 用于日志，但公开响应禁止返回 `getLocalizedMessage()`。
- 复用 YSS global handler 前必须实测 auto-configuration 和 precedence；未经验证不能仅凭依赖存在宣称生效。

## 6. 直接实现与文件保护

按现有接口和代码增量修改，CRUD 需求参考 [直接实现说明](crud-generation.md)。不要求已退役生成脚本、生成合同或 Manifest 状态。

写入前检查实际仓库与授权路径，先读已有文件，保护无关用户修改、符号链接及未知内容；新建文件不覆盖现有文件。批量修改说明实际完成与失败部分，不能把部分写入称为全部成功。

## 7. 验证

- Controller 只依赖 Application。
- WebConvertor 无 Domain/Infrastructure import，并由 Spring 注入。
- Wire forbidden fields 无法绑定。
- OpenAPI 3 注解、YSS Result wrapper、Validation namespace 与平台 Profile 一致。
- 按影响选择项目已有命令，优先根 `./mvnw`；实际 HTTP、序列化和异常观察用于对应结论，编译不等于接口测试通过。

## 非 CRUD 适配

认证、OAuth 回调、Cookie、流式响应及协议端点可以手工实现，不强行套 CRUD metadata；仍消费当前 wire 约定、Application seam 和平台配置。Controller 不直连 Domain Gateway，也不自行编排登录、撤销或持久化。

协议转换、Cookie/Header 处理归 Web；业务决策归 Application/Domain。异常翻译器可以依赖领域错误类型，不能据此允许 Controller 调用领域端口。MapStruct 处理机械字段映射，协议编码及显式领域工厂适配使用有测试的自定义方法。

新建 DDD Web 可沿用 rest 布局；已有 adapter.web 等布局按实际工程维护。审查按模块、实际 Controller 类型和依赖方向进行，包名偏离不能让检查空匹配通过。
