# Java 空工程 CLI 命令

先读取现装程序的接口，按已选架构查看对应子命令，旧版不支持的选项不可直接执行。CLI 缺失时使用 `setup-yss-harness` 安装。

```bash
yss --version
yss scaffold catalog --json
yss scaffold ddd7 --help
yss scaffold ddd --help
yss scaffold mvc --help
```

输出父目录须已存在。默认使用不存在的工程目录，只有核实已选目录为空且帮助提供 `--into-empty` 时才用该选项。以下命令直接生成，需要预览时追加 `--dry-run`。旧 CLI 先核对实际帮助，尚不支持默认解析时使用其支持的完整显式参数。

## 推荐的七模块 DDD

先确认 `yss scaffold --help` 列出 `ddd7`，并核对 `yss scaffold ddd7 --help`。仅当产品名、Home 标识已经核实且版本支持时传入这两项。此命令只生成应用，完整创建另按 `setup-yss-harness` 准备技能、Git、地图和本机绑定。

```bash
yss scaffold ddd7 --project-name care-backend --base-package com.example.care \
  --output-dir . --group-id com.example --project-version 1.0.0-SNAPSHOT \
  --product-name 客户协作平台 --home-id home
```

## 六模块 DDD 与分层 MVC

```bash
yss scaffold ddd \
  --project-name sample-ddd \
  --base-package com.example.sample \
  --output-dir . \
  --group-id com.example \
  --project-version 1.0.0-SNAPSHOT

yss scaffold mvc \
  --project-name sample-mvc \
  --base-package com.example.sample \
  --output-dir . \
  --group-id com.example \
  --project-version 1.0.0-SNAPSHOT
```

基于当前 Template 构建的 CLI catalog 默认补齐组件与 Parent/BOM `4.0.0-SNAPSHOT`、Boot `4.2.1`、Java `17`，`--project-version` 是工程自身版本。

## 只选组件3.2

```bash
yss scaffold ddd \
  --project-name sample-legacy \
  --base-package com.example.legacy \
  --output-dir . \
  --group-id com.example \
  --project-version 1.0.0-SNAPSHOT \
  --yss-components-version 3.2.0-SNAPSHOT
```

匹配配方补齐 Parent `com.yss.cloud:yss-cloud-microservice:3.2.0-SNAPSHOT`、Boot `3.5.16` 和 Java `17`。MVC 使用相同参数，将子命令改为 `mvc` 并选择自己的目标工程名。

## 完整自定义组合

```bash
yss scaffold ddd \
  --project-name sample-custom \
  --base-package com.example.custom \
  --output-dir . \
  --group-id com.example \
  --project-version 1.0.0-SNAPSHOT \
  --platform-profile spring-boot-4.2-jdk17 \
  --spring-boot-version 4.2.1 \
  --java-version 17 \
  --parent-group-id com.example.platform \
  --parent-artifact-id application-parent \
  --parent-version 1.0.0 \
  --yss-components-version 4.0.0-SNAPSHOT
```

自定义 Parent 须由工程实际提供。完整输入按原值校验并保留非阻断 warnings，MVC 使用相同参数。显式值优先，缺省项仅在组合唯一时补齐；歧义按提示补参数，未知组件版本需显式补齐 Parent 等缺项。

## 安装 Backend 技能

```bash
yss init --root <新目录或空目录> --profile backend --installation skills
yss attach --root <普通已有工程> --profile backend --installation skills
```

已有受管安装通过 `setup-yss-harness` 沿用原 Profile 和范围。生成后需要构建时使用工程根 `./mvnw`，沿用工程 Maven settings。

## 推荐七模块

确认目录、上游与命令能力后预览，执行时去掉 `--dry-run`。独立源码省略最后两个上游参数。六模块示例仍使用 `ddd`。

```sh
yss scaffold ddd7 --project-name care-backend --output-dir /Projects --group-id com.example --base-package com.example.care --project-version 1.0.0-SNAPSHOT --dry-run --product-name 客户协作平台 --home-id spec
```
