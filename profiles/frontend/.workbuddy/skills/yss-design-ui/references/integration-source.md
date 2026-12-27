# Spec 设计能力适配来源

本次比较来源为 SCRM scrm-frontend 的提交 `a5a331548bf7d2d4c46153506c4b823b4bcd14eb`，只读取已提交内容，不消费其工作区改动。对照设计技能有 9 个变化文件、1 个新增头像；根 DESIGN 同步参考。来源项目的业务实现不是模板的默认产品。

当前桌面规范对照 yss-cli 工作台（本次核对 `69ac0476`）。`workbench-node/src/protocol/appearance.ts` 提供默认偏好，`ui/src/features/appearance/palettes.ts` 提供七主题与 Grok 五色，`ui/src/styles/appearance.css` 和 `ui/DESIGN.md` 提供表面、操作色与效果。模板根 DESIGN.md 记录采用的角色，原型与新工程共用同一套外观资源。保留项目级偏好存储，未引入工作台服务、Bot 布局或桌面窗口能力。以下早期适配和验证记录仅说明来源，不作为当前尺寸或已验证范围。

修改只落在自有主题、方法和 Vue 示例。固定 shadcn-vue vendor 文件及许可保持原样；其清单摘要仍表示原上游内容。Spec 原型继续使用 `assets/prototype` 的独立 package/lock，不与应用 starter 合并依赖。原有上游记录保留，本地适配不冒充上游版本。

2026-11-07 在临时原型执行冻结安装与 Vite 构建；核对所复制的 184 个 vendor 文件摘要。Chromium 在 1440×900、390×844 和 1440×500 验证列表 48px/14/22、固定选择工具区、翻页/重置、确认/取消/Escape、焦点、Teleport 颜色、滚动选项/日期操作、未知场景与过期 ready ticket。修复“显示所有员工”后停用员工仍可选的问题；部门批量选择仅作用于启用员工。此记录只证明上述示例范围，不证明生产服务或业务 UI 还原；其他浏览器、人工读屏和真实触摸未覆盖。

2026-11-08 依据用户确认的组件自主接入要求，设计与应用共用项目根 `.agents/skills/yss-frontend-application/references/component-engineering.md`。该叶子由 Spec/Frontend 的 project、skills 两种安装模式分发，不安装完整应用技能。原型可按需调查并引入清单外官方固定源码，在目标原型单独记录；模板 35 组登记清单、28 组随附快照、原始摘要、独立 package/lock 与许可保持原样。大版本升级、已有定制或全局主题变化仍先提供具体影响方案，由用户决定。该记录说明方法适配，不证明新组件或宿主自动发现已运行验证。
