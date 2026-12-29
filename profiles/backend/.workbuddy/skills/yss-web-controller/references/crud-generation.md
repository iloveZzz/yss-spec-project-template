# 直接实现 CRUD

读取现有 Controller、DTO 与 Service/Application，沿用项目约定创建必要文件：七模块或六模块 DDD 工程将业务 DTO 放入 `*-client` 并由薄 Controller 直接调用 Application（不建 `*WebConvertor`）；MVC 与既有 5 模块 DDD 沿用既有 Server/Web 侧 MapStruct 转换。根据当前需求明确创建、修改、查询、分页及删除语义；不自动暴露未要求的操作。

请求字段只包含客户端允许输入；内部状态、租户、审计及派生字段从可信上下文取得。补齐权限、输入校验（区分 400 语法边界与 422 业务规则）和错误映射，避免直接绑定持久化对象或返回 `Map` 响应。同步实际调用方与 OpenAPI（如项目维护该文件）。
