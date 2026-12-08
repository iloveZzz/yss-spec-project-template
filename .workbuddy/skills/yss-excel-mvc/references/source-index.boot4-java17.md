# yss-excel-mvc 源码索引

Index schema: `backend-component-source-index-v2`
Platform line: `boot4-java17`
Generated: 2026-12-07
Source commit: `825deda5c05f692248f482a1a10b9343f89dbfe9`
Component worktree: `committed`
Source status SHA-256: `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`
Source content SHA-256: `2ba765ed7c715d02a8556837434cc2f2a2a509098e31d016abc20b4aea627085`
Indexed source root: set `YSS_SOURCE_ROOT_BOOT4_JAVA17` to the matching readable source checkout.

源码路径相对于组件工程根目录。内容摘要按 Git 跟踪文件及非 ignored 的未跟踪文件收集，将相对路径与文件 SHA-256 映射按键排序、紧凑序列化后计算 SHA-256。消费时以实际解析的制品和可读取的匹配源码为准。

## 组件位置

- `yss-microservice-components/yss-component-excel-mvc` 对应 Git 子树 `b2c15ae442e5d45e7b20098e2ac875ba527415c6`，内容摘要为 `sha256:7feff001cfe63fb0389dfb6567a22cf98aaebfbc164ff440866dddbf89d97f32`。

## 父 POM 与 BOM

- `pom.xml` 对应 `sha256:f36d693cef3a593c30144a23ffae73eb704648ceb5c8df31d6908d7d73268b4a`。
- `yss-components-bom/pom.xml` 对应 `sha256:bdc7a61153352abf186f9e4da29cc00dc3af0c994ed901d83dd0e3d90c64ed83`。
- `yss-microservice-components/pom.xml` 对应 `sha256:10067db08f0f01332e870098610298070991a566b965659849572d7dd9db3bb1`。

## 已发布 Maven 快照

- 声明版本为 `com.yss.cloud:yss-component-excel-mvc:4.0.0-SNAPSHOT`，本次已回读快照为 `4.0.0-20261207.121814-3`。
- 组件 POM 位于 `yss-microservice-components/yss-component-excel-mvc/pom.xml`，继承 `com.yss.cloud:yss-microservice-components:4.0.0-SNAPSHOT`。
- 主 JAR对应 `sha256:0fb2afdadf57a1087ea3c840fde8a93eb789de229c17562ad92dbf7c67c97a77`。
- 源码 JAR对应 `sha256:6a027ff4ebc9bc9f20a77b42b3c7ec2f5226a221b18cb0b7f2586d475e22e839`。
- POM对应 `sha256:87eabd8cd991217ff4a44b771b90364ffe8d23af3e92871c5107d2d388d67888`。

## 平台与公开契约

- Java `17`，Spring Boot `4.2.0`，Spring Cloud `2026.0.0`，Spring Cloud Alibaba `2025.1.0.0`。组件使用 Fesod Sheet `2.1.0-incubating` 与统一 POI `6.0.0`。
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
