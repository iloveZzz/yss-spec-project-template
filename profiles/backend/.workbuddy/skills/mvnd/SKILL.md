---
name: mvnd
description: 需要本机启动或断点调试 Spring Boot 时使用 mvnd，排查与项目 Maven Wrapper 的环境差异。
---

# 用 mvnd 启动和调试后端

先分清服务进程、构建守护进程和调试端口的归属。只查状态时不重启实例，排查构建差异时在同一模块、JDK 和参数下比较。用户要求使用 mvnd，或项目已支持它时，按下文选择入口。普通构建、CI 和发布沿用项目约定，YSS 后端默认使用工程根 `./mvnw`，Windows 使用 `mvnw.cmd`。共享环境运行维护沿用该环境的既有流程。

核对 Wrapper 校验或评估脚手架升级时，读 [Wrapper 兼容性](references/wrapper-compatibility.md)。

## 确认入口与环境

- 从项目根读取 README、根 POM、启动模块 POM 和运行配置。核对 JDK、启动模块、插件、兄弟模块、本地依赖、工作目录和端口。YSS DDD 通常启动 `*-bootstrap`，分层 MVC 通常启动 `*-server`，以实际 POM 为准。
- 比较 `mvnd --version` 与项目的 Maven 和 JDK 要求。mvnd 使用自身内置的 Maven，直接运行 JAR 时另用 `java -version` 核对 JDK。mvnd 缺失、与工程版本要求冲突或行为异常时，用根 Wrapper 执行同一 Maven 目标和工程参数，保留 JDK、配置和工作目录，去掉仅 mvnd 支持的选项。
- 沿用项目的 Maven settings、工具链及本地服务配置，避免读取或输出无关凭据。为 HTTP 和 JDWP 选择空闲端口并绑定回环地址。应用配置独立的 `management.server.port` 时，同时将管理端口绑定到 `127.0.0.1`（Boot 2/3/4 用 `management.server.address`），并核对两个 HTTP 监听地址。

## 启动和断点

从工程根执行 Maven 命令。把 `app-server` 换成实际启动模块的 artifactId。以下使用 POSIX shell 语法。Windows 下把命令写成一行，保留每个 `-D属性=值` 为一个参数，`cmd.exe` 使用双引号。

优先从 Reactor 打包启动模块及其依赖。使用本次生成的可执行 JAR，从项目规定的运行目录启动。依赖相对配置时，`spring-boot:run` 默认以启动模块为工作目录，可在插件配置中另行指定。用 `--serial` 串行复现。如果当前版本只有线程选项，可用 `-T1` 限制线程数。需要对齐工程的 Maven 构建行为时使用 Wrapper。

```sh
mvnd --serial -pl :app-server -am package
java -jar app-server/target/app-server-1.0.0-SNAPSHOT.jar --server.address=127.0.0.1
```

插件方式只对启动模块执行 `spring-boot:run`。单模块工程可省略 `-pl`。多模块工程需要确认本地仓库的兄弟模块产物对应当前源码；依赖缺失或有改动时，优先重新走 Reactor 打包。继续用插件方式时，先按工程惯例用相同 Maven profile 和本地仓库执行 `-pl :app-server -am install`，再单独启动目标模块。

```sh
mvnd --serial -pl :app-server spring-boot:run \
  '-Dspring-boot.run.arguments=--server.address=127.0.0.1'
```

需在启动代码处停住时，把 JDWP 参数传给应用 JVM。IDE 或 `jdb` 连接 `127.0.0.1:5005`。将 `suspend=y` 改为 `suspend=n` 可先启动再附加。若项目已配置 JVM 参数或应用参数，合并保留必要参数。

```sh
mvnd --serial -pl :app-server spring-boot:run \
  '-Dspring-boot.run.arguments=--server.address=127.0.0.1' \
  '-Dspring-boot.run.jvmArguments=-agentlib:jdwp=transport=dt_socket,server=y,suspend=y,address=127.0.0.1:5005'
```

运行 JAR 时将同一个 `-agentlib:jdwp=…` 参数放在 `java` 和 `-jar` 之间。YSS 空工程如果包含 `scaffold-local` H2 配置，构建或安装时用 `-Pscaffold-local` 引入驱动，插件运行时传 `-Pscaffold-local -Dspring-boot.run.profiles=scaffold-local`，运行 JAR 时传 `--spring.profiles.active=scaffold-local`。已有工程以它自己的本地配置为准。

## 核实结果

- 启动后核对本次应用进程、监听地址和端口，使用工程已有的健康检查或只读接口验证。断点调试时核对调试器已附加到应用 JVM，并观察目标断点；`suspend=y` 时先继续运行，再核对 HTTP 服务。
- 构建失败时保留首个错误，沿用同一 JDK、模块、Maven profiles 和 settings，用 Wrapper 对照。Maven 的 `-X` 用于构建日志，mvnd 的 `-Dmvnd.debug=true` 用于调试 Maven 守护进程。两者与应用 JDWP 各自独立。
- 调试完成后停止本次应用并检查端口释放。用户明确要求保持服务运行时，回报日志、访问地址及停止方式。mvnd 守护进程可复用，`mvnd --stop` 会停止当前 registry 中的全部 daemon，避免用它停单个应用。
