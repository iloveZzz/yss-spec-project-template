---
name: yss-web-controller
description: 按现有用例和接口约定实现或重构控制器，处理请求 DTO、响应 VO 与用例模型的转换。
---

# YSS Web 适配

按当前 API 需求、既有接口约定和用例接口，由 Agent 直接实现薄 Controller 与对外契约（`*Cmd`/`*Query`/`*Page`/`*Response`）。先读代码并增量修改，不要求生成脚本、metadata、冻结记录或正式合同。

涉及跨端字段或写入时按 `.template-spec/agents/operation-contract.md` 分别跟踪写入、查回执与重放的实际拦截和结果裁剪。核对错误包装、文件下载响应及调用方解析。

七模块或六模块 DDD的业务契约统一归属独立 `*-client` 模块，Web 层保持薄 HTTP 适配（路由、安全上下文、异常翻译、线协议编解码与响应头）且 **0 个 `*WebConvertor`、0 个业务 `rest.dto.*`、0 个生产态 MapStruct 依赖**，Controller 直接调用 Application；既有 5 模块 DDD 沿原位置增量维护；MVC 的 Server 继续按 `references/profiles` 调用已有 Service 并维护 Server 侧 MapStruct 转换。DDD 细节参考 [Web 分层](references/web-adapter-layer-guide.md)。

- 按项目根 `.template-spec/agents/backend-architecture-profiles.md` 检查嵌套字段、集合和泛型，禁止穿透 Domain Entity 或 PO；新 DDD 契约归 `{base_package}.client.dto.{request,response}.{segment}`（Web 仅保留通用错误响应壳如 `DesignedErrorResponse`），响应禁止继承 `Map`/`LinkedHashMap`。
- 请求 DTO 按 `cmd / query / page` 三分：写操作用 `*Cmd extends CommandDTO`，非分页查询用 `*Query extends QueryDTO`，分页查询用 `*Page extends BasePage`（工程唯一公共分页基类，继承 `QueryDTO` 并精确标注 `@JsonIgnoreProperties({"offset", "needTotalCount", "tempTotalCount"})`）。1～2 个简单 GET 标量参数可用 `@PathVariable` / `@RequestParam`，3 个及以上条件或分页统一收口为 `@Valid` 对象绑定。
- 当前已认证操作者从 Web 层安全上下文门面（复用 `SecurityContextHolder` 或已接入的 `CurrentUserProvider`，fail-closed 校验已认证、非匿名及主体非空，如 `RequestActors.subject()`）统一读取后再以显式参数传入用例层；不在每个 Controller 方法重复声明 `@AuthenticationPrincipal Jwt`，不为此引入 AOP、自建第二套 `ThreadLocal` 或在 Filter 预查库破坏用例层事务与锁边界。流式/异步响应须在返回流前于 Servlet 请求线程同步读取操作者身份。
- 使用项目匹配的 javax/jakarta 校验注解与统一配置的 Jackson 绑定，保留认证、授权、输入校验和错误脱敏；`@RestControllerAdvice` 须显式原样重抛 `AuthenticationException` 与 `AccessDeniedException`，避免 401/403 被兜底处理器吞成 500。严格 OpenAPI 契约（Boot 4 / Jackson 3）在共享 `JsonMapper.Builder` 开启 `FAIL_ON_UNKNOWN_PROPERTIES`、`USE_BIG_DECIMAL_FOR_FLOATS` 并禁用跨类型标量强转；严禁手写业务级 `JsonNode` 解析器，部分更新需区分“保持/清空”优先用显式清空标记（如 `clearXxx`）或独立解绑接口，确需区分省略与显式 `null` 时使用 `@JsonIgnore boolean xxxSupplied`。
- 若契约要求字符串 ID/版本/金额或动态字段级权限裁剪，按 `yss-dto` 的 [Jackson 3 线协议 SPI 指南](../yss-dto/references/jackson3-wire-spi-guide.md) 在 `client` 声明纯元注解/接口、在 Web 集中提供 `SimpleModule`/`AnnotationIntrospector`、Spring Formatter 与 `@InitBinder`（防 `CustomNumberEditor` 静默兜底）。
- 新 DDD Web 生产源码不引入 MapStruct（`web/pom.xml` 中如有测试引用降级为 `test` 作用域）；MVC Server 与既有 5 模块 DDD 的转换继续使用构造器注入的 MapStruct Bean，避免反射式通用复制。
- 认证回调、Cookie、下载和流式响应按协议需求实现，不强制套 CRUD 结构。

需要 CRUD 时参考 [直接实现说明](references/crud-generation.md)。测试与构建按实际任务选择，交付说明接口变化和已知兼容性影响。
