# yss-excel-mvc 源码索引

Index schema: `backend-component-source-index-v2`
Platform line: `boot4-java17`
Generated: 2026-12-28
Source commit: `bdf966b24b060005a7219d28bf73195f9d247be0`
Component worktree: `working-tree`
Source status SHA-256: `25412b3b6552b1d8cf697c07efd6318d96ae0d880207f185fa6ad6de55965a26`
Source content SHA-256: `769ff069edd5e3a2d2ccf6e3e0500ae43143fcb6b02b467b0c4faada4d32ffcd`
Indexed source root: set `YSS_SOURCE_ROOT_BOOT4_JAVA17` to the matching readable source checkout.

源码路径相对于组件工程根目录。HEAD 标识提交基线，工作树包含本次本地升级。状态摘要来自 `git status --porcelain=v1 -z --untracked-files=all`。内容摘要覆盖 Git 跟踪文件和未忽略的新文件，将仓库相对路径到文件 SHA-256 的映射按 Python `json.dumps(sort_keys=True, separators=(",", ":"))` 序列化，再计算 SHA-256。目录摘要使用相同规则筛选对应路径前缀。消费时核对实际解析的制品。

## 组件位置

- `yss-microservice-components/yss-component-excel-mvc` 对应 Git 子树 `b2c15ae442e5d45e7b20098e2ac875ba527415c6`，内容摘要为 `sha256:7feff001cfe63fb0389dfb6567a22cf98aaebfbc164ff440866dddbf89d97f32`。

## 父 POM 与 BOM

- `pom.xml` 对应 `sha256:1f88e7c993de9097b3186c72b9660b31ebbc8c906eb28898eda01c3e5eb05d4c`。
- `yss-components-bom/pom.xml` 对应 `sha256:34a56568836dc861c75cfacb63aea9d3afd9381eea24cb4373df96b16f8b2932`。
- `yss-microservice-components/pom.xml` 对应 `sha256:ce1fa7069d0d75601a29a3a4e89cbf5cba7fd05a35f5a6fd2daf218870112cd4`。

## 历史发布快照（Boot 4.2.0）

以下制品对应 2026-12-07 的源码提交 `825deda5c05f692248f482a1a10b9343f89dbfe9`，不代表当前 Boot 4.2.1 候选已发布。

- 声明版本为 `com.yss.cloud:yss-component-excel-mvc:4.0.0-SNAPSHOT`，当时回读的快照为 `4.0.0-20261207.121814-3`。
- 组件 POM 位于 `yss-microservice-components/yss-component-excel-mvc/pom.xml`，继承 `com.yss.cloud:yss-microservice-components:4.0.0-SNAPSHOT`。
- 主 JAR对应 `sha256:0fb2afdadf57a1087ea3c840fde8a93eb789de229c17562ad92dbf7c67c97a77`。
- 源码 JAR对应 `sha256:6a027ff4ebc9bc9f20a77b42b3c7ec2f5226a221b18cb0b7f2586d475e22e839`。
- POM对应 `sha256:87eabd8cd991217ff4a44b771b90364ffe8d23af3e92871c5107d2d388d67888`。

## 平台与公开契约

- Java `17`，Spring Boot `4.2.1`，Spring Cloud `2026.0.1`，Spring Cloud Alibaba `2025.1.0.0`。组件使用 Fesod Sheet `2.1.0-incubating` 与统一 POI `6.0.0`。
- Servlet WebMVC 可通过 `AutoConfiguration.imports` 自动注册 `FastExcelAutoConfiguration`，也可显式使用 `@EnableExcelMvc`。解析和导出行为见 [Boot 4 导入导出契约](boot4-contract.md)。
- `RequestExcel` 包含 `strict` 和 `optionalColumns`。严格模式的累计约束及错误明细来自 `ExcelMvcProperties` 和 `ExcelDataValidationData`。输出 XLSX 由 `ResponseFastExcelReturnValueHandler` 处理。

## 自动配置入口

- `yss-microservice-components/yss-component-excel-mvc/src/main/resources/META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` 注册 `com.yss.excel.mvc.config.FastExcelAutoConfiguration`。

## Java 入口

- `yss-microservice-components/yss-component-excel-mvc/src/main/java/com/yss/excel/mvc/annotation/EnableExcelMvc.java` 对应 `sha256:e8c6d751fd66d4337d52d63aa519db3f1dc13abfb1581c1c852bbc94a6d44591`。
- `yss-microservice-components/yss-component-excel-mvc/src/main/java/com/yss/excel/mvc/annotation/RequestExcel.java` 对应 `sha256:5f1f9c85d03e1bd8a654a2706a8709650253fe094bcd86dcf0043a07a647ac08`。
- `yss-microservice-components/yss-component-excel-mvc/src/main/java/com/yss/excel/mvc/annotation/ResponseExcel.java` 对应 `sha256:f65d1d36b180c22618128fd818eb258d847a23b8da90b8c457af5578ee35dbc1`。
- `yss-microservice-components/yss-component-excel-mvc/src/main/java/com/yss/excel/mvc/config/ExcelMvcProperties.java` 对应 `sha256:677e16049c0f2740ce582807adaf556176ce48a4af2402ad9b43419de25083b7`。
- `yss-microservice-components/yss-component-excel-mvc/src/main/java/com/yss/excel/mvc/config/FastExcelAutoConfiguration.java` 对应 `sha256:e09eccdf169854371eab5f5baf2b0645c252d788a7d5d8e976b386bd33ebda9e`。
- `yss-microservice-components/yss-component-excel-mvc/src/main/java/com/yss/excel/mvc/exception/ExcelDataValidationData.java` 对应 `sha256:da213e0a10d530dca6e9a5524f0c061bee5c172c2bcd6310fadae5587ee4d400`。
- `yss-microservice-components/yss-component-excel-mvc/src/main/java/com/yss/excel/mvc/exception/ExcelDataValidationException.java` 对应 `sha256:acc116033b10807ec737c6e54ad7e76dbd82c0ed587d5e468456e5c50f82cba9`。
- `yss-microservice-components/yss-component-excel-mvc/src/main/java/com/yss/excel/mvc/exception/ExcelImportException.java` 对应 `sha256:47f0305821e0ad7a23d9e485854d93ff7ee8d9b871d0c8a78704d6d9e0678557`。
- `yss-microservice-components/yss-component-excel-mvc/src/main/java/com/yss/excel/mvc/exception/ExcelMvcExceptionHandler.java` 对应 `sha256:9dd4f5f657253f0c8cd77f65d7171c9ee6c4406543575b401a3bbd7c10c86e31`。
- `yss-microservice-components/yss-component-excel-mvc/src/main/java/com/yss/excel/mvc/exception/ExcelRowLocation.java` 对应 `sha256:08fc66bedc15451d345a2c86b5a3ea79026d024239bb3c56672f3e3eba233c0f`。
- `yss-microservice-components/yss-component-excel-mvc/src/main/java/com/yss/excel/mvc/handler/ExcelImportTemplate.java` 对应 `sha256:df02171853a62c55996463ec0b52212c0ec690cf79df03b0cbd08d2419a3a824`。
- `yss-microservice-components/yss-component-excel-mvc/src/main/java/com/yss/excel/mvc/handler/ExcelUpload.java` 对应 `sha256:07da5d7e664f8a9ddacd4e6256676c997a7f32f3434d73f2dd4c7e1ad3f27207`。
- `yss-microservice-components/yss-component-excel-mvc/src/main/java/com/yss/excel/mvc/handler/ExcelWorkbookReader.java` 对应 `sha256:d4f21b68c778052891fdf6809a5fae72eb393c1a27d5fd1670bc106c63bf5e16`。
- `yss-microservice-components/yss-component-excel-mvc/src/main/java/com/yss/excel/mvc/handler/RequestFastExcelArgumentResolver.java` 对应 `sha256:ec7fd8d94fb7c04ea0436585466ca5156a27bfa4e1e2d295513f0d93552029d3`。
- `yss-microservice-components/yss-component-excel-mvc/src/main/java/com/yss/excel/mvc/handler/ResponseFastExcelReturnValueHandler.java` 对应 `sha256:a9099de3947f4b2b23d18f8944169b6d2c37048ab6098cb45d641b4901cd58c9`。
- `yss-microservice-components/yss-component-excel-mvc/src/main/java/com/yss/excel/mvc/model/ExcelDynamicData.java` 对应 `sha256:15c6aefc8a17ca06aa4b9fac5ff6e0a1688c93da8fc12be60a89c5f577c5f0f9`。
- `yss-microservice-components/yss-component-excel-mvc/src/main/java/com/yss/excel/mvc/util/ExcelUtils.java` 对应 `sha256:292039cebade643e01fccbd3c6e0b13ba341027f05680ab4762ad9f12144185a`。
