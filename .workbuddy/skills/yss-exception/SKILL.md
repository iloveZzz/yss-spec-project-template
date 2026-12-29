---
name: yss-exception
description: "接入或排查 YSS 统一异常处理，检查自动配置、错误码和 HTTP 错误响应映射。"
---

# yss-exception

从实际失败请求查明异常类型、命中的处理器和对外 HTTP 响应。对照项目契约与平台源码核对状态码、业务错误码和可见消息，避免把内部堆栈或敏感字段写入响应。

## 源码定位

按工程根 `.agents/skills/yss-skill-source-index-refresh/references/source-location.md` 确认真实位置，再从 [平台索引](references/source-index.md) 定位当前任务需要的源码。`yss-microservice-components/yss-component-exception` 仅是模块路径提示。

## 工作流

1. 修改异常行为前，按平台索引定位当前组件源码与可读取的 `readme.md`。
2. 区分业务异常、已知系统异常和未知异常。
3. 创建 YSS 组件错误时使用 `ExceptionFactory` 与 `ResultErrorCode` 约定，不临时构造无明确语义的 runtime exception。
4. 命中全局异常输出或日志配置时核验 `YssGlobalExceptionProperties`。
5. 保持异常与日志语义一致：业务异常通常不记 Error 堆栈；系统和未知异常通常需要。
6. `target-domain-model` 的稳定错误含义与参数归 Domain，不直接依赖 YSS `BizException` 或 HTTP；先验证组件 handler 优先级，再在 Web 边界翻译。
7. MVC Profile 的稳定业务错误归 service/core；Repository 保留 cause；server 持有 HTTP 映射与脱敏。不要为了复用错误码引入 Domain 层或让 core 依赖 client。分层依据 `.template-spec/agents/backend-architecture-profiles.md`。

## Boot 3/4 行为

- 以下行为在当前 `boot4-java17` 源码中保留，Boot 3 按其索引核验；Boot 2 旧工程必须读取其独立索引，旧行为只用于迁移识别。
- `GlobalExceptionAdvice` 将 `BizException` 映射到 HTTP 400；未知 `Exception`、`RuntimeException` 和 `NullPointerException` 映射到 HTTP 500，返回脱敏的 `SysException` 与 `ResultErrorCode.INTERNAL_ERROR`，不返回异常原文。
- **安全异常透传（防止 401/403 被吞成 500）**：`@RestControllerAdvice`（含自定义业务异常处理器与 `GlobalExceptionAdvice` 兜底处理器）执行在 `DispatcherServlet` 内、早于 Spring Security `ExceptionTranslationFilter`。当 Controller 或请求上下文门面（如 `RequestActors`）抛出 `AuthenticationException` / `AccessDeniedException` 时，高优先级 `@RestControllerAdvice` 必须显式匹配并**原样重抛同一异常实例**（`throw failure`），不得落入通用 `RuntimeException`/`Exception` 兜底返回 500，确保交给 `ExceptionTranslationFilter` 按契约输出标准 `401` / `403`。
- Boot 4 当前 `NoResourceFoundException` 进入通用500/A0101映射，原样DDD未声明的 `GET /` 已观察到此响应。路由缺失和业务端点成功分别核验。
- `MaxUploadSizeExceededException` 映射到 HTTP 413（`PAYLOAD_TOO_LARGE`）与 `ResultErrorCode.MAX_UPLOAD_SIZE_EXCEEDED`。
- 系统和未知失败使用 SLF4J logger；`yss.exception.level=debug` 增加 logger debug 堆栈，不调用 `Throwable#printStackTrace()`。
- 每个处理响应在 MDC 中附加或复用 trace id，并通过 `X-Trace-Id` 响应头公开；正文不含原始 localized exception 或堆栈。
- 校验绑定失败转为 `SysException(PARAM_VALIDATION_ERROR)`；修改时协同 `yss-validation` 与契约测试。

## 异常语义

- `BizException`：有明确业务含义，通常不记 Error 日志、不重试。
- `SysException`：已知系统问题，记 Error 日志，是否可重试需按场景判断。
- 未知 `Exception`：保留完整堆栈日志，是否可重试需按场景判断。

## 验收

- 核验所需依赖或 starter 已进入实际工程。
- 错误码与消息对 API 消费方有明确含义。
- 公开消息已脱敏，不暴露原始 RuntimeException 或 localized exception 细节。
- 对受影响的 `boot3-java17` / `boot4-java17` HTTP seam 验证业务 4xx、未知/runtime 5xx 与 trace header；仅上传限制影响验证 413。Boot 2 使用其独立源码与既有接口约定，不引入其他平台断言。
- 业务校验失败不归为未知系统错误。
- 未知/系统失败的堆栈保留在结构化日志中，不直接打印 stderr 或序列化给客户端。
- 重试建议与异常类型及实际用例一致。
- 已知系统失败使用 `ExceptionFactory.sysException(..., cause)`，Application 不改为无明确语义的 `RuntimeException`。
- Endpoint 测试覆盖实际受影响的失败类型；仅上传端点或上传处理变更执行上传限制测试。涉及认证/授权或全局异常处理器优先级改动时，在真实安全过滤链下验证 `AuthenticationException` → 401 与 `AccessDeniedException` → 403 未被 `@RestControllerAdvice` 吞成 500。公开消息符合所选平台合同，不泄露受保护异常细节。

## 修改边界

- 类名和配置 key 先核验当前索引与源码，不凭记忆补造。
- 使用组件已有扩展 seam，不以业务本地框架代码替换。
- 保持当前组件任务范围；扩展到其他组件须有用户要求或重新路由依据。
