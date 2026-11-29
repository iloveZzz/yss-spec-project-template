# 参考资料

本文档详细介绍了 `yss-component-dto` 组件的核心数据传输对象（DTO）。这些 DTO 类被广泛应用于各个服务项目，用于规范数据交互格式。公开 HTTP/JSON 的可复用映射以 `openapi-wire-profile.yaml` 为准；本文不把 Java 字段或 getter 自动等同于 wire shape。

### 1. Result.java

**位置**: `../assets/Result.java`

通用响应包装类，用于统一 API 接口的返回格式。

**核心字段**:

- `success`: 操作是否成功 (boolean)
- `code`: Java 内部类型为 `Object`；公开 wire contract 仅允许 `string | integer | null`
- `message`: 消息描述 (String, 默认 "数据返回正常")
- `dataType`: 返回数据格式
- `tips`: 提示消息

**常用静态方法**:

- `buildSuccess()`: 构建成功响应
- `buildSuccess(String message)`: 构建带消息的成功响应
- `buildFailure(String message)`: 构建失败响应
- `buildFailure(String errCode, String message)`: 构建带错误码的失败响应

### 2. PageQuery.java

**位置**: `../assets/PageQuery.java`

用于 Application/Infrastructure 内部分页协作；是否继承按批准的工程 Profile 决定。公开 HTTP 分页请求（`*Page`）不直接继承此类，而是继承工程公共请求包唯一的公开分页基类 `BasePage extends QueryDTO`（仅声明 `pageIndex`/`pageSize`/`orderBy`/`orderDirection` 与标准校验注解，并标注 `@JsonIgnoreProperties({"offset", "needTotalCount", "tempTotalCount"})`；特定接口需 `groupBy` 时在具体 `*Page` 子类按白名单声明），避免内部协作字段进入绑定面。新 DDD 下 `BasePage` 位于 `client.dto.request.common` 并由 Application 直接接收；MVC 与既有 5 模块 DDD 留在 Web/Server 公共包并经 WebConvertor 转换。

**核心字段**:

- `pageIndex`: 当前页码 (默认 1)
- `pageSize`: 每页条数 (默认 10)
- `orderBy`: 排序字段
- `orderDirection`: 排序方向 (ASC/DESC, 默认 DESC)
- `tempTotalCount`: 临时总数字段（由分页插件回填）

**功能**:

- 提供了链式调用的 Setter 方法 (`setPageIndex`, `setPageSize` 等)。
- 自动计算偏移量 `getOffset()`。

## HTTP/JSON 映射边界

- 新 Target Profile 只使用 `com.yss.cloud.dto.result`；`com.yss.cloud.dto.response` 为 `unsupported`，不得由新契约或脚手架引入，也不自动迁移旧项目。
- 公共响应 schema 使用 `YssResultMeta`，具体 endpoint schema 使用 `allOf` 组合，并声明 `x-yss-response-wrapper`。
- `MultiResult.data` 和 `PageResult.data` 为数组；`SingleResult.data` 绑定具体 endpoint schema。不要把 `SingleResult<T>`、`MultiResult<T>` 或 `PageResult<T>` 的 Java 泛型文字直接写成 OpenAPI schema。
- `PageQuery` 的客户端字段是 `pageIndex/pageSize/orderBy/orderDirection/groupBy`；`offset`、`needTotalCount`、`tempTotalCount` 不属于客户端输入。`totalPages` 只有目标 mapper / contract evidence 证明后才进入响应契约。

### 3. CommandDTO.java & QueryDTO.java

**位置**: `../assets/CommandDTO.java`, `../assets/QueryDTO.java`

基础 DTO 抽象类，用于区分命令（写操作）和查询（读操作）对象。

- **CommandDTO**: 实现 `Serializable` 接口；当前工程采用此体系时，写操作参数优先继承。
- **QueryDTO**: 继承自 `CommandDTO`；Application/Infrastructure 内部读参数按批准 Profile 使用它或 `PageQuery`，不据此扩大公开请求字段。

## 使用场景

1. **API 响应**: 普通接口已采用 YSS wrapper 时保持 `Result` 或其派生体系。下载、流式和第三方回调按批准协议核验媒体类型、状态、Header、错误与权限边界，不强套 wrapper，也不豁免契约证据。
2. **分页查询**: `PageQuery` 用于 Application/Infrastructure 内部协作；公开 HTTP 分页请求（`*Page`）统一继承工程唯一的 `BasePage extends QueryDTO`（仅声明 OpenAPI 允许的通用分页/排序字段，`groupBy` 按需在具体 `*Page` 子类白名单声明，精确忽略 `PageQuery` 内部字段）。新 DDD 归 `client` 模块由 Application 直接消费；MVC 与既有 5 模块 DDD 经 WebConvertor 转为 Application `*PageQuery`。MyBatis 拦截器所需形状以实际 Query Port 与组件行为为准。
3. **参数封装**: 写操作 HTTP 请求使用 `*Cmd extends CommandDTO`，非分页查询使用 `*Query extends QueryDTO`，分页查询使用 `*Page extends BasePage`，保持三元命名与代码语义清晰。
