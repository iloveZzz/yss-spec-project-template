# target-domain-model

适用于实际采用 DDD 的工程；沿用当前模块、接口和领域模型，不从目录名称或登记状态推断架构。

## 前置与所有权

- 写模型通过 Domain Gateway；展示读模型通过 Application Query Port。端口缺失或签名需要变化时，结合当前需求与调用方使用 yss-domain / yss-application 明确语义，并同步受影响实现；只有关键业务决定缺失时才澄清。
- Infrastructure 实现既有端口，拥有 PO、Repository/Mapper、XML、持久化 Convertor、GatewayImpl 和 QueryAdapter；严禁依赖 `*-client`，不拥有领域规则、对外契约 DTO、HTTP 协议壳或业务事务。
- Domain Gateway 只交换 Aggregate、Domain Model、领域值和标识；展示分页、列表和读模型走 Application Query Port，`PageQuery` 不进入 Domain。

## 结构决策

- 包与 module 沿用实际工程结构；新脚手架的持久化责任位于 Infrastructure，既有工程不得因本 Skill 自动迁移目录。
- 写模型转换覆盖 `PO <-> Domain Model`；读模型转换只到 Application 内部查询事实/投影（如 `*Projection` 或内部 `*Result`），由 Application 再转换为 `*-client` `*Response` 并执行字段权限投影。Infrastructure 严禁依赖 `*-client`，不生成或返回 `client` DTO/Response 或 Web VO/CMD。
- Repository 基类、Mapper/XML、分页与批量能力由 `yss-mybatis` 当前能力矩阵决定，不把组件版本方法名写成领域规则。
- 事务归 Application 用例。GatewayImpl/QueryAdapter 只执行端口语义，不新增业务编排。

## 按本次影响核对

- Domain 不反向依赖 `*-client`、Infrastructure、Mapper、PO 或组件类型；Infrastructure 不依赖 `*-client` 或 Web。
- 经 Domain Gateway 保存后可重新加载语义等价的 Aggregate。
- Query Port 覆盖分页 total、空结果、排序/过滤白名单和字段转换。
- Mapper/Repository 按实际数据库与方言核对；H2 不能证明生产方言。

## 持久化决策与映射

- 按当前持久化需求明确 Mapper 基类及源码依据、主键、逻辑删除、审计填充、并发版本、敏感字段、分页责任和命中时的批量策略。未命中分页或批量时写明理由，不创建空适配器。
- 多表聚合按同一 Application 事务保存，重载后比较身份、值对象、集合与业务状态；并发写入按当前并发策略验证冲突或幂等结果。
- 机械字段使用 Spring MapStruct Bean；聚合重建可通过显式工厂或自定义映射方法。业务状态校验由领域入口拥有，禁止为了映射而开放破坏不变量的 setter。
- 明确创建与更新的 null 语义、枚举未知值和审计字段保留；转换器不得静默创造业务默认值或吞掉非法持久化状态。
- 包名与类型后缀沿用现有工程；Mapper 与 Repository 的命名不能替代职责、运行时发现和行为验证。
