# yss-validation Source Index

Index schema: `backend-component-source-index-v2`
Platform line: `boot4-java17`
Generated: 2026-12-28
Source commit: `bdf966b24b060005a7219d28bf73195f9d247be0`
Component worktree: `working-tree`
Source status SHA-256: `25412b3b6552b1d8cf697c07efd6318d96ae0d880207f185fa6ad6de55965a26`
Source content SHA-256: `769ff069edd5e3a2d2ccf6e3e0500ae43143fcb6b02b467b0c4faada4d32ffcd`
Indexed source root: set `YSS_SOURCE_ROOT_BOOT4_JAVA17` to the matching readable source checkout.

源码路径相对于组件工程根目录。HEAD 标识提交基线，工作树包含本次本地升级。状态摘要来自 `git status --porcelain=v1 -z --untracked-files=all`。内容摘要覆盖 Git 跟踪文件和未忽略的新文件，将仓库相对路径到文件 SHA-256 的映射按 Python `json.dumps(sort_keys=True, separators=(",", ":"))` 序列化，再计算 SHA-256。目录摘要使用相同规则筛选对应路径前缀。消费时核对实际解析的制品。

## Component Path Hints

- `yss-microservice-components/yss-component-validation-jsr303` — HEAD tree `127cd20df48f0bde6b4764de9ad237c2a9dbe80f`，当前内容 `sha256:c71ac80a4b14bccba494f768106f8bfd9ffc2d326d9a3f787e2cc9e4d37dce3f`

## Inherited POM Identity

- `pom.xml` — `sha256:1f88e7c993de9097b3186c72b9660b31ebbc8c906eb28898eda01c3e5eb05d4c`
- `yss-components-bom/pom.xml` — `sha256:34a56568836dc861c75cfacb63aea9d3afd9381eea24cb4373df96b16f8b2932`
- `yss-microservice-components/pom.xml` — `sha256:ce1fa7069d0d75601a29a3a4e89cbf5cba7fd05a35f5a6fd2daf218870112cd4`

## Maven Modules

- `yss-microservice-components/yss-component-validation-jsr303/pom.xml` — GAV `com.yss.cloud:yss-component-validation-jsr303:4.0.0-SNAPSHOT`，parent `com.yss.cloud:yss-cloud-microservice:4.0.0-SNAPSHOT`

## Platform Signals

- Java `17`，Spring Boot `4.2.1`，Spring Cloud `2026.0.1`，Spring Cloud Alibaba `2025.1.0.0`。
- 本地验证范围见平台目录中 Boot 4.2.1 配方的 `verification_scope`。远程发布与宿主原生验证分别确认。

## Current API and Configuration

- 当前具有本地Java自动配置YssValidationAutoConfiguration，在MessageSource之后、Boot4 ValidationAutoConfiguration之前装配默认Validator的configuration customizer。
- yss.validation.messages.enabled默认true，defaultLocale默认简体中文。YssValidationMessageInterpolator提供无参、(MessageSource,Locale)、(MessageSource,Locale,ClassLoader)构造。
- 消息回退顺序为应用Spring MessageSource、应用ValidationMessages、组件com.yss.cloud.validation.messages、provider插值。无显式Locale时先用线程Locale，再回退defaultLocale。
- 包内customizer给同优先级或更高优先级消费方customizer让位，保留Boot Validator的DI、方法校验与生命周期。HTTP失败映射属于exception组件，历史EL/parser模块仍需独立确认来源。

## Auto-configuration Metadata

- `yss-microservice-components/yss-component-validation-jsr303/src/main/resources/META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` — `com.yss.cloud.validation.YssValidationAutoConfiguration`

## Key Java Entry Points

- `yss-microservice-components/yss-component-validation-jsr303/src/main/java/com/yss/cloud/validation/YssValidationAutoConfiguration.java` — `sha256:39e1dfac510f06d948d827edcd0bb4d7d28913c99a660ea596d05f0f7ee25a92`
- `yss-microservice-components/yss-component-validation-jsr303/src/main/java/com/yss/cloud/validation/YssValidationConfigurationCustomizer.java` — `sha256:84f43179365d93ebdc992cc4fb3bcb86ff7767af7e5c9975623c9d6418ebc11d`
- `yss-microservice-components/yss-component-validation-jsr303/src/main/java/com/yss/cloud/validation/YssValidationMessageInterpolator.java` — `sha256:8dacc93ea2ab875b98a74c6f4be589325df8f2c973eabd42f65394c0764eda4d`
- `yss-microservice-components/yss-component-validation-jsr303/src/main/java/com/yss/cloud/validation/YssValidationMessageProperties.java` — `sha256:327b598808200f346052a9bfae9a0f009d378c6df61bfab2169c20f8e39c9f1c`

## Freshness and Use

- 新建工程使用默认Boot4配方时读取本索引。已有工程先读POM/effective POM与实际解析依赖，再选择对应平台线。
- 当前源码与索引不同时读取相关差异，并说明影响。实际源码或构件不可读时保留未知事实。
- 仅按当前任务读取入口。索引刷新及受管镜像同步由对应维护授权覆盖。
