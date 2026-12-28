# yss-security-algorithm Source Index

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

- `yss-microservice-components/yss-component-security-algorithm` — HEAD tree `9d196d539f5b32b1f351133b8846c467ec3c8942`，当前内容 `sha256:99838bb4921363af7a768727bb56a27ce00d7a8866ece005e4c99462170eea0a`

## Inherited POM Identity

- `pom.xml` — `sha256:1f88e7c993de9097b3186c72b9660b31ebbc8c906eb28898eda01c3e5eb05d4c`
- `yss-components-bom/pom.xml` — `sha256:34a56568836dc861c75cfacb63aea9d3afd9381eea24cb4373df96b16f8b2932`
- `yss-microservice-components/pom.xml` — `sha256:ce1fa7069d0d75601a29a3a4e89cbf5cba7fd05a35f5a6fd2daf218870112cd4`

## Maven Modules

- `yss-microservice-components/yss-component-security-algorithm/pom.xml` — GAV `com.yss.cloud:yss-component-security-algorithm:4.0.0-SNAPSHOT`，parent `com.yss.cloud:yss-cloud-microservice:4.0.0-SNAPSHOT`

## Platform Signals

- Java `17`，Spring Boot `4.2.1`，Spring Cloud `2026.0.1`，Spring Cloud Alibaba `2025.1.0.0`。
- 本地验证范围见平台目录中 Boot 4.2.1 配方的 `verification_scope`。远程发布与宿主原生验证分别确认。

## Current API and Configuration

- Jwks的deprecated generateRsa/generateEc/generateSecret均抛IllegalStateException并要求managed JWKSource。
- DefaultJwtConfiguration提供可被自定义替换的delegating PasswordEncoder，兼容静态factory委派PasswordEncoderFactories。
- `SecurityCryptoUtil` 优先使用显式注册的 `SecurityCryptoProvider`，未显式注册时可使用托管实现，没有可用实现时拒绝执行。RsaEcbOAEPWithSHA保留public无参构造和TextEncryptor签名，委派该facade。
- spring.factories中的BootstrapConfiguration/ApplicationContextInitializer与Boot自动配置分开核验。javax.crypto属于JDK API。既有生产接入范围仍按技能正文处理。

## Auto-configuration Metadata

- `yss-microservice-components/yss-component-security-algorithm/src/main/resources/META-INF/spring.factories` — `org.springframework.cloud.bootstrap.BootstrapConfiguration=\ | com.yss.cloud.config.SpringConfigAutoDecrypt | org.springframework.context.ApplicationContextInitializer=\ | com.yss.cloud.config.SpringConfigAutoDecrypt`
- `yss-microservice-components/yss-component-security-algorithm/src/main/resources/META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` — `com.yss.cloud.config.DefaultJwtConfiguration`

## Key Java Entry Points

- `yss-microservice-components/yss-component-security-algorithm/src/main/java/com/yss/cloud/CryptoType.java` — `sha256:8012f5f45f0038b4c994cd60cdf43db02805e41d938fbe928a50879feebba5b7`
- `yss-microservice-components/yss-component-security-algorithm/src/main/java/com/yss/cloud/SecurityCryptoProvider.java` — `sha256:cdd98bd56701af5e2cc7d794017ca7caa139f358d7706eb3f66afb50cb370ecc`
- `yss-microservice-components/yss-component-security-algorithm/src/main/java/com/yss/cloud/config/DefaultJwtConfiguration.java` — `sha256:538f9fd8cc643efc44614642b47d03cee34d9a4e59e5714e3ec2740f26a92658`
- `yss-microservice-components/yss-component-security-algorithm/src/main/java/com/yss/cloud/jose/Jwks.java` — `sha256:b71a46f5e6900770914d8adfc36552f0efacc206078bf76fdfb75536a460688e`
- `yss-microservice-components/yss-component-security-algorithm/src/main/java/com/yss/cloud/jose/KeyGeneratorUtils.java` — `sha256:ae92d9c55b8f54ec476b472e0aa9c3b3cc4a238fd643030fc132a2bf86783bf8`
- `yss-microservice-components/yss-component-security-algorithm/src/main/java/com/yss/cloud/util/RsaEcbOAEPWithSHA.java` — `sha256:7484151e1781313fda6376df95b8bc2bcb83dd7d86ea88cb600d1277438374a4`
- `yss-microservice-components/yss-component-security-algorithm/src/main/java/com/yss/cloud/util/SecurityCryptoUtil.java` — `sha256:059d903a975cb7471a6be1f03aee73dddd237e8e30109a6ba60da16589331b6c`

## Freshness and Use

- 新建工程使用默认Boot4配方时读取本索引。已有工程先读POM/effective POM与实际解析依赖，再选择对应平台线。
- 当前源码与索引不同时读取相关差异，并说明影响。实际源码或构件不可读时保留未知事实。
- 仅按当前任务读取入口。索引刷新及受管镜像同步由对应维护授权覆盖。
