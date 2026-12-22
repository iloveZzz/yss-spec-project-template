---
content_profile: plan-spec-v1
---

# 权限查看变更

> 虚构输入；仅为确定性 fixture，不代表已批准业务。

## 功能需求

| ID | 需求 | 优先级 | 来源引用 | 验收引用 | 未决项 |
|---|---|---|---|---|---|
| FR-ACL-01 | 具有审批权限的审核员可查看本部门单据 | P0 | .template-spec/templates/examples/plan-spec/high-risk-source.md :: id:H1 | AC-ACL-01 | 无 |
| FR-ACL-02 | 撤销审批权限后的后续查看请求拒绝且不显示单据内容 | P0 | .template-spec/templates/examples/plan-spec/high-risk-source.md :: id:H2 | AC-ACL-02、AC-ACL-03 | Q-001 |

## 非功能需求

| ID | 需求 | 适用条件/负载 | 指标及单位 | 目标 | 确认状态 | 验证方法 | 来源引用 | 验收引用 | 未决项 |
|---|---|---|---|---|---|---|---|---|---|
| NFR-001 | 权限撤销传播时效 | 权限变更至各校验服务观测期间 | 传播延迟 / 毫秒 | 未知 | 候选 | 分析权限传播记录；目标确认后按窗口测试 | .template-spec/templates/examples/plan-spec/high-risk-source.md :: id:H4 | AC-ACL-02 | Q-001 |
| NFR-002 | 日志不包含单据正文 | 本次拒绝路径日志 | 检查：不存在单据正文 | 日志无单据正文 | 已确认 | 检查拒绝日志样本 | .template-spec/templates/examples/plan-spec/high-risk-source.md :: id:H5 | AC-ACL-03 | 无 |

## 验收标准

| 验收编号 | 对应需求 | 前提 | 触发 | 可观察结果 | 场景类型 | 未决项 |
|---|---|---|---|---|---|---|
| AC-ACL-01 | FR-ACL-01 | 具有权限且单据属于本部门 | 查看单据 | 可见单据内容 | 成功 | 无 |
| AC-ACL-02 | FR-ACL-02、NFR-001 | 当前服务已读到撤销后的权限状态 | 发起后续查看 | 拒绝且不返回单据内容；传播窗口仍待确认 | 拒绝 / 状态变化 | Q-001 |
| AC-ACL-03 | FR-ACL-02、NFR-002 | 撤权后查看请求被拒绝 | 检查该请求的日志 | 日志不存在单据正文 | 拒绝 | 无 |

## 未决项

| ID | 问题 | 判断依据 | 责任人 | 解决时点 | 接收方 / 解决证据 |
|---|---|---|---|---|---|
| Q-001 | 权限传播延迟目标未知；采集传播记录后由负责人确认 | .template-spec/templates/examples/plan-spec/high-risk-source.md :: id:H4；冻结前补齐，不补造阈值 | 安全负责人（虚构角色） | Spec 冻结前 | 工程契约 / 待确认目标 |

## 非目标范围

不主动清除已返回客户端的历史内容。来源：.template-spec/templates/examples/plan-spec/high-risk-source.md :: id:H3。不承诺即时全局失效；当前行为候选，按既有决定协议确认。
