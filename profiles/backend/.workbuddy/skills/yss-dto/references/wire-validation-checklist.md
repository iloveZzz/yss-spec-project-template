## 检查清单

- 分页字段名是否与已批准公开协议一致；采用 YSS 分页协议时对齐 wire profile。
<a id="dto.sort"></a>
- `orderBy` / `groupBy` 是否经过 Repository 白名单映射，禁止直接拼接 SQL。
- Application Query Port / Infrastructure 是否收到批准的分页语义；Domain Gateway 不接收 `PageQuery`。
- 新增 DTO 是否与现有序列化和校验方式兼容。
- 返回结构是否和前端或上游调用方契约一致。
- 采用 YSS wrapper 的 endpoint，其 wrapper extension、`YssResultMeta`、`allOf`、具体 data schema 和方向性是否对齐；特殊协议检查实际媒体类型、状态、Header、错误与权限边界。
- 采用 YSS 分页协议时，公开 HTTP `*Page` 是否继承工程唯一的 `BasePage`（`extends QueryDTO`）而非内部 `PageQuery`，且在开启 `FAIL_ON_UNKNOWN_PROPERTIES` 时精确标注 `@JsonIgnoreProperties({"offset", "needTotalCount", "tempTotalCount"})` 而不放开其他未知属性；其他已确认协议是否逐项核对既有公开字段。公开 `totalPages` 是否有目标 mapper / fixture 证据。
- Controller、Application Service、Domain、Repository 之间是否存在 DTO/VO/DO/PO 混穿；新 DDD 工程是否满足 `domain ↛ client`、`infrastructure ↛ client` 与 `client ↛ {domain, application, infrastructure, spring-web, jackson-databind}`。
- 是否递归核对嵌套类型、集合元素、Map 值及泛型参数；请求与响应分包单向隔离，响应模型未继承或实现 `Map` / `LinkedHashMap`。
- Boot 4 / Jackson 3 严格契约接口是否通过统一 `JsonMapper.Builder` 拒绝未知/只读属性与跨类型标量强转（如数字转 String、字符串转 Boolean），且高精度小数（超过 `2^53`）未被 `Double` 截断；GET QueryString/Path 绑定是否经 `@InitBinder` 防止 Spring `CustomNumberEditor` 静默回退。
- 缺失、显式 null、空字符串、空集合及合法零值是否遵守请求/响应语义；部分更新需区分“保持/清空”时是否使用显式清空标记（如 `clearXxx`）或独立清空/解绑接口，确需区分省略与显式 `null` 时是否使用 `@JsonIgnore boolean xxxSupplied`，且未引入业务级手写 `JsonNode` 解析器。
- Bean Validation 注解是否仅负责语法/结构校验（400），未抢先拦截应由 Application/Domain 返回 422 的业务策略错误。
- 前端 Orval 或调用方是否依赖当前返回包装结构。
