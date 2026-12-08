# Boot 4 Excel 导入导出契约

以下示例对应 `com.yss.cloud:yss-component-excel-mvc:4.0.0-SNAPSHOT` 的已核验快照。先按[源码索引](source-index.boot4-java17.md)确认目标工程实际解析的版本。

## 严格导入

```java
@PostMapping(path = "/import", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
public ImportResult importRows(
        @RequestExcel(strict = true, fileName = "file", optionalColumns = "errorMsg")
        @Validated(Create.class) List<ImportRow> rows) {
    return service.importRows(rows);
}
```

- 严格模式按接口启用。multipart 只读取 `fileName` 指定的字段，同名文件按请求顺序处理。XLS 与 XLSX 也可走原始请求体。文件扩展名、声明的 Excel MIME 与内容需要匹配。MIME 缺省或为 `application/octet-stream` 时按内容识别。
- 默认读取索引为 0 的 Sheet。DTO 用连续的 `@ExcelProperty(index = ..., value = ...)` 声明第一行表头。`optionalColumns` 写可缺省末尾列对应的 Java 字段名。默认忽略空行。
- 严格导入使用应用的 Jakarta `Validator`，缺省为 `Default` 组。按需在参数上用 `@Validated` 选组。列表参数和类型元素由解析器完成行校验，避免加 `@Valid` 造成重复或冲突。任一文件或行解析失败时，Controller 与业务服务均尚未调用。
- 存量 CSV 或跨字段 multipart 接口可继续使用默认兼容模式。改用严格模式前先核对调用方文件格式、字段和模板。

| 状态 | 场景 |
| --- | --- |
| 400 | 缺少指定文件、模板不符、工作簿损坏、单元格转换失败或行校验错误 |
| 413 | 文件数、字节数或数据行数超限 |
| 415 | 文件格式不支持或与声明不符 |
| 5xx | 应用配置或服务端 I/O 故障 |

- `throwErrorData=false` 为默认绑定错误。结合 YSS Exception 使用既有的 `errCode/message/tips` 响应，可通过 `yss.exception.validation.violations-enabled` 选用结构化 `violations`。`rows[0].name` 表示合并后从 0 开始的结果下标。
- `throwErrorData=true` 提供 `errorHeader` 和 `errorData` 供业务反馈。严格模式还提供 `rowLocations` 和 `truncated`。文件序号和物理行号从 1 开始，合并结果下标从 0 开始。
- `yss.excel.mvc` 默认每请求最多 5 个文件，单文件或原始请求体最多 20 MiB，单工作簿最多 10 万行。严格模式累计上限为 20 MiB 和 10 万行，最多回传 100 条校验违反项。部署时同时核对 Servlet 和网关的请求限制。

## 固定列与动态列下载

```java
@ResponseExcel(name = "导出明细", sheet = "明细")
@GetMapping("/export")
public List<ExportRow> exportRows() {
    return service.exportRows();
}
```

- 响应使用 XLSX 内容、MIME 和 `.xlsx` 文件名。`suffix` 仅接受大小写形式的 `xlsx`，`password` 留空。误配会在发送下载响应前报错。
- 编号、前导零和超出 Excel 精度的长数字用 Java `String` 承载，写出时保留为字符串单元格。
- 动态列用 `ExcelDynamicData`。按 `columns` 顺序查找行 Map 的值，使用 `columnCn` 声明展示名。POST JSON 场景用 `fileName` 提供动态文件名。
- 前端按二进制下载处理 XLSX，并从 `Content-Disposition` 读取文件名。覆盖一个固定列下载、一个有效模板和一个无效模板，可核对内容与业务调用边界。
