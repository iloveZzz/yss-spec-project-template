# 测试与联调示例

订单重试后应只有一条记录。保留相同输入与原幂等键，按独立数据查询回读最终条数。一条通过，两条失败，仅看到成功响应时条数未验证。用例过时和实现缺陷分别交给相应承接人。

方法来源可查阅原文。[Matt 的行为断言](https://github.com/mattpocock/skills/blob/1fffdf0c54d934d4cde43044cdf7477ec5284dfd/skills/engineering/tdd/SKILL.md) · [pstack 的项目验证](https://github.com/cursor/plugins/blob/e8c120c934bfba4e95da2644a9fa573181c92bff/pstack/skills/create-verification-skill/SKILL.md)
