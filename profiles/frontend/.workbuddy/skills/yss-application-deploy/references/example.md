# 应用部署示例

候选 A 换版后业务查询失败。手册、回退授权、旧版可恢复且无迁移等条件齐备时，回到 B，再查各实例版本和原查询。B 已运行但查询仍失败时，分别报告版本已回退与业务仍失败。只有发布 A 的授权时，保留现场交接。回退只返回已受理时查原操作。

方法来源可查阅原文。[pstack 的写后回读设计](https://github.com/cursor/plugins/blob/e8c120c934bfba4e95da2644a9fa573181c92bff/pstack/skills/poteto-mode/playbooks/shipping.md) · [Google SRE 发布验证](https://sre.google/workbook/canarying-releases/)
