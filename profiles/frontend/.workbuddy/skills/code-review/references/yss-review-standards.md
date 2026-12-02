# YSS 审查标准

从实际候选和当前请求选择适用规范；不要求合同、Spec 文件、执行身份或机器结果包。

## 标准来源

先读实际仓库的 AGENTS、CODING_STANDARDS、CONTRIBUTING 等已有约定，再按影响读取专项技能。普通审查不必创建缺失规范。

- Java/后端按变更选择 alibaba-java-code-style、yss-domain、yss-application、yss-web-controller、yss-dto、mapstruct、lombok 等实际适用输入。
- 持久化变更涉及 PO、Repository、Mapper/XML、SQL、分页、批量、扫描或数据源时，分别检查 yss-repository 与 yss-mybatis 的适用规则。纯业务改动不强制加载全部持久化文档。
- 精确组件 API、依赖或配置结论以当前源码和版本为依据；索引过期或源码不可读时回源核实，否则说明该结论不能确认。
- 前端按实际工程规范与适用 YSS 技能；UI 设计还原只在相关设计与变更存在时检查，不给 Backend 增加前端要求。若前端改动涉及现代 CSS 布局/滚动/动效、无障碍与语义细节、CWV 性能、客户端安全、原生 Web API 或自研交互原语，可按需用 `modern-web-guidance` 核对平台最佳实践与 Baseline 兼容策略（遵循工程栈优先，不以原生控件否定本地 `shadcn-vue`/`FormKit`/`VueUse`，且常规审查不自动运行 `legacy-scan`）。

后端模型与分层审查按项目根读取 `.template-spec/agents/backend-architecture-profiles.md`，先确认目标工程实际架构（新 6 模块 DDD、既有 5 模块 DDD 或 MVC）再检查实际类型及调用链，不以新 6 模块规则误判 MVC `server` 或既有未迁 5 模块 DDD：

- **新 6 模块 DDD（含独立 `*-client`）边界**：核查 `domain ↛ client`、`infrastructure ↛ client`、`client ↛ domain/application/infrastructure/web/spring-webmvc/jackson-databind`；Web 生产源码零 `*WebConvertor`、零业务 `rest.dto.*`（仅保留协议错误壳）与零生产 MapStruct；Application 直接收发 `client` 契约并负责内部转换与字段权限投影，不机械复制 1:1 内部 Command/Query/Result，也不向 Domain 或 Infrastructure 透传 `client` 契约。
- **HTTP 契约与 Jackson 3 严格线协议**：核查请求/响应分包及嵌套类型、泛型返回、继承和全限定名引用隔离；Boot 4 / Jackson 3 工程核查未知字段拒绝、标量强转拒绝、`USE_BIG_DECIMAL_FOR_FLOATS` 与 `BasePage` 的 `@JsonIgnoreProperties({"offset", "needTotalCount", "tempTotalCount"})` 配合、PATCH 字段缺失与显式 `null`（`*Supplied`）语义、以及 400 格式/声明式校验与 422 业务策略校验边界；若启用 `@WireId`/`@WireMoney` 等纯声明式线协议元注解，额外核查 `client` 零 `jackson-databind` 依赖及 `@InitBinder` 防止 Spring `CustomNumberEditor` 静默吞错。
- **模型、持久化与编排**：模型检查对象身份、不变量与中文注释含义；持久化检查扫描所有权和生成链；编排检查权限、事务、幂等与副作用顺序。Infrastructure 实现 Application Port 并返回其内部查询投影/结果是合法依赖，不能仅凭包名报错。原有正确组件接入不重复整改，未知状态不写成违规。

范围是用户指定仓库与必要调用方；跨仓、子模块和外部源码按授权只读核实，不扩大写入范围。专项技能在审查中只提供判断标准，不因读取而获得修改代码权限。

## 工具与判断

测试、构建和 lint 按当前任务与风险选择，用户只要求静态审查时尊重该范围；需要运行时后端优先根 `./mvnw`，前端优先 `pnpm`。不为审查新建套件或要求所有既有命令跑完。

记录实际命令与结果，区分代码缺陷、环境失败和未运行。退出非零需要分析原因，不能直接当违规；未执行测试本身不是 finding。已有工具结果只覆盖它检查的规则，不代表需求或业务行为已通过。

先核对本项目日常与发布验证约定，复用仍匹配当前内容的证据。结构测试能发现受覆盖的依赖或文档缺失，不能证明中文注释表达正确、领域行为完整或实库锁与回滚有效。

报告具体规则、触发条件、文件位置与后果；未知事实先调查或说明限制。没有独立 Spec 时使用当前请求、Ticket 或已有验收；完全没有需求依据时说明不能评价的维度。

除非用户同时要求修复，审查保持只读。没有发现问题不等于批准、发布资格或完整业务正确性。复审优先检查修复和受影响依赖，旧结论只有依据仍成立时才复用，不固定轮数或要求另一个执行身份。
