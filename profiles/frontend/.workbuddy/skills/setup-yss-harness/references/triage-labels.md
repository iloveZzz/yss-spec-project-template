# Triage 默认标签映射

`triage` 技能使用以下三条默认分诊分类。在目标工程中可将右列替换为实际 tracker 使用的标签名，不自动创建远程标签。

| 默认分诊角色 | 本仓 Tracker 标签 | 含义 |
| --- | --- | --- |
| `needs-triage` | `needs-triage` | 维护者待评估该条目 |
| `needs-info` | `needs-info` | 等待提交者补充必要信息 |
| `wontfix` | `wontfix` | 确认不予处理 |

配置时优先复用目标工程已有的 `.template-spec/agents/triage-labels.md` 映射，保留用户已定制的标签名。
