# target-domain-model

七模块或六模块 DDD 用例由 Application 协调 Domain 与 Gateway，直接收发 `*-client` 对外契约并在内部完成转换与字段权限投影；Web 保持薄 HTTP 适配（零 `*WebConvertor`），Infrastructure 负责持久化与外部实现且严禁依赖 `*-client`。既有未迁 5 模块 DDD 沿用现有内部模型与转换边界。按当前需求维护接口、事务和错误语义，不要求额外合同或登记。
