# 校验器与 JPA 探测

出现 `No valid providers found` 或堆栈指向 `jakarta.persistence.Persistence` 时，先定位发出告警的类，核对运行时依赖、实际 `ValidatorFactory` 和项目是否启用 JPA。间接引入 Persistence API 即可能触发探测。若异常是 `jakarta.validation.NoProviderFoundException`，排查实际 Bean Validation 提供方及启动装配。旧工程按其 `javax` 或 `jakarta` 版本核对对应规范。

| 实际工程条件 | 排查与处理 |
| --- | --- |
| 普通 POJO/MyBatis，已确认校验路径无需 JPA 可达性语义 | 保留其他组件仍使用的 Persistence API 等依赖。如告警来自默认遍历解析器，可在实际使用的校验工厂配置适用于普通对象的 `TraversableResolver`。核对 `isReachable` 与 `isCascadable` 保留属性可达及已有 `@Valid` 级联。先检查应用是否已有配置，再按适用版本使用 `META-INF/validation.xml` 的 `traversable-resolver` 或现有工厂定制。 |
| 存在 JPA 实体、懒加载关系或依赖 JPA 可达性的校验 | 优先核对实际 ORM 提供方、实体映射及工厂装配。保留 JPA 对未加载属性的处理，避免把普通 POJO 的遍历配置应用于该对象图。 |

从应用实际使用的工厂核对生效解析器，例如读取 `ValidatorFactory.getTraversableResolver()`。用该验证入口分别检查有效请求和包含无效嵌套集合元素的请求，断言原约束及错误路径，例如 `items[0].name`。HTTP 绑定或方法校验受影响时，从对应框架入口复验错误映射。报告启动、工厂配置和实际入口测试分别取得的证据。 [Jakarta Validation 遍历规则](https://jakarta.ee/specifications/bean-validation/3.1/jakarta-validation-spec-3.1.html#constraintdeclarationvalidationprocess-validationroutine-traversable) · [Hibernate Validator 配置参考](https://docs.hibernate.org/validator/9.1/reference/en-US/html_single/)
