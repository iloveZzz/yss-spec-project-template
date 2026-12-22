---
name: yss-openui-prototype
description: 指定 OpenUI 或要求组合可复用业务组件时，制作可独立评审的交互原型，支持保留草稿的局部改稿及旧原型复现。
---

# 用 OpenUI 组合业务原型

1. 明确任务、角色、入口、结果和不能丢失的状态。普通页面沿用同项目 yss-design-ui。已有 Vue 或 A2UI 原型的局部修改沿用原方式。明确要求复现时保留旧版，使用独立目录。
2. 按[能力速查](references/catalog.md)只读当前任务对应的说明和示例。按同项目 yss-design-ui 的设计基线、组件快照和许可准备。先确认目标目录不存在，在项目根运行 `python3 .agents/skills/yss-openui-prototype/scripts/compose.py prototypes/my-demo`。进入生成目录，执行 `pnpm install --frozen-lockfile`、`pnpm dev`。需要工作台相对路径预览时执行 `pnpm build`。
3. 在 src/App.vue 注册可用组件、状态与动作，在 src/page.oui 组合页面。逐项提供允许的参数、必需动作和保护草稿的条件。优先修改组合描述。用 Vue 管理对象、业务校验、资格、选择与模拟结果，不能把整页塞进单个节点或在描述中执行脚本。
4. 按 [改稿与复现](references/editing.md) 处理布局、冲突和失败。用本地预览验证首要路径、拒绝和恢复。交付可编辑工程、入口、模拟范围、角色、重置方式和实际操作结果，明确未核对部分。产品视觉按项目基线单独评审。

关联规格时分清可用入口、说明和测量附件，记录实际版本与适用条款或场景。目录只作定位，原型自检注明模拟边界。涉及 Playbook 查证时按项目根 `.template-spec/agents/spec-reader.md` 的「原件写法与回读」处理。

## 企业业务场景

- 筛选与多页编辑、预检与部分重试、阶段看板或身份切换，按[企业组件用法](references/components.md#企业组件)选用。需要追溯适配与许可时查[来源说明](references/sources.md)。计数单位、资格、失败种类和模拟结果由场景给出。
- 同一会话内改稿时，把已应用条件、输入草稿、选择、批次和当前身份留在宿主。处理中可以编辑候选，结果返回后才由用户应用。权限变化立即按新范围处理。
- 更新技能不迁移既有工程。明确升级时保留旧版，按选定工程在新目录组合，核对两版实际操作和差异。独立试装只替换场景与声明，比较两边 src/kit 的内容。

## 连续改稿

新工程需要累积设计、撤销重做、同版交接、独立固定表单或授权内页签调序时，沿用起步页的 createRevision 和 RevisionSurface。先看[可改项与绑定](references/revision.md)。设计候选与业务草稿分别处理，导出只交接生效设计。旧工程的 createScene 与 Surface 仍可使用，升级前保留原版。

## 需要临时增加字段时

新建可扩展的表单原型，在第 2 步的 compose.py 命令加 `--fields`。已开放区域要新增可选短文本、长文本、日期、金额或本地固定单选与多选，先读生成工程 README.md。已接入 x-ui 的工程按[字段扩展](references/fields.md)只改独立表单，核对新增、编辑、列表和详情。单独调展示名用 x-ui.label。旧版按现有 .oui 显式绑定。应用前核对未绑定区域、停用值和草稿。权限、必填及联动仍归宿主，普通起步页和旧工程不自动开放。

## 多页原型与交接

- 需要导航、卡片和表格切换、跨页草稿或独立移动界面时，用 `--workspace` 生成[项目工作区](references/workspace.md)，与 `--fields` 二选一。按[桌面与 iOS 交互约定](references/workspace.md#两端的交互约定)分别核对选择、返回、草稿、保存回读和减少动效。
- 需要把已应用的设计作为新工程起点时，按[固化工程](references/project.md)从可信本地源码生成独立副本。核对重启后的默认设计、许可和数据范围。

## 外观

新工程自动带入设计技能的 `assets/appearance`。经典浅色默认启用，按需使用 `VITE_YSS_APPEARANCE=true pnpm dev` 展示选择器。通过 Vue 宿主切换配色与明暗，不在组合文档内重复存储主题。核对默认、字段及工作区入口，切换主题保留修订、选择和草稿。
