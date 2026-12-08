# 源码定位

索引中的组件路径是搜索线索，不保证对应本机固定目录。先从当前工作区、CodeGraph、Git worktree 或 Maven 坐标定位真实源码；已有 .codegraph 时优先查询索引，不自动重建索引。

按目标工程的实际 POM 和依赖选择 Boot 2 / Java 8、Boot 3 / Java 17 或 Boot 4 / Java 17。若配置了 `YSS_SOURCE_ROOT_BOOT2_JAVA8`、`YSS_SOURCE_ROOT_BOOT3_JAVA17` 或 `YSS_SOURCE_ROOT_BOOT4_JAVA17`，使用对应变量定位源码。

读取相关类、配置和行为；不要求干净 checkout、tree hash、一致性证明或来源门禁。工作区差异影响结论时说明具体差异；索引过时仍可按真实源码调查和说明事实。修改技能源、受管副本或其他仓库需要对应维护请求和写入授权，读取本参考不产生刷新权限。

源码无法访问时可使用索引定位候选，但明确未知内容，不猜类名、签名或可用性。记录可重定位的模块、包、类与版本信息，避免把本机绝对路径变成所有用户的前置。
