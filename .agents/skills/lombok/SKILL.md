---
name: lombok
description: "配置或排查 Lombok 构造器、Builder、相等性及注解处理，防止生成方法误用身份或敏感字段。"
---
# Project Lombok

先确认类的身份与调用方式。持久化对象、领域对象和消息体对相等性、可变性及日志暴露的要求可能不同。排错时对照实际生成的方法签名，避免为补一个构造器而放开所有字段的写入。

## 按需读取

| 任务 | 参考 |
|---|---|
| 构造器、Builder、默认值或不可变对象 | [Common Annotations](references/annotation-examples.md#common-annotations) |
| 实体身份、关联与敏感字段 | [Entity Pattern](references/annotation-examples.md#entity-pattern) |
| 注解处理器与 MapStruct 集成 | [Maven Configuration](references/annotation-examples.md#maven-configuration)，映射逻辑交给 `mapstruct` |

选择注解前核查生成的 equals/hashCode/toString 是否符合对象身份与数据边界。敏感字段不能进入生成的 toString 或日志；实体不默认使用全量 `@Data`。依赖和处理器版本复用工程基线，修改生成行为后编译受影响模块，并验证实际生成的访问器、构造器或身份行为。

PO、Domain（含嵌套 State/Fact/值对象）的 POJO + Lombok 默认形态、中文 Javadoc 和既有工程兼容边界按项目根 `.template-spec/agents/backend-architecture-profiles.md`。实体不开放任意 setter 或绕过工厂的 Builder；不可变成员需防御性复制，`@Value` 不保证深不可变。JPA 持久化实体示例不能替代 DDD Domain 模型；HTTP/Application 的 record 选择按其自身约定。

查第三方行为时使用 `yss-research`，来源为 [Lombok 官方文档](https://projectlombok.org/features/)；不假定某个 MCP 工具已安装。
