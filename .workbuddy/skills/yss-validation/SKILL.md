---
name: yss-validation
description: "接入或排查 YSS Bean Validation，核对约束生效、校验消息与错误响应映射。"
---

# yss-validation

从一条未通过或意外通过的请求核对字段路径、校验分组、约束、消息资源与错误映射。先区分 DTO 校验与当前不可用的历史 EL/parser 请求。

涉及跨端字段或写入时按 `.template-spec/agents/operation-contract.md` 区分边界形状校验与当前业务授权，按字段核对省略、清空、受保护历史项、金额精度和配置版本，提交须按当前规则重验。

## 源码定位

按工程根 `.agents/skills/yss-skill-source-index-refresh/references/source-location.md` 确认真实位置，再从 [平台索引](references/source-index.md) 定位当前任务需要的源码。`yss-microservice-components/yss-component-validation-jsr303` 仅是模块路径提示。

## 工作流

1. 区分 JSR-303 注解校验与表达式/EL parser 请求。
2. 从当前路线已核验平台的索引核验实际 POM、Java 自动配置、消息插值器、校验消息资源、消费 Controller 注解及匹配的异常 Advice。
3. 当前组件仓不存在历史 `yss-component-validation-engine-parent`；表达式、LiteFlow EL 或 `ExpressParserFactory` 请求返回 `blocked`，先确认真实组件来源和生命周期影响，不以旧索引或通用知识生成实现。
4. 校验失败映射保持当前工程的 service/API 错误合同。
5. 消费工程基线选择 javax/jakarta，不自行升级 Java/Boot。输入注解位于公开契约边界（新 DDD 在 `client` DTO，MVC 在 server/client）；业务策略与领域不变量由 Application/Domain（或 MVC service/core）验证，**切忌把应返回 422 的业务规则校验（如业务上下限、采集策略、状态前置或跨实体规则）误写成 DTO 上的 Bean Validation 注解而抢先返回 400**。HTTP 失败形态由 Web/server 的合同测试验证。
6. 文本限制按业务定义核对空白范围、长度单位及是否允许归一化。Java 的 `trim`、`isBlank` 和 provider 注解不保证覆盖同一集合；例如全空白需包含非断行空格时，核验 U+00A0、U+2007、U+202F，不能只测 ASCII 空格。通过真实绑定与领域入口检查拒绝行为，合法文本仍按合同保留，不把全部不可见字符一律判非法。
7. 部分更新（`PATCH`）需区分“字段省略”与“显式清空”时，优先采用显式清空标记（如 `clearXxx` + 互斥校验注解）或独立清空/解绑接口；当接口契约允许客户端显式传入 `null`（用于清空或触发业务 422 非空报错）时，在请求 DTO 使用 `@JsonIgnore boolean xxxSupplied` 标记位由 setter 记录出现状态，交由用例层按三态语义校验，不手写业务级 `JsonNode` 解析器。

## 能力边界

- Boot 4 `validation-jsr303` 已具有 `YssValidationAutoConfiguration`、消息属性及 `YssValidationMessageInterpolator`。默认 `yss.validation.messages.enabled=true`，Locale 回退为简体中文。
- 消息顺序为应用 Spring MessageSource、应用 ValidationMessages、组件 messages、provider 插值。自动配置沿用 Boot 默认 Validator 的 DI、方法校验与生命周期，并给同优先级或更高优先级消费方 customizer 让位。
- HTTP 校验失败映射由 exception 组件的 `GlobalExceptionAdvice` 提供。Boot 2/3 的能力按各自索引与实际构件核验。
- 历史 `validation-el-parser` / `ExpressParserFactory`：当前源码根不存在，状态为 `blocked`，不得作为可用 capability。

## 排障

- EL/parser 请求停止实施并确认真实仓库/模块，不假设已移除路径仍存在。
- 注解未生效时先检查 Controller/service 校验注解和 Spring validation starter 装配，不先改 parser 代码。
- 启动或构建校验工厂时出现 JPA 提供方探测告警，按[校验器与 JPA 探测](references/jpa-provider-diagnostics.md)确定告警来源并验证级联校验。
- 当前证据使用 POM、自动配置、消息插值器与资源、Controller 注解和 `GlobalExceptionAdvice`。
- 表达式校验与 DTO 校验行为不一致时先确认对应模块，再路由问题。

## 验收

- 核验所需依赖或 starter 已进入实际工程。
- JSR-303 与不可用的表达式校验不混入同一整改。
- 不将类、parser 或配置归给不存在的历史模块。
- 校验错误保留中文业务用户可理解的消息。
- 新增包装前先复用工程既有约定。
- 自测通过后仍按本次规则选代表性边界，区分字段未提供、显式 null、合法空值和非法值。输入注解通过不能替代领域创建、重建与更新的不变量验证。

## 修改边界

- 类名和配置 key 先核验当前索引与源码，不凭记忆补造。
- 使用组件已有扩展 seam，不以业务本地框架代码替换。
- 保持当前组件任务范围；扩展到其他组件须有用户要求或重新路由依据。
