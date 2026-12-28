# yss-mybatis Source Index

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

- `yss-microservice-components/yss-component-persistence` — HEAD tree `4f92f7942e00aec3046a42bdb162cbde80089652`，当前内容 `sha256:c93be376550a7132e9442d311c21c112dbfc5f00696212b057386f27411d3ddb`
- `yss-microservice-components/yss-component-persistence/yss-component-mybatis-mapper` — HEAD tree `d9159f616ac3a227130c39cc1ee4d58a13eb510b`，当前内容 `sha256:af0cfe05e2afbacc8a89b5ce2ef4aa878d22fb10830a82b0258f299a2777f02f`
- `yss-microservice-components/yss-component-persistence/yss-component-mybatis-plus-starter` — HEAD tree `bc2e5ac0de17527d308aee551fd2bc6dbf41d317`，当前内容 `sha256:251de9a748b03208b565ced709ba96289db5c0678cc0b1891c91362d4b776bc4`
- `yss-microservice-components/yss-component-persistence/yss-component-mybatis-starter` — HEAD tree `ae613c7f66d9c59455860441e335d992bd19d3ba`，当前内容 `sha256:12fecac0ed1755869a7daa09cd1ff8ec4bef00621e7f24add3dd6c825e359e8c`
- `yss-microservice-components/yss-component-persistence/yss-component-persistence-common` — HEAD tree `5245f7864b3bafdb8db839551edeea7b97bb90b2`，当前内容 `sha256:cefabebfb74aeff761c64b32ef73ad2c2d1a5a7e0a617ccd83ad87fff072aea8`

## Inherited POM Identity

- `pom.xml` — `sha256:1f88e7c993de9097b3186c72b9660b31ebbc8c906eb28898eda01c3e5eb05d4c`
- `yss-components-bom/pom.xml` — `sha256:34a56568836dc861c75cfacb63aea9d3afd9381eea24cb4373df96b16f8b2932`
- `yss-microservice-components/pom.xml` — `sha256:ce1fa7069d0d75601a29a3a4e89cbf5cba7fd05a35f5a6fd2daf218870112cd4`

## Maven Modules

- `yss-microservice-components/yss-component-persistence/pom.xml` — GAV `com.yss.cloud:yss-component-persistence:4.0.0-SNAPSHOT`，parent `com.yss.cloud:yss-microservice-components:4.0.0-SNAPSHOT`
- `yss-microservice-components/yss-component-persistence/yss-component-mybatis-mapper/pom.xml` — GAV `com.yss.cloud:yss-component-mybatis-mapper:4.0.0-SNAPSHOT`，parent `com.yss.cloud:yss-component-persistence:4.0.0-SNAPSHOT`
- `yss-microservice-components/yss-component-persistence/yss-component-mybatis-plus-starter/pom.xml` — GAV `com.yss.cloud:yss-component-mybatis-plus-starter:4.0.0-SNAPSHOT`，parent `com.yss.cloud:yss-component-persistence:4.0.0-SNAPSHOT`
- `yss-microservice-components/yss-component-persistence/yss-component-mybatis-starter/pom.xml` — GAV `com.yss.cloud:yss-component-mybatis-starter:4.0.0-SNAPSHOT`，parent `com.yss.cloud:yss-component-persistence:4.0.0-SNAPSHOT`
- `yss-microservice-components/yss-component-persistence/yss-component-persistence-common/pom.xml` — GAV `com.yss.cloud:yss-component-persistence-common:4.0.0-SNAPSHOT`，parent `com.yss.cloud:yss-component-persistence:4.0.0-SNAPSHOT`

## Platform Signals

- Java `17`，Spring Boot `4.2.1`，Spring Cloud `2026.0.1`，Spring Cloud Alibaba `2025.1.0.0`。
- 本地验证范围见平台目录中 Boot 4.2.1 配方的 `verification_scope`。远程发布与宿主原生验证分别确认。

## Current API and Configuration

- MybatisPlusConfiguration使用Boot4的org.springframework.boot.jdbc.autoconfigure.DataSourceAutoConfiguration，按DataSource和MP类条件导入配置。
- MyBatis-Plus 3.5.19 使用 mybatis-plus-spring-boot4-starter，BasePlusRepository继承BaseMapper并通过BatchInsertSettings分片批量插入。普通MyBatis的BaseRepository保留其Mapper/BaseMapper/ListMapper泛型合同。历史 XML 中 `selectByMap` 继续使用参数名 `cm`。
- MultiDataSourceProperties使用Boot4 JDBC包下的DataSourceProperties/DataSourceBuilder/DatabaseDriver/EmbeddedDatabaseConnection，主Java未直接导入Jackson。
- MultiDataSourceConfiguration的绑定advisor仅处理命名数据源Inner目标，所有配置来源均确认无后代时跳过标准标量；存在后代或来源UNKNOWN时继续原Binder。空spring.datasource.password不会建立额外命名池，password.url仍可定义同名数据源，非法driver继续失败。

## Auto-configuration Metadata

- `yss-microservice-components/yss-component-persistence/yss-component-mybatis-mapper/src/main/resources/META-INF/spring.factories` — 仅历史注释，当前无注册项
- `yss-microservice-components/yss-component-persistence/yss-component-mybatis-mapper/src/main/resources/META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` — `io.mybatis.config.spring.SpringEnvAutoConfiguration`
- `yss-microservice-components/yss-component-persistence/yss-component-mybatis-plus-starter/src/main/resources/META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` — `com.yss.cloud.mybatis.MybatisPlusConfiguration`
- `yss-microservice-components/yss-component-persistence/yss-component-mybatis-starter/src/main/resources/META-INF/spring.factories` — 仅历史注释，当前无注册项
- `yss-microservice-components/yss-component-persistence/yss-component-mybatis-starter/src/main/resources/META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` — `com.yss.cloud.mybatis.MybatisBaseConfiguration | com.yss.cloud.mybatis.MybatisPlusConfiguration`
- `yss-microservice-components/yss-component-persistence/yss-component-persistence-common/src/main/resources/META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` — `com.yss.cloud.mybatis.MultiDataSourceConfiguration`

## Key Java Entry Points

- `yss-microservice-components/yss-component-persistence/yss-component-mybatis-plus-starter/src/main/java/com/yss/cloud/mybatis/MybatisPlusConfiguration.java` — `sha256:4c2471e195fdafda4082bec706cd84e0a6fd1669ee1439db8393cba76398beff`
- `yss-microservice-components/yss-component-persistence/yss-component-mybatis-plus-starter/src/main/java/com/yss/cloud/mybatis/YssMybatisMapperProperties.java` — `sha256:2fda7b769434bd6942f680cdc7ffa71030c0d6a0e448d762e0f19b2d0b33cd85`
- `yss-microservice-components/yss-component-persistence/yss-component-mybatis-plus-starter/src/main/java/com/yss/cloud/mybatis/config/BatchInsertSettings.java` — `sha256:b1ae05aed5f90a97c36ad29d240b05f9f7c5ee5796f2bc293917e09f7d1c8bd2`
- `yss-microservice-components/yss-component-persistence/yss-component-mybatis-plus-starter/src/main/java/com/yss/cloud/mybatis/config/BatchSqlInjector.java` — `sha256:8a13be1547924d0f80e4332315557d04413f2c8853c01065b924a032dbca9885`
- `yss-microservice-components/yss-component-persistence/yss-component-mybatis-plus-starter/src/main/java/com/yss/cloud/mybatis/config/DialectInsertBatchSomeColumn.java` — `sha256:c5622bb0583e558d58203922c7d140177491519d7a83c5af340f80ca5ee7ce8b`
- `yss-microservice-components/yss-component-persistence/yss-component-mybatis-plus-starter/src/main/java/com/yss/cloud/mybatis/config/MapperConfiguration.java` — `sha256:6f59589f52f56b6776d8d07a0e6f407d40c0d3eae23f79d01c44b2e1df2f45f3`
- `yss-microservice-components/yss-component-persistence/yss-component-mybatis-plus-starter/src/main/java/com/yss/cloud/mybatis/support/BasePlusRepository.java` — `sha256:3c37b73a2a2dcaa1ad47fee42f8fb4f9b9ecf51b095f8d1fef816cf785fcbb05`
- `yss-microservice-components/yss-component-persistence/yss-component-mybatis-starter/src/main/java/com/yss/cloud/mybatis/aop/EntityQueryAspect.java` — `sha256:cd8e530a9346440b9935339b15a11296bb7f23ff432b63ee49ce21a7f300d789`
- `yss-microservice-components/yss-component-persistence/yss-component-mybatis-starter/src/main/java/com/yss/cloud/mybatis/config/PageQueryEntityConfigration.java` — `sha256:c2659f417c10db7fd9e1a91f825d3b6396ae949f7858dbd3b3d9f8917ae42031`
- `yss-microservice-components/yss-component-persistence/yss-component-mybatis-starter/src/main/java/com/yss/cloud/mybatis/support/BaseRepository.java` — `sha256:e43d359c1c6cc880030119702f6065735581c342e6df36af14c5f41c18b0234f`
- `yss-microservice-components/yss-component-persistence/yss-component-persistence-common/src/main/java/com/yss/cloud/mybatis/MultiDataSourceConfiguration.java` — `sha256:c4b30b1e56f62470a7480532206ea81c6e22b4f6ab1c6a275c4d50d20423255e`
- `yss-microservice-components/yss-component-persistence/yss-component-persistence-common/src/main/java/com/yss/cloud/mybatis/MultiDataSourceHolder.java` — `sha256:5378a994213dcc611fac5f9f6ded5db24790360c48088c06c7dbea21984aef51`
- `yss-microservice-components/yss-component-persistence/yss-component-persistence-common/src/main/java/com/yss/cloud/mybatis/MultiDataSourceProperties.java` — `sha256:9a7938c49c6872a6b90394d2ed17f459f71044d780ebf1fc2eb58bde91d3caca`

## Freshness and Use

- 新建工程使用默认Boot4配方时读取本索引。已有工程先读POM/effective POM与实际解析依赖，再选择对应平台线。
- 当前源码与索引不同时读取相关差异，并说明影响。实际源码或构件不可读时保留未知事实。
- 仅按当前任务读取入口。索引刷新及受管镜像同步由对应维护授权覆盖。
