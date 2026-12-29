---
name: yss-tactical-design
description: 显式要求 DDD 战术设计时，从业务规则推导聚合边界、实体行为、不变量、事件与领域网关。
disable-model-invocation: true
---

# DDD 战术设计

根据当前业务规则和已选 DDD 架构设计聚合、实体、值对象、领域行为、不变量、状态转换、领域事件和 Gateway。MVC 工程使用 yss-technical-design 的分层方法。

区分必须共同生效的领域行为、纯读投影与任务触发，已有结果提供者按 `.template-spec/agents/backend-architecture-profiles.md` 复用。涉及对象范围、回执查询或重放时按 `.template-spec/agents/operation-contract.md` 区分当前授权与历史事实。

聚合边界依据一致性和事务需要；跨聚合协作明确调用方、失败处理、幂等和补偿。区分领域模型、持久化对象与 API 模型，保留已有工程命名和依赖方向。

用能区分两种边界的业务场景说明设计取舍。仅要求设计时交付模型与依据，写入生产代码须有对应研发授权。交接给 yss-domain、yss-repository 和 yss-application 时说明关键行为和接口，不要求合同编译、校验器、阶段批准或测试证据。
