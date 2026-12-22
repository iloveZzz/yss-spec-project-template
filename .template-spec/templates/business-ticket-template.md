---
schema_version: 1
kind: business-ticket
id: BT-<stable-id>
version: v1
status: draft
spec:
  ref: .work/<feature>/spec.md
  version: v1
  digest: sha256:<raw-bytes>
requirement_refs: [FR-ATT-01, FR-ATT-02]
acceptance_refs: [AC-ATT-01]
dependencies: []
source_refs: []
open_questions: []
---

# <用户行为与可验收结果>

仅在明确要求拆票时使用，是业务规格的组织形式，不是额外必交付物。按主 Spec 的「对应需求」将相关 AC 填入 `acceptance_refs`，把关联的完整 FR 编号去重后填入 `requirement_refs`。上方为示例，按原稿替换。字段按实际来源填写，不为模板补造集合、身份或已确认决定。

Ticket 是工作项，Issue 是一种承载方式。规则以原始来源为准；文件来源仍引用原文件，Issue 本身是来源时才以其正文为准。采用 tracker 时，当前执行状态在该 tracker 维护，此模板不要求另建状态台账或业务票与工程票两层结构。

描述业务对象、信息含义、权限、状态、必填与唯一性等规则；不推导物理表、存储类型、索引、DDL、生产 API 契约或实现切片。既有技术事实仅注明来源与业务影响，原型模拟不构成生产承诺。

## 业务结果

<哪个角色完成什么行为，获得什么可观察结果。>

## 范围

<业务边界、适用规则、成功与失败/恢复路径；source_refs 按需绑定规则、场景和设计，使用精确 ID 或标题。>

## 非目标

<明确不覆盖的业务范围。>

## 验收

<引用原始 AC 并解释本票交付的行为；不得在这里改变已批准规则。>

## 关联工程

<有实际工程工作项、代码变更或 PR/MR 时引用其真实位置及覆盖范围；没有则省略，不为填此节创建工程票或设计生产数据库/API。>

## 实际结果与完成边界

<按本票 AC 记录已观察结果、未满足项和未验证项，附现有证据位置；尚未实施时据实说明。只有实际验收支持时才报告业务完成，子票关闭或 PR/MR 合并不自动代表本票完成。更新或关闭条目仍使用对应授权，不额外要求统一测试报告或审批。>

## 风险

<业务风险、依赖、约束与处置；未决项在 frontmatter.open_questions 登记责任人、解决时点和 blocking，未知信息写未知。>
