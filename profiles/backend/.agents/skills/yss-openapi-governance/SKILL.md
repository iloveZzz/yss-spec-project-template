---
name: yss-openapi-governance
description: "审查或维护 YSS OpenAPI 3.1 契约，比较接口兼容性与消费者快照，按明确范围导出 JSON。"
---

# OpenAPI 审查与维护

先分清契约源、生成文件和消费者快照，核对它们各自对应的版本。按本次请求选择只读审查、编辑 YAML 或导出 JSON，不用重新生成快照来掩盖兼容性差异。仅请求审查时，不修改 API 文件、不自动转换或发布；按 [接口语义与导出方法](references/governance-workflow.md) 对照需求、实际调用方和实现定位问题。

按操作沿 `.template-spec/agents/operation-contract.md` 核对来源状态、授权投影、真实序列化、隔离生成与生产校验调用。写接口分别说明去重期、同键异载、版本冲突和允许的恢复方式。

交接、接入或排查消费者契约差异时，按[消费者快照核对](references/governance-workflow.md#消费者快照核对)比较实际采用的来源与内容。

创建或修改时保持路径、参数、请求体、响应、错误码和实际实现一致。OpenAPI 3.1 YAML 是可编辑来源；需要 JSON 时由现有工具转换，不独立维护两份合同。

复用项目命名、认证与 DTO 约定。涉及 YSS 响应包装或分页时，按所在工程的字段映射核对实际序列化结果。Review 使用 `.template-spec/agents/references/openapi-wire-profile.yaml`，Spec 与 Backend 使用 `.agents/skills/yss-dto/references/openapi-wire-profile.yaml`。识别破坏性变化及受影响调用方，保留真实输入校验、权限、并发和幂等语义。

lint、解析与契约测试按任务需要选择，不要求锁定工具链、验证记录、Freeze、批准包或阶段资格。交付本次实际文件或有依据的审查问题；未执行的检查不声明通过，缺资料时说明无法判断的部分。
