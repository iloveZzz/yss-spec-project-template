---
name: yss-domain
description: 在既定 DDD 边界内实现或重构聚合行为、不变量、状态转换与领域网关。划分聚合属于战术设计。
---

# YSS 领域实现

在当前 DDD 业务边界内实现领域行为、不变量、状态机与 Gateway。先阅读现有领域代码和规则；需要重新划分聚合时，先说明哪条不变量或事务边界无法成立，再按目标工程的调用策略选用技术或战术设计。MVC 工程不套用本技能。

先以必须共同生效的变化划界。查询投影、结果提供者与调度放在对应协作方，见 `.template-spec/agents/backend-architecture-profiles.md`。涉及操作者时按 `.template-spec/agents/operation-contract.md` 核对当前业务授权与领域不变量分别由谁保证。

- 领域模型与数据库 PO、`*-client` 对外契约及 HTTP 协议壳分离，不从表结构或接口契约直接推导聚合。
- POJO/Lombok、中文 Javadoc、嵌套 State/Fact/值对象、身份与防御性复制按项目根 `.template-spec/agents/backend-architecture-profiles.md`；按已确认既有约定兼容，不扩为无关存量改造。
- Domain 严禁依赖 `*-client`、Application、Infrastructure、Repository、Mapper 或 Web/Controller；Gateway 只暴露领域能力。
- 行为通过有业务含义的方法表达，不变量在改变状态时维护；明确实体身份、值对象与一致性边界。
- Infrastructure 提供事实，Domain 据此执行规则；Application 负责取得事实和调用次序。不要把领域决策藏进 SQL Adapter 或转换器，也不在 Entity 开放任意 setter 来方便映射。
- Domain 拥有 Gateway 接口，Infrastructure 实现它；相关签名变化应同步真实调用方。
- 领域错误使用稳定标识与参数，由 Web 翻译为公开消息和 HTTP 状态。
- 没有业务行为时不伪造富模型；规则未知时调查或询问，不把猜测实现成事实。

详细结构参考 [领域分层](references/domain-layer-guide.md)，既有工程参考 [增量维护](references/existing-project.md)。不要求合同编译、阶段批准或强制测试流程。
