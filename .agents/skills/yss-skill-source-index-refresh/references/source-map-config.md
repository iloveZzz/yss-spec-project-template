# YSS Source Index Mapping

维护索引时按平台选择引用文件。组件路径相对于对应源码根目录。

中文说明：这个文件记录“哪个组件源码目录生成到哪个 skill 的引用索引”，方便你以后维护映射关系。

| Platform line | Source variable | Generated suffix |
| --- | --- | --- |
| `boot2-java8` | `YSS_SOURCE_ROOT_BOOT2_JAVA8` | `source-index.boot2-java8.md` |
| `boot3-java17` | `YSS_SOURCE_ROOT_BOOT3_JAVA17` | `source-index.boot3-java17.md` |
| `boot4-java17` | `YSS_SOURCE_ROOT_BOOT4_JAVA17` | `source-index.boot4-java17.md` |

| Skill | Backend source path hints |
| --- | --- |
| `yss-cache` | `yss-microservice-components/yss-component-cache-parent` |
| `yss-mybatis` | `yss-microservice-components/yss-component-persistence` |
| `yss-dto` | `yss-microservice-components/yss-component-dto` |
| `yss-audit-log` | `yss-microservice-components/yss-component-audit-log` |
| `yss-excel-mvc` | Boot 2: `yss-microservice-components/yss-component-excel-mvc`, `yss-microservice-components/yss-component-excel-starter`; Boot 3 / Boot 4: `yss-microservice-components/yss-component-excel-mvc` |
| `yss-distributed-id` | `yss-microservice-components/yss-component-distributed-id`, `yss-microservice-components/yss-component-leaf` |
| `yss-resilience4j` | `yss-microservice-components/yss-component-resilience4j-starter` |
| `yss-validation` | `yss-microservice-components/yss-component-validation-jsr303`；历史 `yss-component-validation-engine-parent` 在当前组件仓不存在，相关 EL/parser 路由保持 blocked |
| `yss-security-algorithm` | `yss-microservice-components/yss-component-security-algorithm` |
| `yss-userinfo` | `yss-microservice-components/yss-component-userinfo-starter` |
| `yss-exception` | `yss-microservice-components/yss-component-exception` |
