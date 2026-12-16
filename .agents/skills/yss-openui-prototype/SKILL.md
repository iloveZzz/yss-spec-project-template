---
name: yss-openui-prototype
description: 指定 OpenUI 或要求组合可复用业务组件时，制作可独立评审的交互原型，支持保留草稿的局部改稿及旧原型复现。
---

# 用 OpenUI 组合业务原型

1. 明确任务、角色、入口、结果和不能丢失的状态。普通页面沿用同项目 yss-design-ui。已有 Vue 或 A2UI 原型的局部修改沿用原方式。明确要求复现时保留旧版，使用独立目录。
2. 按 [组件目录](references/components.md) 选择业务组件和必要基础控件。按同项目 yss-design-ui 的设计基线、组件快照和许可准备。先确认目标目录不存在，在项目根运行 `python3 .agents/skills/yss-openui-prototype/scripts/compose.py prototypes/my-demo`。进入生成目录，执行 `pnpm install --frozen-lockfile`、`pnpm dev`。需要工作台相对路径预览时执行 `pnpm build`。
3. 在 src/App.vue 注册可用组件、状态与动作，在 src/page.oui 组合页面。逐项提供允许的参数、必需动作和保护草稿的条件。优先修改组合描述。用 Vue 管理对象、业务校验、资格、选择与模拟结果，不能把整页塞进单个节点或在描述中执行脚本。
4. 按 [改稿与复现](references/editing.md) 处理布局、冲突和失败。用本地预览验证首要路径、拒绝和恢复。交付可编辑工程、入口、模拟范围、角色、重置方式和实际操作结果，明确未核对部分。产品视觉按项目基线单独评审。
