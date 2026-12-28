# yss-userinfo Source Index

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

- `yss-microservice-components/yss-component-userinfo-starter` — HEAD tree `84f28bc8dda4fbfeed17984f2c7ee1e9eb295deb`，当前内容 `sha256:50e32ba32403bffaaed78b3760efca307ced4fc91570780f2b36e34e5d627ac5`

## Inherited POM Identity

- `pom.xml` — `sha256:1f88e7c993de9097b3186c72b9660b31ebbc8c906eb28898eda01c3e5eb05d4c`
- `yss-components-bom/pom.xml` — `sha256:34a56568836dc861c75cfacb63aea9d3afd9381eea24cb4373df96b16f8b2932`
- `yss-microservice-components/pom.xml` — `sha256:ce1fa7069d0d75601a29a3a4e89cbf5cba7fd05a35f5a6fd2daf218870112cd4`

## Maven Modules

- `yss-microservice-components/yss-component-userinfo-starter/pom.xml` — GAV `com.yss.cloud:yss-component-userinfo-starter:4.0.0-SNAPSHOT`，parent `com.yss.cloud:yss-microservice-components:4.0.0-SNAPSHOT`

## Platform Signals

- Java `17`，Spring Boot `4.2.1`，Spring Cloud `2026.0.1`，Spring Cloud Alibaba `2025.1.0.0`。
- 本地验证范围见平台目录中 Boot 4.2.1 配方的 `verification_scope`。远程发布与宿主原生验证分别确认。

## Current API and Configuration

- CurrentUserProvider.currentUser()返回Optional<UserInfo>。当前实现先处理既有UserInfo，再处理OAuth2AuthenticatedPrincipal，随后映射ClaimAccessor，最后使用普通principal名称。
- 空、未认证与anonymous返回empty。新对象权限只来自Authentication.getAuthorities()，JWT验证由资源服务器认证链负责。
- 字段回退为preferred_username/sub/Authentication名称，userCode/user_code，loginDisplayName/name，另读email/iss。网关fallback要求显式启用、非空trusted-proxies和可信remote address，SecurityContext优先。
- AuthUserInfoUtil使用Jackson3 tools.jackson ObjectMapper/JsonMapper，POM另保留旧jackson-datatype-jsr310声明，精确依赖以消费解析为准。源码候选与已发布构件支持分别核验。

## Auto-configuration Metadata

- `yss-microservice-components/yss-component-userinfo-starter/src/main/resources/META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` — `com.yss.cloud.user.config.UserInfoAutoConfiguration`

## Key Java Entry Points

- `yss-microservice-components/yss-component-userinfo-starter/src/main/java/com/yss/cloud/domain/DmUser.java` — `sha256:c25b546485977a7e28c23ed22735e0ea43eb166f6a856e43159b7d40677570fe`
- `yss-microservice-components/yss-component-userinfo-starter/src/main/java/com/yss/cloud/domain/DmUserDetails.java` — `sha256:ab34afc0f0e28fe85b405e56b12ee08b57884cfc120b6bd5d8b0e8e095e51a2c`
- `yss-microservice-components/yss-component-userinfo-starter/src/main/java/com/yss/cloud/user/AuthUserInfoUtil.java` — `sha256:22625d7cd149f547883a0bee6771a84a4d1e10d538110a22f7c45898e8f94485`
- `yss-microservice-components/yss-component-userinfo-starter/src/main/java/com/yss/cloud/user/CurrentUserProvider.java` — `sha256:4f76eab3eb10a24af0a3f40eacfbac6a7f1d367af532c6c30cf25d118ba4d1fa`
- `yss-microservice-components/yss-component-userinfo-starter/src/main/java/com/yss/cloud/user/SecurityContextCurrentUserProvider.java` — `sha256:8ea76749800ecc4abfe7095f2d2f0ac31229ba156d69a3acb4cb4e0a24680375`
- `yss-microservice-components/yss-component-userinfo-starter/src/main/java/com/yss/cloud/user/TrustedGatewayHeaderCurrentUserProvider.java` — `sha256:7c531e5143f34053dd49fc6fa6408ea2eecd3b2c200b46fa01a1b6140c820051`
- `yss-microservice-components/yss-component-userinfo-starter/src/main/java/com/yss/cloud/user/config/TrustedGatewayUserInfoProperties.java` — `sha256:30f34ac4b4d43f854e46d5078dd6ed84e86280a4c0150508091cd557919ddab2`
- `yss-microservice-components/yss-component-userinfo-starter/src/main/java/com/yss/cloud/user/config/UserInfoAutoConfiguration.java` — `sha256:4bfc378fcba4f6dbb8f1bcc8e3ea4ee7c8fc9908f68cfb187c7945ebeee4dead`

## Freshness and Use

- 新建工程使用默认Boot4配方时读取本索引。已有工程先读POM/effective POM与实际解析依赖，再选择对应平台线。
- 当前源码与索引不同时读取相关差异，并说明影响。实际源码或构件不可读时保留未知事实。
- 仅按当前任务读取入口。索引刷新及受管镜像同步由对应维护授权覆盖。
