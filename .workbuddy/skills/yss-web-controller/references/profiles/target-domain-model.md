# target-domain-model

七模块与六模块 DDD 共享以下契约边界：`*-client` 持有纯声明式业务契约（`*Cmd`/`*Query`/`*Page`/`*Response`），Web 保持薄 HTTP 协议适配且 0 个 `*WebConvertor`，Application 直接接收并返回 `client` 契约并协调 Domain 与 Gateway，Infrastructure 负责持久化和外部实现且不依赖 `client`。按当前需求维护接口、事务和错误语义，不要求额外合同或登记。
