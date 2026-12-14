---
name: yss-application
description: 实现或排查 YSS 用例编排、事务边界、跨聚合协作、幂等和用例层模型转换。
---

# YSS 用例实现

依据当前需求、实际工程结构与接口实现用例编排。沿用工程的 DDD 或 MVC 架构；不要求架构登记、批准合同、测试 seam 或生成 Manifest。

写入、回执与重放按 `.template-spec/agents/operation-contract.md` 核对授权、幂等范围、原始载荷和逐项裁剪。并发改配、外部动作和调度按 `.template-spec/agents/backend-architecture-profiles.md` 追到真正的事务所有者、结果提供者与任务作用域。

DDD 的 Application 协调 Domain 与 Gateway，管理事务和跨聚合协作，领域规则留在 Domain。MVC 的 Service 承担用例规则与事务，不另造 DDD 层。按架构需要读取 references/profiles 中的对应资料；DDD 细节见 [分层说明](references/application-layer-guide.md)。

- 明确用例输入、输出、失败处理、事务范围和幂等行为。
- 动态字段、动作或状态受运行时配置控制时，按[配置驱动的写入](references/configuration-driven-writes.md)在提交时重验适用配置与权限。
- 事实、规则和编排按项目根 `.template-spec/agents/backend-architecture-profiles.md` 分工：Application 获取事实并调用领域规则，Infrastructure 可实现本层 Query/事实 Port。持久化或查询事实适配器不得回调具体用例 Service 或承接编排。同模块内独立的调度、消息触发入口可调用用例，按真实入口与装配关系区分。该规范不限制本层模型按既有约定使用 record。
- 新 6 模块 DDD（含独立 `*-client`）中，Application 直接接收 `client` 请求契约（`*Cmd`/`*Query`/`*Page`）并返回 `client` 响应契约（`*Response` / YSS `Result` 包装），在用例内部完成与 Domain 模型及查询/存储事实之间的转换与字段权限投影，不强制 1:1 复写同名内部 Command/Query/Result（确有跨用例复用或复杂投影时保留包内内部模型与转换器）；MVC `server` 及既有未迁 5 模块 DDD 沿用 Web/Server 侧转换。持久化转换始终归 Repository/Infrastructure；确有独立机械映射时使用 mapstruct。
- 事务提交后的消息、缓存和审计副作用按实际一致性要求安排；不为未发生的需求创建空端口、空事务或补偿框架。
- Domain 模型与持久化 PO 均不复用 `client` 对外契约或 HTTP 协议壳；禁止向 Domain 或 Infrastructure 透传 `client` 契约，Application 也不直接依赖 Web 或持久化 PO。Spring Bean 优先构造器注入。

按需要配合 yss-domain、yss-repository、yss-web-controller 和 yss-dto。完成用户要求的行为与调用方改动，说明实际结果；测试与构建按任务需要选择。
