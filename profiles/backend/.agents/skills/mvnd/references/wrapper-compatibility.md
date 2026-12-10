# Wrapper 兼容性

项目 Wrapper 固定并引导 Maven 版本，适用于新环境、CI、发布和复现。mvnd 使用其分发包内置的 Maven，适用于本地重复构建、启动和调试。对照时先回读项目 `.mvn/wrapper/maven-wrapper.properties`、`./mvnw --version` 和 `mvnd --version`。即使二者 Maven 版本一致，构建异常也应检查 mvnd 的并行与守护进程状态。

## YSS 脚手架的 Wrapper

本模板的 DDD 和 MVC 共用 Apache Maven Wrapper 3.3.4（`only-script`），固定 Maven 3.9.16。`distributionSha256Sum` 校验 ZIP，YSS 的 Unix 脚本在没有 `unzip` 时使用 `distributionTarGzSha256Sum` 校验 TAR.GZ。若更换 Maven 版本，应同时更新 URL 和两种归档的校验值。迁移、升级或更换镜像后，用空缓存验证正确校验值通过、错误校验值被拒绝。

已生成的工程以自身资产为准。旧 Takari 0.5.6 资产引导 Maven 3.6.3，虽声明了 `distributionSha256Sum` 和 `wrapperSha256Sum`，随包脚本和 JAR 未执行这两项校验。既有工程如需迁移，应在原工程更换对应的两个入口和属性文件，移除旧 Wrapper JAR 与 Java 下载器，保留自有镜像和 Maven 配置。

Apache Wrapper 3.3.4 的 `only-script` 支持引导 mvnd，但会拒绝对 mvnd 分发包应用 `distributionSha256Sum`。要求校验下载制品时，项目 Wrapper 继续引导标准 Maven，mvnd 由各开发环境按已验证的渠道独立提供。

- [Apache Maven Wrapper](https://maven.apache.org/tools/wrapper/)
- [Apache Maven Wrapper 3.3.4 的 Unix 启动脚本](https://github.com/apache/maven-wrapper/blob/maven-wrapper-3.3.4/maven-wrapper-distribution/src/resources/only-mvnw)
- [Apache Maven Daemon](https://maven.apache.org/tools/mvnd.html)
