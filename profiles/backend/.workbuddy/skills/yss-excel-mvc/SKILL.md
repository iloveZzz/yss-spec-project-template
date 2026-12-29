---
name: yss-excel-mvc
description: "在 Spring MVC 中实现或排查 Excel 导入及固定列、动态列导出，核对表头和数据映射。"
---

# Spring MVC 的 Excel 导入与导出

先区分导入校验、固定列导出与动态列导出。用脱敏样例核对表头、列顺序和单元格类型。导入部分失败时，说明行号、有效数据是否写入及重试影响。

## 选择平台与接入方式

- 读取目标工程的父 POM、有效 POM 和实际解析的组件，再按 [平台源码索引](references/source-index.md) 选择资料。
- 当前本地候选使用 Java 17 和 Spring Boot 4.2.1。历史发布快照以 Java 17、Spring Boot 4.2.0、Fesod Sheet 2.1.0-incubating 和 POI 6.0.0 验证。先复用项目的 YSS 父 POM 或 BOM 管理版本。Servlet 应用由 `FastExcelAutoConfiguration` 自动注册 MVC 处理器，也可用 `@EnableExcelMvc` 显式接入。 [Boot 4 来源](references/source-index.boot4-java17.md)
- 保留项目的 Controller 返回结构、业务校验、权限和 Service 事务边界。优先复用现有导入和导出模型。

## Boot 4 导入与导出

- 新建 XLS 或 XLSX 模板接口时，使用 `@RequestExcel(strict = true) List<T>`。与前端约定 multipart 字段和表头。用 `@Validated` 指定校验组，沿用组件逐行校验。存量 CSV 或跨字段接口先按其现有选择方式和错误契约核对。
- 固定列导出使用 `@ResponseExcel` 与 `List<VO>`。动态列导出使用 `ExcelDynamicData`，核对 `columns`、`columnCn` 和 `rows`。输出使用 XLSX，POST JSON 动态文件名可通过 `ExcelDynamicData.fileName` 提供。
- 导入排障依次核对字段选择、文件内容、表头、行校验和各层配额。导出排障核对 MIME、扩展名、响应头、模型字段顺序及字符串单元格。大批量导出按应用的实际资源和调用协议选择流式处理或异步生成。
- 校验分组、错误响应和可复用接口示例见 [Boot 4 导入导出契约](references/boot4-contract.md)。

## 按需查阅源码

- 按工程根 `.agents/skills/yss-skill-source-index-refresh/references/source-location.md` 找到与解析制品对应的组件源码。
- [内置源码参考](references/README.md) 随 Boot 4 快照同步。具体实现和其他平台签名按对应索引核对。
- 技能索引维护按用户授权调用 `yss-skill-source-index-refresh`，同步内容源和受影响的分发副本。
