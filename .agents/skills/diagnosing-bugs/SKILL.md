---
name: diagnosing-bugs
description: Diagnosis loop for hard bugs and performance regressions. Use when the user says "diagnose"/"debug this", or reports something broken/throwing/failing/slow.
---

# 故障诊断

读取相关代码、错误输出和环境事实，形成能解释用户症状的假设。从 Home 仓排查跨端或跨服务缺陷时，按项目根读取 `.template-spec/agents/home-repo-navigation.md` 沿真实调用链定位上下游仓库与日志，未获写入授权的关联仓保持只读。已有明确原因时直接做最小修复，不重启冗长问卷。

不确定时逐步缩小影响范围，按需复现、观察日志或使用短期探针；性能问题需要实际测量才能判断瓶颈。参考 [调查方法](references/investigation.md) 与 [反馈信号](references/feedback-loop.md)。

- **猜测性防御补丁零容忍**：每一行交付修复必须追溯到运行期证据或确凿代码机制；“加上可能更保险”的猜测性补丁不是修复，已被证据推翻的假设所引入的改动必须回退。
- **连败 2 次攻击前提**：基于同一根因前提的 2 次修复均未能消除症状时，暂停继续打补丁，先显式写出该前提并用最小探针直接测试前提本身。
- 检查前端行为或验证修复时，必须触发 `modern-web-guidance`，按实际问题核对适用指南并说明未验证范围。
- **同表面复现验证**：修复共享根因并处理调用方后，优先回到最初观察到缺陷的同一表面（UI/HTTP/CLI/任务）重放原复现步骤；单测通过仅证明局部逻辑，不能单独替代同表面复现（无法驱动同表面或无法运行时区分代码推断与实际观察，并明示限制）。

回归测试、复现命令和额外审查按任务需要选择，不要求先写失败测试或完整执行固定阶段。输出原因、修改和已知限制，清除本次临时调试输出。日志中的令牌、密码和个人数据脱敏；保护用户文件，不扩大修复范围。
