# Boot 4 / Jackson 3 严格线协议与按需 SPI 指南

本指南服务于采用 Spring Boot 4（Jackson 3 `tools.jackson.databind` + Spring Framework 7）的后端工程：第 1 节为严格 OpenAPI 契约的**默认工程实践**；第 2～4 节为**按需采用的推荐设计模式**（仅当接口契约要求 53-bit 安全字符串 ID/版本/金额、或动态字段级权限裁剪时启用，不强制普通简单 CRUD 工程套用）。

## 1. Jackson 3 严格反序列化基线（推荐默认实践）

Jackson 3 相比 Jackson 2 改变了多项默认行为：`DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES` 默认变为 `false`，默认允许跨类型标量强转（例如数字 `17` 强转为 `String` `"17"`、字符串 `"true"` 强转为 `Boolean`），且动态 `Object` 节点中的浮点默认反序列化为 `Double`（超过 `2^53` 会丢失精度）。

在严格 OpenAPI（`additionalProperties: false`、强类型标量）工程中，建议在 Web 公共线协议配置类中提供**唯一**的 `JsonMapper.Builder` 定制入口，同时供 Spring Boot 自动配置（`JsonMapperBuilderCustomizer`）与 `MockMvcBuilders.standaloneSetup(...)` 切片测试共享：

```java
public static JsonMapper.Builder configure(JsonMapper.Builder builder) {
    return builder
        .enable(
            DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES,
            DeserializationFeature.USE_BIG_DECIMAL_FOR_FLOATS)
        .withCoercionConfig(LogicalType.Textual, config -> config
            .setCoercion(CoercionInputShape.Integer, CoercionAction.Fail)
            .setCoercion(CoercionInputShape.Float, CoercionAction.Fail)
            .setCoercion(CoercionInputShape.Boolean, CoercionAction.Fail))
        .withCoercionConfig(LogicalType.Boolean, config -> config
            .setCoercion(CoercionInputShape.String, CoercionAction.Fail)
            .setCoercion(CoercionInputShape.EmptyString, CoercionAction.Fail)
            .setCoercion(CoercionInputShape.Integer, CoercionAction.Fail)
            .setCoercion(CoercionInputShape.Float, CoercionAction.Fail))
        .withCoercionConfig(LogicalType.Integer, config -> config
            .setCoercion(CoercionInputShape.String, CoercionAction.Fail)
            .setCoercion(CoercionInputShape.EmptyString, CoercionAction.Fail)
            .setCoercion(CoercionInputShape.Float, CoercionAction.Fail)
            .setCoercion(CoercionInputShape.Boolean, CoercionAction.Fail))
        .withCoercionConfig(LogicalType.Float, config -> config
            .setCoercion(CoercionInputShape.String, CoercionAction.Fail)
            .setCoercion(CoercionInputShape.EmptyString, CoercionAction.Fail)
            .setCoercion(CoercionInputShape.Boolean, CoercionAction.Fail));
}
```

- **注意 `LogicalType.Float` 不禁止 `CoercionInputShape.Integer`**：JSON 整数（如 `0`、`1`、`120`）应仍允许绑定到 `BigDecimal` 数值字段（如经纬度、精度、数值下限）。
- **`BasePage` 与 `FAIL_ON_UNKNOWN_PROPERTIES` 协同**：在工程唯一的 `BasePage` 上显式标注 `@JsonIgnoreProperties({"offset", "needTotalCount", "tempTotalCount"})`，确保历史 `PageQuery` 内部字段永不注入且不误伤兼容调用方，同时对所有其他未知/只读字段严格返回 `400`。

## 2. 纯声明式线协议元注解 + Jackson 3 SPI（按需采用）

**适用触发条件**：前端为 JavaScript/TypeScript（53-bit `Number.MAX_SAFE_INTEGER` 限制），OpenAPI 约定业务主键 ID、乐观锁版本、固定小数金额在 JSON/QueryString 中以规范十进制字符串传输，但计数/字节数/页码仍保持 JSON Number（因此禁止全局将所有 `Long` 转为字符串）。

**七模块或六模块的契约解耦（保持 `client` 零 `tools.jackson.databind` 与零 `spring-webmvc` 依赖）**：

1. **`*-client` 模块（`{base_package}.client.wire`）只放纯声明式元注解与容器**：
   - 元注解（`RUNTIME` 保留、零 Jackson Databind 注解）：如 `@WireId`、`@WireVersion`、`@WireMoney`、`@WireIsoDate`、`@WireInstant`、`@WireDynamicValue`。
   - 纯校验约束：仅依赖 `jakarta.validation`（如 `@DistinctElements`、`@ClearableFieldPair`）。
   - 纯数据容器：如 `WireDynamicFields`、`WireTypedFieldValue`、`FieldFilteredResponse` 接口。
2. **`*-web` 模块（`{base_package}.rest.common.wire`）集中承载编解码实现**：
   - 自定义 `SimpleModule`（通过 `META-INF/services/tools.jackson.databind.JacksonModule` 暴露并在 `configure(...)` 幂等注册稳定 `registrationId`）+ `AnnotationIntrospector`：按 `@WireId`/`@WireVersion`/`@WireMoney` 等注解动态绑定对称的 `ValueSerializer` 与 `ValueDeserializer`（同时支持标量 `Long` 与集合 `List<Long>`/`Set<Long>`）。
   - `@WireId` 输入仅接受正则 `[1-9][0-9]{0,18}` 且不超出 `Long.MAX_VALUE` 的 JSON String（拒绝裸数字与前导零），输出十进制 String；`@WireVersion` 允许 `"0"`；`@WireMoney` 严格校验两位小数并经 `toPlainString()` 输出。
   - **严禁借此为单个业务对象手写 `JsonNode` 解析器或业务 `ValueDeserializer`**；底座仅服务跨业务通用的线协议标量与动态值容器。

## 3. Spring MVC QueryString / Multipart 绑定防静默兜底（按需采用）

使用自定义 `AnnotationFormatterFactory` 绑定 GET `@RequestParam` / `@Valid *Query` / multipart 参数中的 `@WireId`、`@WireVersion`、`@WireMoney` 时，必须注意 Spring `TypeConverterDelegate` 的默认行为：当自定义 Formatter 抛出 `ConversionFailedException` 时，若 `WebDataBinder` 仍注册了默认的 `CustomNumberEditor`，Spring 可能静默回退并将 `"0"` 或 `"01"` 解析为 `0L` / `1L`。

**标准防线**：
- 提供 `@ControllerAdvice`（如 `WireDataBinderAdvice`）在 `@InitBinder` 中对自定义线协议标量类型关闭静默数值编辑器回退，确保非法 Query/Form 参数稳定触发 `BindException` → `400 INVALID_REQUEST`（带精确字段路径）。
- 在 `MockMvcBuilders.standaloneSetup(...)` 切片测试中，须同时注册共享 `JsonMapper`、共享 `FormattingConversionService` 与该 `WireDataBinderAdvice`，避免单测与运行时绑定行为漂移。

## 4. 动态字段级权限的无状态 `PropertyFilter` 模式（按需采用）

**适用触发条件**：同一响应对象需要按操作人/字段权限区分两种输出语义——`HIDDEN` 字段**省略整个 JSON Key**，而 `READABLE`/`EDITABLE` 但值为空的字段**保留 JSON Key 并输出 `null`**（普通 `@JsonInclude(NON_NULL)` 会误删可见空字段，而继承 `LinkedHashMap` 会彻底破坏强类型契约）。

**推荐实现（适配 Spring 7 / Jackson 3）**：
- Spring 7 中传统的 `MappingJacksonValue` 已废弃且绑定 Jackson 2，不应再用于 Jackson 3。
- 在 `*-client` 定义极简标记接口 `FieldFilteredResponse`（声明 `FILTER_ID` 常量与 `@JsonIgnore Set<String> hiddenProperties()`），响应模型保持强类型 POJO/Record（禁止继承 `Map`），在类上标注 `@JsonInclude(ALWAYS)`。
- 在 `*-web` 的 `AnnotationIntrospector` 中为 `FieldFilteredResponse` 实现类自动绑定过滤器 ID，并在共享 `SimpleFilterProvider` 注册无状态 `SimpleBeanPropertyFilter`：仅跳过 `hiddenProperties()` 命中的字段键，其余字段原样按强类型与 `@WireId`/`@WireMoney` 序列化。
- **安全纵深原则**：Domain/Application 仍权威计算权限并裁剪非 HTTP 出口（导出/异步任务/日志），Web `PropertyFilter` 只承担 HTTP 序列化层的键省略投影。
