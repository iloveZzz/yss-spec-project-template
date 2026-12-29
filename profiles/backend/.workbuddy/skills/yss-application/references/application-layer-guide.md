# YSS Application Target Profile 指南

本页描述七模块或六模块 DDD（含独立 `*-client`）中 Application 的用例边界与 `application` 布局。既有未迁 5 模块 DDD 沿用真实模块、内部 Command/Result 与包名维护职责，MVC Service 的事务、幂等与转换读取 [MVC 用例说明](profiles/layered-mvc-service.md)。

## 1. 职责

- 定义 Use Case Service 与内部查询/事实 Port。
- 七模块或六模块 DDD 中，Application 直接以独立 `*-client` 对外契约（`*Cmd`/`*Query`/`*Page`/`*Response` 及 YSS `Result` 包装）作为用例入口与出口，在用例内部完成与 Domain 模型及 Query Port 内部事实之间的转换与字段权限投影；不强制 1:1 复制同名内部 Command/Query/Result，仅在确有跨用例复用、复杂视图组装或隔离需要时保留包内 `*Projection`/内部输入输出模型。
- 编排 Domain Model、Domain Service 和 Domain Gateway。
- 定义写用例事务边界、幂等和事件发布时点。
- 为分页、列表和投影查询定义 Application Query Port（使用 Application 内部查询条件与内部投影模型，不向 Infrastructure 暴露 `*-client` 契约）。
- 事实、规则与编排的归属遵守项目根 `.template-spec/agents/backend-architecture-profiles.md`；允许 Infrastructure 实现本层 Port，不允许其调用具体用例 Service。
- 传播或转换领域错误语义，但不决定 HTTP status 和公开消息。

Application 不依赖 Infrastructure 或 Web（不引入 HTTP 协议错误壳、Spring MVC/Servlet 类型或 Repository PO），同时严禁将 `*-client` 契约透传给 Domain Gateway 或 Infrastructure Query Port。

## 2. 包结构

七模块或六模块 DDD 按需组织以下子包，不制造空包：

```text
{base_package}.application.{segment}
├── service      // 用例服务（直接收发 client 契约）
├── port         // Application Query/事实 Port 及内部查询条件
├── projection   // 仅供 Port 与本层组装/权限投影使用的内部事实视图（按需）
└── convertor    // 仅在存在机械转换需求时保留的包内转换器（按需）
```

> 既有未迁 5 模块 DDD（无独立 `*-client`）及存在跨用例复用需求的内部场景，沿用 `command` / `query` / `result` / `port` / `service` 布局，不强制一次性迁移。

## 3. 写用例

```java
@Service
@RequiredArgsConstructor
public class QualityTemplateService {
    private final QualityTemplateGateway gateway;

    @Transactional(rollbackFor = Exception.class)
    public Long create(QualityTemplateCreateCmd cmd) {
        QualityTemplateEntity aggregate = QualityTemplateEntity.create(cmd.getName());
        gateway.save(aggregate);
        return aggregate.getId().value();
    }
}
```

- 七模块或六模块 DDD 的 Controller 直接将校验后的 `client` `*Cmd` 转发给 Application Service，零 `*WebConvertor`；部分更新（PATCH）需区分字段缺失与显式 `null` 时，在 `client` 请求契约保留 `*Supplied` 标记并由 Application 显式传给领域行为，避免被空值忽略策略静默吞掉。
- 既有未迁 5 模块 DDD 及 MVC `server` 继续由 Web/Server Convertor 在调用前把 HTTP Request 转为内部 Command。
- 核心规则由 Aggregate 公开方法执行，不复制到 AppService，也不把 `client` `*Cmd` 传入 Domain 实体或 Gateway。
- 一次用例一个明确事务 seam；读操作按用例需要决定 `readOnly` 和总数策略。

## 4. 查询用例

```java
public interface QualityTemplateQueryPort {
    PageResult<QualityTemplateProjection> page(QualityTemplateQueryCriteria criteria);
}
```

- Query Port 及内部查询条件/投影（如 `*QueryCriteria`、`*Projection`）属于 Application，由 Infrastructure 实现；**Infrastructure 不得依赖或返回 `*-client` DTO/Response**。
- `QualityTemplateQueryCriteria` 使用 Application 语义，不接受未经白名单转换的数据库列名。
- Application Service 调用 Query Port 获取内部投影后，在用例内完成字段权限投影与向 `client` `*Response` 的转换（既有未迁 5 模块 DDD 则继续由 WebConvertor 负责最后一跳）。
- `PageResult` 可以作为 Application/Infrastructure 的 YSS 分页容器，但不得进入 Domain Gateway。

## 5. MapStruct

只有 Application 内确有不同模型机械转换需求（例如 `Domain/Projection -> client Response`）时才创建 Convertor，并统一：

```java
@Mapper(componentModel = "spring", injectionStrategy = InjectionStrategy.CONSTRUCTOR)
public interface QualityTemplateApplicationConvertor {
}
```

禁止静态 `INSTANCE`；使用构造器注入，不为简单单字段或无差异场景造空壳映射器。七模块或六模块 DDD 的 Web 层零生产 MapStruct，PO 转换留在 Infrastructure；MVC `server` 与既有 5 模块 DDD 的 Web DTO 转换仍留在 Web/Server。

## 6. Error seam

- Domain error 保留稳定错误标识和参数。
- Application 不吞掉 unknown exception，不把 `getLocalizedMessage()` 变成公开响应。
- Web Exception Translator 依据现有 API 约定映射 YSS error code、HTTP status 和消毒消息。

## 7. 验证

- 写用例通过 Application Service seam 测试事务、幂等、领域行为及缺失/显式 `null` 契约语义。
- 查询用例通过 Query Port seam 测试分页、白名单与字段权限投影。
- 依赖边界保持 `Application -> Domain + Client`，严禁 `Application -> Infrastructure/Web` 及 `Domain/Infrastructure -> Client`。
- 按实际风险选择工程已有测试命令，优先根 `./mvnw`；区分编译、测试和未验证范围。

## 8. 既有工程边界

按真实调用方检查 AppService 的输入输出、Gateway 和依赖方向。七模块或六模块 DDD 沿用 `*-client` 直接契约与零 `*WebConvertor`；既有 5 模块 DDD 或 MVC 的 `core/service` 与 Web/Server 转换按当前结构增量维护，不强行整仓重构。HTTP 协议壳穿透、公开接口变化或职责冲突结合当前行为处理，架构迁移按用户授权另行评估范围与兼容性。

## 事务与外部副作用

- 按当前需求明确需要原子提交的数据库写入及所属用例；追到实际事务入口。Spring 代理模式核对调用是否经过公共代理，既有命令执行器或事务模板拥有边界时沿用其提交点，不在外层重复包裹。无需原子写入的查询或纯计算不强制增加事务注解。
- Repository 参与既有事务，不另行决定业务提交边界。多表聚合保存的回滚测试从用例入口注入中途失败，不能只验证单个 Mapper。
- 幂等键、重复请求结果、重试范围及失败恢复来自当前业务规则与接口约定；不在技能中默认引入分布式事务或通用重试。测试覆盖回滚不发布、提交后失败及重复消费。
