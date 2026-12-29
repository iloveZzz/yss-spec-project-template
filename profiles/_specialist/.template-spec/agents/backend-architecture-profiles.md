# 后端架构 Profile 执行约定

本文件说明 DDD/MVC 的分层职责、对象命名与外部规范适配。以实际工程结构和当前需求选择适用规则，不从目录名、注册状态或历史合同推断架构。

## 先识别实际结构

用根 POM 的 `modules`、子模块依赖和实际调用链判断。模块数按顶层统计，根聚合器和 Adapter 下的 Web 不重复计数。脚手架收据只说明初始选择。

| 工程 | 应沿用的边界 |
| --- | --- |
| 七模块 DDD（`ddd7`） | 在 Client、Domain、Application、Infrastructure、Adapter、Bootstrap 之外增加独立 ACL。Application 可依赖 ACL，Infrastructure 不直接依赖 ACL 或 Client。空 ACL 不提供业务授权，不能据此省略权限校验。 |
| 六模块 DDD（`ddd`） | 有独立 Client，Web 在 Adapter 下，与七模块共享契约规则。无需为补齐模块数引入 ACL。 |
| 已有五模块 DDD | 沿用工程既有 Web DTO、转换器和内部用例模型。未选择迁移时不强制拆出 Client。 |
| 分层 MVC | 沿用 Server、Service 或 Core 和 Repository，按下方 MVC 约定核对。 |

完整新产品选择 DDD 时推荐七模块。新建先核实当前 CLI 的 `scaffold catalog`和目标子命令，用户已选六模块或 MVC 时按所选架构执行。工具不支持时说明限制，不用其他布局代替。

## MVC 分层

- `layered-mvc-service` 的用例层为 `service`；已退役 `mvc-data-analysis-v1` 的历史用例层为 `core`。后者是薄应用层，不是合并 Domain 的容器。MVC 不加载 `yss-domain`，不生成 DDD Gateway。
- 用例层拥有事务、业务规则、幂等和内部 Command / Query / Result；可依赖 Spring Context / `spring-tx`，不依赖 Spring MVC、HTTP client DTO 或数据库驱动。Controller 不直连 Repository。
- Repository 拥有 PO、MyBatis-Plus Repository / XML 及持久化转换；不得反向依赖 service/core/server/client。数据库操作的因果异常应保留，禁止把内部错误原文输出给客户端。
- Adapter 拥有外部系统适配，Feign client 只承载远程调用契约。不得把 Repository 当作对外集成层。
- 私有 HTTP DTO 在 server；启用 published-client 时公开 DTO 可在 client；数据分析 Profile 的公开 DTO 固定在 client。client 不依赖 service/core/repository/server。server 用 MapStruct 在 wire DTO 与内部模型之间转换；core 不依赖 client。
- Bean Validation 在 server/client 的输入边界；业务校验及稳定错误语义在 service/core；HTTP 状态、包装和脱敏在 server。按本次影响检查事务回滚、校验失败、已知/未知异常和序列化；运行验证按任务需要选择，报告实际结果。

## 对象命名与外部规范适配

技术设计、脚手架和后端实现先读取当前工程结构、POM、接口与需求，再使用适用 YSS 技能；阿里 Java 手册和 COLA 示例只补充编码建议，不另选架构、模块或对象协议。资料与实际工程冲突时调查来源与影响，不静默改写基线；缺少影响实现的关键决定时澄清。

| 对象职责 | YSS 新工程命名与所有权 | 权威技能 |
|---|---|---|
| 数据库映射对象 | 新 YSS 工程的持久化类型使用 `*PO`；DDD 位于 Infrastructure，MVC 位于 repository。手册/COLA 的数据库 `DO`（Data Object）按此职责适配，不表示 Domain Entity。 | `yss-repository` + `yss-mybatis` |
| DDD 聚合根 / Entity | 默认 `*Entity`，位于 Domain；值对象、事件和具体类型由当前战术设计确定，不带 ORM、Web、Client 或 YSS DTO/Exception 依赖。 | `yss-tactical-design` + `yss-domain` |
| 内部命令 / 查询 / 结果 | MVC（`service`/`core`）维护独立 `*Command` / `*Query` / `*Result`，不借用 HTTP DTO。七模块或六模块 DDD 中 Application 直接接收并返回 `client` 契约，不再强制为每个用例重复造同构内部模型；仅在跨用例复用、复杂多源投影或内部桥接时按需保留包私有 `*Projection` / `*ApplicationConvertor` / 内部模型（既有 5 模块 DDD 沿用原结构增量维护）。 | `yss-application` |
| 公开 HTTP 契约（请求 / 响应） | 公开 HTTP 请求默认按 `cmd / query / page` 三元形态组织：写操作 `*Cmd extends CommandDTO`，非分页查询 `*Query extends QueryDTO`，分页查询 `*Page extends BasePage`（工程唯一公共分页基类，继承 `QueryDTO` 且精确忽略 `PageQuery` 内部字段）；响应为 `*Response`。新 DDD 工程统一归属独立 `*-client` 模块（`{base_package}.client.dto.{request,response}.{segment}`），Web 仅保留协议错误壳（如 `DesignedErrorResponse`）且保持 0 个 `*WebConvertor`；既有 5 模块 DDD 沿原位置增量维护，MVC 继续按本文件的 server/client 与 MapStruct 转换分流。 | `yss-dto` + `yss-web-controller` |

- 既有工程已确认使用 `*DO` 或其他领域类型名时沿用该基线，不自动改名；新增同职责类型保持工程内一致。改名不能解除跨层依赖或持久化泄漏，也不为同一数据映射同时创建 PO 和 DO。命名例外记录具体职责、类型及依据。
- 阿里手册的 Service/Manager/DAO 分层按所选 Profile 映射，不新增 Manager 层或把 DAO 对象直接传到 Web。DDD 的领域行为与不变量归 Domain；MVC 的规则和事务归 service/core，不为 MVC 补造 Domain/Gateway。
- COLA 仅作分层参考，不自动引入 `com.alibaba.cola` 依赖、注解、组件或返回包装；七模块和六模块 DDD 均采用独立 `*-client` 契约拓扑（`client` 零内部层、Spring Web 与 Jackson Databind 依赖），同时严格禁止 `Domain → client`、`Infrastructure → client`、Domain `BizException`、字段注入或静态 MapStruct `INSTANCE`。异常、wire 协议、转换和注入分别按 `yss-exception`、`yss-dto`、`mapstruct` 及当前 Profile 执行。
- PO/DTO 的通用 POJO 建议不代替领域身份、值相等、创建/重建和不变量；不得据此为 Entity 添加任意 setter、机械 `@Data`，或禁止创建入口校验。DTO 默认值与公开字段以当前 wire 合同为准，不以手册一般条款删除组件协议。

## PO 与 Domain 实现形态

- 新增或本次重写的 PO、Domain 类型默认使用普通 Java 类（POJO）并按职责使用 Lombok，包含嵌套的 State、Fact 和领域值对象；不因 Java 版本支持就默认改为 `record`。已有明确相反约定时核实并沿用其兼容边界，不批量改造存量；HTTP DTO、Application Command/Query/Result 是否使用 `record` 仍按各自工程约定决定。
- 类型、业务字段及业务行为使用中文 Javadoc，说明职责、业务含义、单位/空值及规则；嵌套类型同样适用。不要求为 Lombok 自动访问器补写机械注释。
- PO 按持久化工具需要提供访问器、构造器和更新能力；Domain Entity 不开放任意 setter，不机械使用 `@Data` 或全字段 Builder。按稳定身份定义实体相等性，值对象按值相等；敏感字段不进入生成的 `toString`。
- 领域创建与持久化重建使用明确入口：创建执行创建规则，重建恢复已有状态并校验结构不变量，不重发创建事件或生成新身份。映射工具不得绕过这些入口；集合及其他可变成员在入参与出参处防御性复制，不能只凭 `final`、`@Value` 或只读视图宣称不可变。

## HTTP 边界与转换方向

- **七模块或六模块 DDD**：业务 Request/Response 统一归 `*-client`（`client.dto.request` 与 `client.dto.response` 分包且逐层隔离嵌套字段、集合元素、Map 值和泛型参数），严禁 `client` 依赖 `domain`/`application`/`infrastructure`/`spring-webmvc`/`tools.jackson.databind`，严禁 `Domain` 与 `Infrastructure` 依赖 `client`。Controller 直接转发 `client` 请求并返回 `client` 响应，Web 生产源码保持 **0 个 `*WebConvertor`**、**0 个业务 `rest.dto.*`**（仅保留协议错误壳如 `DesignedErrorResponse`）及 **0 个生产态 MapStruct 依赖**；Application 内部负责 `client` 契约与 Domain/Query Port 事实之间的转换与投影。
- **既有 5 模块 DDD 与 MVC server**：Request、Response 与内部模型分离，逐层检查嵌套字段、集合元素、Map 值和泛型参数；WebConvertor 执行 Request → 用例 Command/Query、用例 Result → Response，不直接映射 Request → Domain Entity/PO。
- **Boot 4 / Jackson 3 严格反序列化与缺失/null 语义**：Jackson 3 默认关闭 `FAIL_ON_UNKNOWN_PROPERTIES` 且允许部分标量隐式强转与大数浮点截断；严格 OpenAPI 契约工程应在统一 `JsonMapper.Builder` 开启 `FAIL_ON_UNKNOWN_PROPERTIES`、`USE_BIG_DECIMAL_FOR_FLOATS` 并对 `Textual`/`Boolean`/`Integer`/`Float` 配置 `CoercionAction.Fail`，同时在 `BasePage` 精确标注 `@JsonIgnoreProperties({"offset", "needTotalCount", "tempTotalCount"})` 隔离内部协作字段。缺失字段、显式 `null`、空字符串和空集合按接口语义分别处理：部分更新区分“保持/清空”优先用显式清空标记（如 `clearXxx`）或独立解绑接口；当接口需区分“省略字段”与“显式传 `null`”以触发清空或 422 非空校验时，在请求 DTO 通过 `@JsonIgnore boolean xxxSupplied` 标记位由 setter 记录出现状态，不手写业务级 `JsonNode` 解析器。
- **校验层次分界与按需线协议 SPI**：DTO 上的 Bean Validation 仅拦截语法/结构合法性（`400`），业务规则、范围策略或状态冲突校验（如 `422`）由 Application/Domain 承担，避免在 DTO 注解抢先返回 `400` 掩盖业务状态码。当契约确需前后端字符串 ID/版本/金额或动态字段级权限裁剪时，按 `yss-dto` 参考手册在 `client` 声明纯元注解/接口、由 Web 层 Jackson 3 `SimpleModule` + `AnnotationIntrospector` SPI 与 Spring Formatter 统一编解码。
- 转换器与投影逻辑只做字段、类型和协议表示转换，不查库、判权限、决定状态、生成身份/时间或补造业务默认值。必要数据与业务决定由所属层先提供，再转换；错误翻译器依赖领域错误类型不等于允许 Controller 调用领域端口。
- Web 层当前已认证操作者从 `SecurityContextHolder`（轻量只读 Web 门面，如 `RequestActors`）或已接入的 `CurrentUserProvider` 统一 fail-closed 读取后，以显式参数传入用例层，不在每个 Controller 方法重复声明 `@AuthenticationPrincipal Jwt`，不为此引入 AOP、自建第二套 `ThreadLocal` 或在 Filter 预查数据库，也不向 Application/Domain 泄漏安全上下文；`@RestControllerAdvice` 须原样重抛 `AuthenticationException` 与 `AccessDeniedException`，防止 401/403 被兜底处理器吞成 500。

## 事实、规则与编排

- Infrastructure 查询并组装数据事实，事实模型由消费端口所属层定义；数据是否存在、当前版本及已存状态不自动等同于业务资格或授权结论。SQL 仍保留租户、权限、版本和并发保护条件。
- DDD Domain 根据事实维护业务规则、不变量与状态变化；Application 负责取得事实、调用领域行为、事务、幂等、契约投影及副作用次序。MVC 的规则与编排归 service/core，不为遵守此约定另造 Domain。
- Infrastructure 可依赖并实现 Application 拥有的 Query/事实 Port，返回 Application 内部结果；严禁 Infrastructure 依赖 `*-client` 契约或反向调用具体用例 Service。Domain 不依赖 Application 或 `*-client`，Application 不依赖 Infrastructure 实现类，Infrastructure 不承接用例编排。
- 定时调度、消息消费等输入适配入口可调用 Application 用例。既有工程将技术触发器放在 Infrastructure 时，按入口职责单独识别，不能据此允许持久化 Adapter 调用用例，也不能把合法触发器误报为存储层越界。

## 持久化责任与生成协同

- 按业务责任组织 PO、MyBatis Mapper/Repository、XML 和持久化 Convertor；基础映射、分页和数据源支持可共享，不默认把不同业务集中进一个通用 Repository/Converter。既有包结构按本次影响增量维护，不能仅因目录不同要求迁移。
- 每个 `SqlSessionFactory` 的 Mapper 扫描有明确配置所有者，Mapper 集合及工厂绑定清楚，避免启动类、业务配置和自动配置重叠扫描。多数据源可有多个工厂和扫描配置，分别管理 Mapper、XML、数据源与事务绑定；不要求全工程只有一处 `@MapperScan`。
- MyBatis Mapper 执行 SQL，MapStruct Convertor 生成对象映射；按注解全限定名和职责区分，不把 MapStruct 接口纳入 MyBatis 扫描，也不因名称包含 Mapper 就认定其持久化职责。
- 修改生成模板或批量产出时联动检查模型与字段语义、层/包所有权、输出路径、XML namespace/resultMap/资源加载、访问器与注解处理器、格式及已有相关测试。只改输出目录或包名不代表整条生成链已适配；优先复用工程已有生成器和相关检查，不因此另建一套工具链或治理流程。

## 数据库与 Java 基线

- 新脚手架统一 `verification_database=h2`、`production_database=not-bound`。仅测试和显式 `scaffold-local` 使用 H2；普通配置不设置数据库或默认激活 Profile。不另加生产驱动、第三方数据源或 Mock 服务。
- 生产数据库、DDL、索引和方言按当前需求及真实操作授权接入；H2 测试不能证明生产方言兼容。业务空工程不包含产品 SQL 或 API；独立参考工程包含其专属 H2 脚本及 OAS 3.1。
- DDD / 通用 MVC 沿用项目实际 Boot、Java、Parent、BOM 和处理器版本；平台事实参考 `.template-spec/engineering/backend-platforms.md`。按相同版本与架构理解组件能力和证据，不把缺失记录当已验证。数据分析初始化器已退役，既有代码仍可按需求维护。组件技能不擅自升级或替换 YSS 依赖；涉及 MapStruct + Lombok 时核对 binding 与生成代码，未编译不宣称通过。
- 对 SQL 注入、敏感信息、权限和事务的规则不因 H2 或模板而豁免。MySQL 专属语法规则仅适用于实际采用 MySQL 的存储实现；框架命名/返回包装等差异须记录明确的 YSS 基线例外。

## 存量模块与调用方向

先选一个实际操作，从启动配置和装配入口沿调用到适配器。分别列出根聚合构建、顶层模块、嵌套 Web 等子模块，标出契约、访问控制、用例、领域行为、存储适配和最终装配由谁承担。只在发现具体越界时建议局部修正。已有扩展即使改变模块数量也可保留。MVC 沿用原分层，存量 DDD 无需为对照案例增加 ACL 或拆分 Client。

| 问题 | 核实方法 |
| --- | --- |
| 直接声明了什么 | 读有效 POM 或对应构建配置，区分版本管理、模块声明、真实依赖、排除和作用域 |
| 生产编译能看见什么 | 取对应模块、实际 Profile 的解析树，列出直接与传递路径。测试作用域单列，运行时打包另查产物 |
| 谁实际使用了什么 | 分别搜生产与测试中的类型、调用、生成代码和装配。依赖树无法证明已调用，源码无引用也无法证明物理隔离 |

例如适配器经 Application 在编译期可见访问控制模块，生产无直接使用，Client 仅测试依赖。若约束只禁生产引用，当前无违规调用证据。若要求编译隔离，传递路径仍是缺口，应评估收窄接口依赖或排除该路径并复核装配。不要把测试依赖算作生产引用。

## 事务、并发与文件生命周期

1. 沿真实入口找到事务所有者。查代理拦截、自调用、传播与嵌套、独立提交、异常处理、异步切换和最终提交点。已有命令执行器使用编程式事务时，核对它对外层事务的要求，勿在公共方法再包一层。按时间线标出身份复核、配置版本、业务落库和回执持久化各自在哪次提交生效。
2. 从 SQL、绑定参数、索引、隔离级别与数据库版本核对实际锁对象、模式、顺序与持有期。普通展示读取不套用写锁。例如工程约定业务写按配置根、稳定排序的引用项取共享锁并持有至提交，管理员同序取排他锁。两笔业务可共享配置读锁，仍可能争用业务行。管理员删除须等冲突锁释放，再查版本、有效性和新增引用，按规则拒绝或执行。若管理员先提交，后来的业务写须重验。仅在该约定成立时作此推断。按支持的方言分别用独立连接复现交错、超时和回滚，模拟不能证明无死锁。
3. 画出预留、事务外上传、条件激活与清理的顺序，标明各段持久状态和责任人。数据库回滚无法删除已上传对象。用持久任务号、对象键和版本追踪，激活失败先读实际状态，确认所有权、版本与可重入条件后才复用或重试。保护期内即使暂无引用也不得删除。到期后由清理者再次核对未激活、无引用、无有效占用且版本仍匹配，按约认领后删除并记录结果。删除失败可续办，状态不明先查证，防止与迟到激活竞争。

## 聚合、回执查询与后台触发

- 由须共同生效的业务变化和不变量划聚合。简单协调留在用例，纯读可直接使用授权投影。已有多种回执时，沿操作标识查既有结果提供者接口、注册和分派。业务侧实现提供者，由装配层注册，中央查询依赖接口，避免“查询 → 业务服务 → 查询”的环。核对未匹配、重复注册、当前权限裁剪与终态只读。
- 沿启动配置找出每个周期触发器、队列消费者和存储适配器，分别列出开关、实例数、作用域与调用的用例。只开队列只消费已派发任务，不顺带再注册同一周期扫描。触发器只决定何时和为谁执行，存储层按作用域认领与更新，不能自行扩大范围。
- 单位任务从可信来源解析并校验单位 A，读、认领、执行、回写和重试全程限定 A。缺失或无效时拒绝或隔离并记录，不能退回全局。全局任务须有独立明确入口。重复触发按工程现有业务键、时间窗或租约原子认领，成功终态跳过，在途不抢跑。失败或租约过期先核对已发生的外部动作，仅在可恢复时重入，旧执行者不得覆盖新认领结果。
