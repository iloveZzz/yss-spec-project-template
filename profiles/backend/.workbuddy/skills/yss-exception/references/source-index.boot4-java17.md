# yss-exception Source Index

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

- `yss-microservice-components/yss-component-exception` — HEAD tree `1b38a25bcbe4fad0df8109841908aaced1e842b4`，当前内容 `sha256:0aa4ef5270600c2fc3d08dd3ce594c86d20c6475a507e3fbcc596a5fe1bf7d07`

## Inherited POM Identity

- `pom.xml` — `sha256:1f88e7c993de9097b3186c72b9660b31ebbc8c906eb28898eda01c3e5eb05d4c`
- `yss-components-bom/pom.xml` — `sha256:34a56568836dc861c75cfacb63aea9d3afd9381eea24cb4373df96b16f8b2932`
- `yss-microservice-components/pom.xml` — `sha256:ce1fa7069d0d75601a29a3a4e89cbf5cba7fd05a35f5a6fd2daf218870112cd4`

## Maven Modules

- `yss-microservice-components/yss-component-exception/pom.xml` — GAV `com.yss.cloud:yss-component-exception:4.0.0-SNAPSHOT`，parent `com.yss.cloud:yss-microservice-components:4.0.0-SNAPSHOT`

## Platform Signals

- Java `17`，Spring Boot `4.2.1`，Spring Cloud `2026.0.1`，Spring Cloud Alibaba `2025.1.0.0`。
- 本地验证范围见平台目录中 Boot 4.2.1 配方的 `verification_scope`。远程发布与宿主原生验证分别确认。

## Current API and Configuration

- 公开异常入口为BizException、SysException和ExceptionFactory，GlobalExceptionAdvice负责HTTP映射。
- BizException返回400，上传过大返回413，未知/runtime失败返回脱敏500并公开X-Trace-Id，validation violations扩展默认关闭。
- SysException使用com.fasterxml.jackson.annotation.JsonIgnoreProperties隐藏Throwable内部字段。组件使用spring-boot-starter-jackson，HTTP mapper由Boot4消费应用装配。

## Auto-configuration Metadata

- `yss-microservice-components/yss-component-exception/src/main/resources/META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` — `com.yss.cloud.exception.advice.GlobalExceptionAdvice | com.yss.cloud.exception.YssGlobalExceptionProperties`

## Key Java Entry Points

- `yss-microservice-components/yss-component-exception/src/main/java/com/yss/cloud/exception/BizException.java` — `sha256:aab9a1c55d7c54110ed9dd99f8c6ec0fc85d3c4a0892c063148b3aa4899933c0`
- `yss-microservice-components/yss-component-exception/src/main/java/com/yss/cloud/exception/ExceptionFactory.java` — `sha256:871070981022984dc5e991bcc6a250fb9fdda31efe94a6e151bd86dfebc7162b`
- `yss-microservice-components/yss-component-exception/src/main/java/com/yss/cloud/exception/ResultErrorCode.java` — `sha256:cfc1ce146b99ba5d938bdc6bfb80758582e0c80cf1e37472967d5fdc334b8f81`
- `yss-microservice-components/yss-component-exception/src/main/java/com/yss/cloud/exception/SysException.java` — `sha256:9683b5c742e1df368a896ead729e2042b83d8323be0e1737b7ab2e403469259c`
- `yss-microservice-components/yss-component-exception/src/main/java/com/yss/cloud/exception/YssGlobalExceptionProperties.java` — `sha256:71a5cc8d2a8be6f60b973bf88c1fa5bce38b638f874cfd40c5876f58df665bd3`
- `yss-microservice-components/yss-component-exception/src/main/java/com/yss/cloud/exception/advice/GlobalExceptionAdvice.java` — `sha256:56fe16973f1847ffd7580270fb2ef73c7c03cc81d549cf070a0c975f32853df7`

## Freshness and Use

- 新建工程使用默认Boot4配方时读取本索引。已有工程先读POM/effective POM与实际解析依赖，再选择对应平台线。
- 当前源码与索引不同时读取相关差异，并说明影响。实际源码或构件不可读时保留未知事实。
- 仅按当前任务读取入口。索引刷新及受管镜像同步由对应维护授权覆盖。
