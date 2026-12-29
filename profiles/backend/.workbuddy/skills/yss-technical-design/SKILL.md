---
name: yss-technical-design
description: 后端任务需要架构或详细设计判断时，按实际 DDD 或 MVC 工程分析方案与影响。设计请求不授予实现权限。
---

# 后端技术设计

从根 POM 与实际调用链识别七模块、六模块、存量五模块 DDD 或分层 MVC。未建工程时明确候选方案和选择依据。读取已有规格、验收与技术资料，区分业务约束、工程事实与本次技术决定。沿用已有架构、依赖方向和版本；只有真正缺少影响方案的业务决定时定点澄清。

存量设计先按 `.template-spec/agents/backend-architecture-profiles.md` 核对模块实依赖与调用、事务所有者及后台任务边界。涉及授权、重放或消费契约时按 `.template-spec/agents/operation-contract.md` 对照各入口的复核时点和允许返回的结果。

按复杂度阅读 [架构、方案与详细设计方法](references/design-method.md)，在同一份权威说明中展开必要深度，不要求三份文档。设计请求只交付设计；包含实现的任务才继续改代码。局部修改只说明受影响的行为和取舍，不扩为全工程重构。

DDD 聚合内部设计按需使用 `yss-tactical-design`；MVC 保留 Controller/Service/Repository，不增加 Domain/Gateway。模块接口与封装问题可用 `codebase-design`；实际实现选择对应分层技能。技术假设确需试验时使用 Backend `yss-prototype-logic`，只验证算法、状态或接口，不制作产品 UI，也不自动将试验迁入生产。

平台与精确组件 API 以 POM、当前源码和可读资料为依据，未知兼容性如实说明。不把设计完成当成运行成功，不要求技术合同、阶段批准或门禁回执。
