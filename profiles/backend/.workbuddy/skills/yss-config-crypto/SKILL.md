---
name: yss-config-crypto
description: 使用 YSS 配置加解密组件与 Maven 插件处理敏感配置、外部 SM4 或 SM2 密钥和 Spring Boot 启动解密故障。
---

# yss-config-crypto

先区分既有工程的配置处理、本机插件调试与新生产接入。按目标平台确认适用范围，配置工具可用不代表组件获得生产准入。沿用 `yss-security-algorithm` 对当前组件新增生产用途的限制，示例和排查只使用临时或脱敏材料。

用于后端工程接入和使用 `com.yss.cloud:yss-component-security-algorithm`（运行时自动解密）及 `com.yss.cloud:yss-component-security-algorithm-maven-plugin`（国密密钥生成与配置值加解密调试插件）。

- 详细参数表、命令行与 IntelliJ IDEA 操作示例及排错见 [Maven 插件与配置参考](references/maven-plugin-usage.md)。
- 既有存量加密工具（`Jwks`、`RsaEcbOAEPWithSHA` 等）的风险盘点、淘汰迁移与准入审查仍由 `yss-security-algorithm` 负责；`ENC[v1:...]` 格式不属于本技能范围。

## 适用场景

- 后端工程接入配置值加解密（将数据库密码、第三方密钥等敏感项从明文或环境变量注入改为加密 YAML 配置）。
- 生成 SM4 对称密钥或 SM2（`sm2p256v1`）公私钥对，加密或解密 `{encrypt}{SM4}...`、`{encrypt}{SM2}...`、`{encrypt}...` 配置值。
- 在 Maven 插件、IntelliJ IDEA Maven 工具栏或 Spring Boot 启动期排查自动解密失败、密文格式错误或密钥加载问题。

## 接入步骤

1. **核对工程版本与依赖**：先读根 `pom.xml` 和启动模块 `pom.xml`（DDD 通常为 `*-bootstrap`，MVC 通常为 `*-server`），确认继承 `com.yss.cloud:yss-cloud-microservice` 或导入 `yss-components-bom`（`4.0.0-SNAPSHOT` 及支持内置 `SmSecurityCryptoProvider` 的版本），并确认无旧 `bcprov-jdk15on` / `bcprov-jdk15to18` 冲突。
2. **引入运行时依赖**：在启动模块 `pom.xml` 添加 `com.yss.cloud:yss-component-security-algorithm`。无需新建自定义 Provider 子模块，也无需在 `main` 中手写初始化代码（`SpringConfigAutoDecrypt` 已通过 `META-INF/spring.factories` 自动注册，在 Bean 绑定前按环境密钥自动绑定 `SmSecurityCryptoProvider`）。
3. **注册 Maven 插件**：在根 `pom.xml` 的 `<build><plugins>`（而非仅 `<pluginManagement>`）声明 `com.yss.cloud:yss-component-security-algorithm-maven-plugin`，使命令行与 IntelliJ IDEA Maven 工具栏 `Plugins` 直接可见全部 4 个目标（`generate-sm4-key`、`generate-sm2-keypair`、`encrypt`、`decrypt`）。
4. **组织配置文件与外部密钥**：
   - 将需解密的敏感配置直接写入 YAML 配置文件（如外部 `config/application-datasource.yml` 或通过 `--spring.config.additional-location` 挂载），密文值必须用**单引号**包裹：`'{encrypt}{SM4}...'` 或 `'{encrypt}{SM2}...'`。
   - **不要**在 YAML 中写 `password: ${DB_PASSWORD}` 再通过环境变量传密文：`SpringConfigAutoDecrypt` 仅解密配置文件源（`OriginTrackedMapPropertySource` / `BootstrapPropertySource`）中原始值以 `{encrypt}` 开头的属性。
   - 密钥仅通过外部只读密钥文件、环境变量或配置属性提供（文件路径优先于内联值）：
     - SM4：`yss.security.crypto.sm4.key-file` / `YSS_SECURITY_CRYPTO_SM4_KEY_FILE`（或内联 `yss.security.crypto.sm4.key` / `YSS_SECURITY_CRYPTO_SM4_KEY`）
     - SM2 公钥（加密）：`yss.security.crypto.sm2.public-key-file` / `YSS_SECURITY_CRYPTO_SM2_PUBLIC_KEY_FILE`
     - SM2 私钥（解密）：`yss.security.crypto.sm2.private-key-file` / `YSS_SECURITY_CRYPTO_SM2_PRIVATE_KEY_FILE`
5. **自定义 KMS Provider 扩展（可选）**：若企业环境需要对接外部 KMS，可向运行时显式调用 `SecurityCryptoUtil.useProvider(provider)`（始终优先于内置 `SmSecurityCryptoProvider`），并在 Maven 插件 `<dependencies>` 中放入提供 `META-INF/services/com.yss.cloud.SecurityCryptoProvider` 的唯一 Provider 制品。

## 使用 Maven 插件

优先在工程根使用 `./mvnw`（Windows 用 `mvnw.cmd`）。敏感明文和密钥优先通过**标准输入管道**和**外部只读密钥文件**传入，避免在共享主机或 CI 中用 `-D` 暴露生产明文；本机或 IDE 调试时可使用 `-Dyss.security.crypto.value=...`。

```sh
# 1）生成 SM4 密钥文件（默认防覆盖，重生成加 -Dyss.security.crypto.overwrite=true）
./mvnw -q -Dyss.security.crypto.output=/path/to/config-sm4.key \
  com.yss.cloud:yss-component-security-algorithm-maven-plugin:generate-sm4-key

# 2）SM4 加密（推荐标准输入）
read -rs CONFIG_VALUE
printf '%s\n' "$CONFIG_VALUE" | \
  YSS_SECURITY_CRYPTO_SM4_KEY_FILE=/path/to/config-sm4.key \
  ./mvnw -q -Dyss.security.crypto.type=SM4 \
    com.yss.cloud:yss-component-security-algorithm-maven-plugin:encrypt
unset CONFIG_VALUE

# 3）解密校验（支持 {encrypt}{SM4}...、{encrypt}{SM2}... 与无类型旧格式 {encrypt}...）
printf '%s\n' '{encrypt}{SM4}<密文>' | \
  YSS_SECURITY_CRYPTO_SM4_KEY_FILE=/path/to/config-sm4.key \
  ./mvnw -q com.yss.cloud:yss-component-security-algorithm-maven-plugin:decrypt
```

SM2 密钥对生成（`generate-sm2-keypair`）、公钥加密/私钥解密分离用法及 IntelliJ IDEA **Modify Run Configuration...** 步骤见 [Maven 插件与配置参考](references/maven-plugin-usage.md)。

## 安全红线与验证

- **严禁将真实密钥、私钥或生产敏感密文提交到 Git**；示例文件（如 `application-datasource.example.yml`）只写占位说明，真实本地配置文件与密钥加入 `.gitignore`。
- **不打印、不回显、不记录明文与密钥**：对话输出、日志与测试断言均不得泄露真实凭据；缺密钥、密文损坏或算法不匹配时必须 Fail-Closed 阻止启动，且错误消息不得包含密文。
- **不自动新增打包/密钥生成包装脚本**：配置加解密与密钥管理直接使用 Maven 插件及标准外部配置机制。
- **验证边界**：新增或改动配置自动解密接入后，用临时密钥与临时 YAML 在单元测试/集成测试中验证 SM4（含无类型旧格式）、SM2、缺密钥 Fail-Closed 与真实配置文件优先级，再核对工程既有启动与健康检查测试。
