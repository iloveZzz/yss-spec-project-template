---
name: yss-technical-design
description: 显式要求技术设计时，按已确认的 DDD 或 MVC 架构组织模块职责、接口、数据和设计取舍，不启动实现。
disable-model-invocation: true
---

# 后端技术设计

读取需求、实际工程结构和相关 YSS 技术资料，沿用工程现有架构与版本。新工程缺少影响实现的架构决定时集中澄清，不能把工具默认值当作业务决定。

存量设计先按 `.template-spec/agents/backend-architecture-profiles.md` 核对模块实依赖与调用、事务所有者及后台任务边界。涉及授权、重放或消费契约时按 `.template-spec/agents/operation-contract.md` 对照各入口的复核时点和允许返回的结果。

DDD 设计聚合、不变量、Gateway、Application 编排与事务；MVC 设计 Controller、Service、Repository、用例规则与事务。说明数据模型、API 行为、错误处理、并发、幂等及外部依赖。

只请求方案时交付设计取舍、影响和未决项。另有明确研发授权时，按目标工程的调用策略接续战术设计、用例、仓储和控制器实现。不要求固定技术合同、Schema 校验、阶段批准或门禁回执。

平台和组件版本以项目 POM、实际源码和已有资料为依据；未知兼容性如实记录，不把设计完成当作已经运行成功。
