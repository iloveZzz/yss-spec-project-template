---
name: yss-tactical-design
description: 后端 DDD 任务需要划分聚合和实体职责时，按业务规则设计不变量、领域事件与网关。
---

# DDD 战术设计

先用一次成功操作和一次必须拒绝的操作，判断哪些状态需要在同一事务内保持一致。根据当前业务规则和已选 DDD 架构设计聚合、实体、值对象、领域行为、不变量、状态转换、领域事件和 Gateway。MVC 工程使用 yss-technical-design 的分层方法。

区分必须共同生效的领域行为、纯读投影与任务触发，已有结果提供者按 `.template-spec/agents/backend-architecture-profiles.md` 复用。涉及对象范围、回执查询或重放时按 `.template-spec/agents/operation-contract.md` 区分当前授权与历史事实。

从原 FR/AC 核实哪些变更须同时生效、失败后哪些数据必须保留，再依据一致性和事务需要划定聚合。条款只裁决先后发生的动作时，并发胜负和必须处于同一事务的对象仍待核实。跨聚合协作明确调用方、失败处理、幂等和补偿。区分领域模型、持久化对象与 API 模型，保留已有工程命名和依赖方向。

用适合当前项目的文档表达设计及取舍；任务同时授权实现时才改代码。系统边界和整体技术方案归 yss-technical-design，不重复另建一套方案。交接给 yss-domain、yss-repository 和 yss-application 时说明关键行为和接口，不要求合同编译、校验器、阶段批准或测试证据。
