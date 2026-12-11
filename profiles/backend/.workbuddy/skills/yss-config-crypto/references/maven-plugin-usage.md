# YSS 配置加解密 Maven 插件与配置参考

对应组件坐标：

- 运行时：`com.yss.cloud:yss-component-security-algorithm:4.0.0-SNAPSHOT`
- Maven 插件：`com.yss.cloud:yss-component-security-algorithm-maven-plugin:4.0.0-SNAPSHOT`

## 1. 插件目标与参数总览

| 目标（Goal） | 作用 | 常用 `-D` 参数 |
| --- | --- | --- |
| `generate-sm4-key` | 生成 16 字节随机 SM4 密钥（32 位小写十六进制） | `yss.security.crypto.output`（省略则打印到终端）、`yss.security.crypto.overwrite`（默认 `false`） |
| `generate-sm2-keypair` | 生成 `sm2p256v1` X.509 公钥与 PKCS#8 私钥 PEM | `yss.security.crypto.publicKeyOutput`（默认 `sm2-public.pem`）、`yss.security.crypto.privateKeyOutput`（默认 `sm2-private.pem`）、`yss.security.crypto.overwrite` |
| `encrypt` | 加密单个明文值，输出 `{encrypt}{TYPE}...` | `yss.security.crypto.type`（默认 `SM2`，可选 `SM4`）、`yss.security.crypto.value`（省略则读标准输入一行） |
| `decrypt` | 解密 `{encrypt}...` 密文并在终端输出明文 | `yss.security.crypto.value`（省略则读标准输入一行） |

### 密钥参数与环境变量对照

读取优先级：**插件 `<configuration>` / `-D` 参数 > 环境变量**；同一算法下**文件路径优先于内联值**。

| 用途 | `-D` / `<configuration>` / Spring 配置项 | 环境变量 | 格式要求 |
| --- | --- | --- | --- |
| SM4 密钥文件 | `yss.security.crypto.sm4.key-file` / `<sm4KeyFile>` | `YSS_SECURITY_CRYPTO_SM4_KEY_FILE` | 32 位十六进制或 16 字节 Base64（支持 `hex:`/`base64:` 与 `file:` 前缀） |
| SM4 内联密钥 | `yss.security.crypto.sm4.key` / `<sm4Key>` | `YSS_SECURITY_CRYPTO_SM4_KEY` | 同上（生产环境优先用只读密钥文件） |
| SM2 公钥文件（加密） | `yss.security.crypto.sm2.public-key-file` / `<sm2PublicKeyFile>` | `YSS_SECURITY_CRYPTO_SM2_PUBLIC_KEY_FILE` | `sm2p256v1` X.509 PEM（`BEGIN PUBLIC KEY`）或 Base64 DER |
| SM2 内联公钥（加密） | `yss.security.crypto.sm2.public-key` / `<sm2PublicKey>` | `YSS_SECURITY_CRYPTO_SM2_PUBLIC_KEY` | 同上（支持 `\n` 转义换行） |
| SM2 私钥文件（解密） | `yss.security.crypto.sm2.private-key-file` / `<sm2PrivateKeyFile>` | `YSS_SECURITY_CRYPTO_SM2_PRIVATE_KEY_FILE` | `sm2p256v1` PKCS#8 PEM（`BEGIN PRIVATE KEY`）或 Base64 DER |
| SM2 内联私钥（解密） | `yss.security.crypto.sm2.private-key` / `<sm2PrivateKey>` | `YSS_SECURITY_CRYPTO_SM2_PRIVATE_KEY` | 同上（支持 `\n` 转义换行） |

## 2. POM 配置示例

在项目根 `pom.xml` 的 `<build><plugins>` 中直接声明（无需额外 `<dependencies>`，IDEA Maven 工具栏 `Plugins` 会自动列出 4 个目标）：

```xml
<build>
    <plugins>
        <plugin>
            <groupId>com.yss.cloud</groupId>
            <artifactId>yss-component-security-algorithm-maven-plugin</artifactId>
            <version>${yss-components.version}</version>
        </plugin>
    </plugins>
</build>
```

在启动模块（如 `*-bootstrap` / `*-server`）的 `pom.xml` 引入运行时依赖：

```xml
<dependency>
    <groupId>com.yss.cloud</groupId>
    <artifactId>yss-component-security-algorithm</artifactId>
</dependency>
```

## 3. SM2 公私钥分离用法示例

```sh
# 1）生成 SM2 密钥对
./mvnw -q \
  -Dyss.security.crypto.publicKeyOutput=/path/to/sm2-public.pem \
  -Dyss.security.crypto.privateKeyOutput=/path/to/sm2-private.pem \
  com.yss.cloud:yss-component-security-algorithm-maven-plugin:generate-sm2-keypair
chmod 600 /path/to/sm2-private.pem

# 2）仅持公钥加密（encrypt 默认类型为 SM2）
read -rs CONFIG_VALUE
printf '%s\n' "$CONFIG_VALUE" | \
  YSS_SECURITY_CRYPTO_SM2_PUBLIC_KEY_FILE=/path/to/sm2-public.pem \
  ./mvnw -q com.yss.cloud:yss-component-security-algorithm-maven-plugin:encrypt
unset CONFIG_VALUE

# 3）仅持私钥解密
printf '%s\n' '{encrypt}{SM2}<密文>' | \
  YSS_SECURITY_CRYPTO_SM2_PRIVATE_KEY_FILE=/path/to/sm2-private.pem \
  ./mvnw -q com.yss.cloud:yss-component-security-algorithm-maven-plugin:decrypt
```

## 4. 在 IntelliJ IDEA 中使用

1. 打开右侧 **Maven → Plugins → `yss-component-security-algorithm`**。
2. 对 `generate-sm4-key` / `generate-sm2-keypair` 可直接双击，或右键 **Modify Run Configuration...** 补充输出路径参数。
3. 对 `encrypt` / `decrypt`，右键目标选择 **Modify Run Configuration...**，在 `Run` 栏填写参数（本机调试用），例如：
   - SM4 加密：
     `yss-component-security-algorithm:encrypt -Dyss.security.crypto.type=SM4 -Dyss.security.crypto.sm4.key-file=/path/to/config-sm4.key -Dyss.security.crypto.value=明文`
   - SM4 解密：
     `yss-component-security-algorithm:decrypt -Dyss.security.crypto.sm4.key-file=/path/to/config-sm4.key -Dyss.security.crypto.value={encrypt}{SM4}...`
   - 也可在 Run Configuration 的 `Environment variables` 栏设置 `YSS_SECURITY_CRYPTO_SM4_KEY_FILE` 或 `YSS_SECURITY_CRYPTO_SM2_*_KEY_FILE`。

## 5. YAML 配置文件与运行时启动示例

```yaml
spring:
  datasource:
    url: 'jdbc:postgresql://127.0.0.1:5432/app_db'
    username: 'app_user'
    password: '{encrypt}{SM4}<密文>'
```

```sh
YSS_SECURITY_CRYPTO_SM4_KEY_FILE=/run/secrets/config-sm4.key \
  java -jar app-bootstrap.jar \
  --spring.config.additional-location=file:/etc/app/application-datasource.yml
```

## 6. 常见问题排查

| 现象 | 原因与处理 |
| --- | --- |
| YAML 启动解析报语法错误 | `{encrypt}...` 未加单引号，被 YAML 误解析为流式映射；改为 `'{encrypt}{SM4}...'`。 |
| 配置文件密文未解密、原样传给数据库 | 检查是否写成了 `${ENV_VAR}` 占位符注入（`SpringConfigAutoDecrypt` 只解密配置文件中原始值以 `{encrypt}` 开头的项），或检查启动模块是否已引入 `yss-component-security-algorithm`。 |
| `Expected one UTF-8 configuration value on standard input` | 直接运行 `encrypt`/`decrypt` 未通过管道传入标准输入，也未提供 `-Dyss.security.crypto.value`。 |
| `Encryption/Decryption failed; check the configured provider and credentials` | 核对密钥路径是否可读、SM4 密钥长度是否恰好 16 字节、SM2 曲线是否为 `sm2p256v1`、密文是否与密钥匹配。 |
| `Target key file already exists` | `generate-*` 默认防覆盖；确认需要覆盖时传 `-Dyss.security.crypto.overwrite=true`。 |
| `Exactly one SecurityCryptoProvider is required in plugin dependencies` | 插件 `<dependencies>` 中存在多个 SPI Provider，保留唯一实现即可。 |
