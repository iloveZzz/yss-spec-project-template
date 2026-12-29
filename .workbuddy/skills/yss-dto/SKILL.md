---
name: yss-dto
description: "定义或核验 YSS 命令、查询、分页与结果 DTO，核对公开 HTTP 请求和响应的字段与序列化格式。"
---

# yss-dto

用于处理 `yss-component-dto` 的使用规范和代码接入。

涉及跨端字段或写入时按 `.template-spec/agents/operation-contract.md` 核对 DTO 真实序列化和消费调用，分别验证缺失、空值、空集合、清空标志、受限结果与冲突错误。

区分内部用例模型与实际对外的 HTTP/JSON 字段。`references/openapi-wire-profile.yaml` 是可复用的机器可读映射源；OpenAPI 治理和 Draft Review 必须消费它，不得各自复制一份 wrapper 或分页字段表。

Boot 4 当前使用 Jackson 3 的 `tools.jackson` databind，JSON 注解仍来自 `com.fasterxml.jackson.annotation`。公开 wire shape 继续消费既有 wire profile，并通过目标 HTTP mapper 核验。

## 所有权边界

- 对象命名、嵌套/泛型边界和转换方向消费项目根 `.template-spec/agents/backend-architecture-profiles.md`；外部 DTO/VO 示例不改变当前 wire profile 的包装、默认值、字段或模块归属，PO/Domain 的实现形态不扩为 HTTP DTO 禁用 record。
- 先辨认实际工程架构：
  - **七模块或六模块 DDD**：公开业务契约（`*Cmd`/`*Query`/`*Page`/`*Response`）与纯声明式线协议元注解统一归属独立 `*-client` 模块（`{base_package}.client.dto.{request,response}.{segment}`，`client` 严禁依赖 `domain`/`application`/`infrastructure`/`spring-webmvc`/`tools.jackson.databind`）；Application 直接接收并返回 `client` 契约，Web 仅保留协议级错误响应壳（如 `DesignedErrorResponse`）且 0 个 `*WebConvertor`，`Domain` 与 `Infrastructure` 严禁依赖 `client`。
  - **既有 5 模块 DDD**：沿用原 Web `rest.dto.*` + `WebConvertor` 基线增量维护，不擅自批量迁移。
  - **MVC**：通用 MVC 私有 DTO 在 server、已批准公开 DTO 在 client；数据分析 MVC 公开 DTO 在 client。`service`/`core` 自有内部 Command/Query/Result，不依赖 client DTO；`server` 用 MapStruct 转换。
- `Result` / `SingleResult` / `MultiResult` / `PageResult`、`CommandDTO` / `QueryDTO` / `PageQuery` 的 canonical package、工厂方法、字段语义、默认值、枚举和禁用字段由本 skill 及 `references/openapi-wire-profile.yaml` 唯一持有。
- OpenAPI skill 只把该 profile 组合进 endpoint schema；不得从 Java getter 或本地常量反向建立第二份 wire 协议。

## 何时使用

- 用户要定义新的分页查询对象。
- 用户要统一接口返回结构。
- 用户提到 `Result`、`PageQuery`、`CommandDTO`、`QueryDTO`。
- 用户在排查分页参数、返回结构或 DTO 继承不一致问题。

## 工作方式

1. 优先沿用项目现有 DTO 体系，不重复造返回包装类。
2. 涉及真实类名、返回结构、分页字段或排障时，先读 `references/source-index.md`，再定位源码或文档。
3. 新 Target Profile 的 canonical 包固定为 `com.yss.cloud.dto.result`；`com.yss.cloud.dto.response` 为 `unsupported`，不得在新契约或脚手架输出中引入。检测到旧包时只报告边界，不自动改写；旧项目现代化须单独立项。
4. 需要设计或审查 API 时，先辨认已批准协议；采用 YSS wrapper 的普通 HTTP/JSON 接口校验 `references/openapi-wire-profile.yaml`，再把 endpoint 的具体 DTO/VO schema 组合到 wrapper。下载、流式和第三方回调按批准协议检查；Java 泛型不是 OpenAPI schema。
5. 只围绕当前 DTO 结构回答，不泛化到整个微服务理论。

## 源码索引

- 源码位置不要假设固定目录；先按工程根 `.agents/skills/yss-skill-source-index-refresh/references/source-location.md` 定位。
- 当前技能索引：`references/source-index.md`
- OpenAPI wire profile：`references/openapi-wire-profile.yaml`
- 重点源码入口通常包括 `CommandDTO`、`QueryDTO`、`PageQuery`、`PageRequestFactory`、`Result`、`SingleResult`、`MultiResult`、`PageResult`。

组件源码变化时按真实源码说明差异；只有收到索引维护请求并具备对应写入授权时，才使用 `yss-skill-source-index-refresh` 修改技能源或受管副本。读取或刷新前都先确认真实位置。

## 使用规则

- 写操作 HTTP 请求优先继承 `CommandDTO`（默认命名 `*Cmd`，如 `XxxCreateCmd`、`XxxUpdateCmd`）。
- 非分页查询 HTTP 请求优先继承 `QueryDTO`（默认命名 `*Query`）；1～2 个简单标量查询允许直接用 `@PathVariable` / `@RequestParam`，3 个及以上查询条件收口为 `@Valid` 查询对象。Application/Infrastructure 内部读参数可按项目 Profile 使用 `QueryDTO` 或 `PageQuery`。
<a id="dto.page-input"></a>
- 公开 HTTP 分页请求（默认命名 `*Page`）不直接继承含内部协作字段的 `PageQuery`；应在工程公共请求包（新 DDD 为 `client.dto.request.common`，既有 5 模块 DDD / MVC 为 Web/Server 公共包）定义**唯一的**公开分页基类（推荐 `BasePage extends QueryDTO`），只声明当前 OpenAPI 允许的 `pageIndex`、`pageSize`、`orderBy`、`orderDirection` 及标准 Bean Validation 注解（`pageIndex`/`pageSize`/`orderDirection` 保持 `@NotNull` 防止显式 `null` 绕过契约；`pageSize` 上限以当前 OpenAPI 契约为准，默认示例 100；接口确需 `groupBy` 时按白名单在具体 `*Page` 子类声明），并显式标注 `@JsonIgnoreProperties({"offset", "needTotalCount", "tempTotalCount"})`——从而在开启 Jackson 3 `FAIL_ON_UNKNOWN_PROPERTIES` 时精确隔离历史内部协作字段且继续严格拦截其他未知属性。新 DDD 由 Application 直接接收 `*Page` 后向 Query Port 传递白名单参数，MVC/既有 5 模块由 WebConvertor 转为 `*PageQuery`。
- Boot 4 / Jackson 3 下默认采用标准 Jackson 绑定与 `@Valid` 校验，**严禁按业务手写 `JsonNode` 解析器**；严格 OpenAPI 契约工程应在统一 `JsonMapper.Builder`（同时服务运行时与 `MockMvcBuilders.standaloneSetup`）开启 `FAIL_ON_UNKNOWN_PROPERTIES`、`USE_BIG_DECIMAL_FOR_FLOATS` 并禁用跨类型标量隐式强转（`CoercionAction.Fail`）。当契约确需字符串 ID/版本/金额（防 JS 53-bit 精度丢失）或动态字段权限裁剪时，按 [Jackson 3 线协议 SPI 指南](references/jackson3-wire-spi-guide.md) 采用 `client` 纯元注解 + Web 集中 SPI 底座，不把编解码器分散或泄露进 `client`。
- Controller 返回优先使用项目既有的 `Result` 或派生结果对象。
- 单对象返回优先 `SingleResult`，列表返回优先 `MultiResult`，分页返回优先 `PageResult`，前提是当前项目已采用这套体系。
- 三种泛型结果要求 `T extends Serializable`；生成的 VO/响应类型必须满足该编译约束，禁止让响应模型继承或实现 `Map` / `LinkedHashMap`。
- 采用 YSS wrapper 的普通 HTTP/JSON 响应以 `YssResultMeta` 表达公共字段，并用 `allOf` 叠加 endpoint-specific `data` / page 字段；这些响应声明 `x-yss-response-wrapper: SingleResult|MultiResult|PageResult`，不得把 `SingleResult<T>` 文字写成 schema。
- YSS wrapper 的 wire shape 不是 Java 字段清单：`success` 为 boolean，`dataType` 为 `string|null`，`code` 只允许 `string|integer|null`；不得把该 profile 的全局 `code` 放宽为任意 object。
- `MultiResult.data` 和 `PageResult.data` 对外是数组，空值按 `[]` 建模；`SingleResult.data` 按 endpoint schema 建模并显式处理 nullability。
- `PageResult` 当前稳定公共字段为 `totalCount/pageSize/pageIndex/data[]`；`totalPages` 是计算 getter，只有目标 HTTP mapper / contract fixture 证明后才能进入具体契约。
- 采用 YSS 分页协议的 `PageQuery` 客户端输入只允许 `pageIndex/pageSize/orderBy/orderDirection/groupBy`（后四项按 profile 的 optional / whitelist 规则）；`orderDirection` 只能是 `ASC|DESC`。`offset`、`needTotalCount`、`tempTotalCount` 是计算或内部协作字段，禁止从内部 `PageQuery` 泄露为客户端输入。其他已确认公开分页协议按既有字段映射，不静默改名或套用该字段表。
- `buildSuccess(...)` 各重载设置 code 的行为并不一致；实际使用时注意 `success/code/message/tips/dataType`、nullability 和三种 data shape，不能只看 data。
<a id="dto.wire-evidence"></a>
- Java getter、Lombok、`@JsonIgnore` 或默认 Jackson 结果都不是目标 HTTP wire fact；精确 wire 结论应由目标 mapper、代表性序列化案例和接口测试或等价 HTTP 观察支持；没有这些观察就说明未验证，不要求先建立冻结记录。
<a id="dto.boundary"></a>
- DTO 只表达接口契约；嵌套对象、集合元素及泛型参数也不承载 Domain Model、Repository PO 或 Application 内部模型。请求与响应严格分包且单向隔离，不能只换顶层包装仍复用内部对象或跨方向嵌套。
- 按请求方向区分字段缺失、显式 null、空字符串、空集合及合法零值；按响应方向声明可空与空集合形状。部分更新区分“保持/清空”优先通过显式清空标记（如 `clearXxx`）或独立清空/解绑接口表达；确需区分“省略”与“显式 `null`”以触发清空或业务 422 非空校验时，在请求 DTO 使用 `@JsonIgnore boolean xxxSupplied` 标记位由 setter 记录出现状态，不手写业务级 `JsonNode` 解析器。

## 检查清单

仅在 DTO/OpenAPI wire shape 受影响时读取 [wire 验收清单](references/wire-validation-checklist.md)，按当前平台和请求/响应方向执行；权威字段形状继续由 `references/openapi-wire-profile.yaml` 持有。需要字符串 ID/版本/金额编解码、Jackson 3 严格反序列化配置或动态字段权限过滤时，按需读取 [Jackson 3 线协议 SPI 指南](references/jackson3-wire-spi-guide.md)。

## 修改约束

- 不要在一个项目里混用多套返回包装类。
- 不要定义多套重复或与 wire profile 协议冲突的公开分页基类；全工程只维护一个公开分页基类（`BasePage extends QueryDTO`）并精确忽略 `PageQuery` 内部字段。
- 不要把 `com.yss.cloud.dto.response` 作为新 API 的 canonical 包，不要让响应 DTO 继承 `Map`，也不要从 Java getter 机械生成 wire schema。
<a id="dto.no-leak"></a>
- 采用 YSS 分页协议时，不要把内部 `offset`、`needTotalCount`、`tempTotalCount` 作为客户端输入；其他已确认协议按既有约定核验公开字段。不要无证据把 `totalPages` 写入所有分页响应。
- 若项目已有 `SingleResult`、`PageResult`、`MultiResult` 体系，优先保持一致。

## 按需读取

- 源码索引：`references/source-index.md`
- DTO 基类示例：`assets/CommandDTO.java`、`assets/QueryDTO.java`
- 分页基类：`assets/PageQuery.java`
- 返回结构：`assets/Result.java`
- HTTP/JSON 映射：`references/openapi-wire-profile.yaml`
- Jackson 3 严格反序列化与按需线协议 SPI：`references/jackson3-wire-spi-guide.md`

## 既有契约与特殊协议

只读审计先辨认已锁定的 wire 契约。下载、流式和第三方回调按批准协议检查媒体类型、状态、Header、错误与权限边界；不强套 Result，也不因声称“特殊接口”豁免契约证据。普通已采用 YSS wrapper 的接口继续按 wire profile 检查。旧包/旧协议差距单列迁移，不静默改锁或改公开响应。
