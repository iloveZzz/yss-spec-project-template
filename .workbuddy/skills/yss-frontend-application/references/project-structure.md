# 项目与页面目录规范

适用于本技能基线的新工程及新增页面。存量页面局部修复保留已有工作，只有明确迁移时才调整其结构；不因为加载本技能就迁移整个项目。

```text
src/
├── main.ts
├── App.vue
├── api/
│   ├── generated/             # OpenAPI 客户端及 DTO，不能手改
│   └── transport.ts           # 手写网络实现
├── components/ui/             # 跨页面基础组件
├── hooks/                     # 跨页面组合式能力
├── lib/                       # cn 等基础工具
├── services/                  # 普通异步接口、运行时校验与业务映射
├── styles/                    # 全局主题与样式
└── views/
    └── CustomerSearch/        # 也支持 <业务分组>/<页面名>
        ├── index.vue
        ├── components/
        ├── hooks/
        └── schemas/
```

页面和业务分组名称使用 PascalCase，如 `CustomerSearch`、`Customers/Detail`；三个固定子目录始终使用小写。组件文件使用 PascalCase，hook 使用 `useXxx.ts`，schema 使用 `searchSchema.ts`、`formSchema.ts`、`tableColumns.ts` 等表达实际职责的名称。

每个页面必须存在 `components`、`hooks`、`schemas` 三个真实目录；暂时没有职责时用 `.gitkeep` 保留目录，不创建无意义组件或空函数。业务分组只组织页面，共享实现上移到 `src/components`、`src/hooks` 等共享层。路由、store、布局、资源和公共类型目录按实际需要添加，不预建空平台。

## 职责和依赖方向

- `main.ts` 装配应用；`App.vue` 组合页面或已有 RouterView。页面入口统一为 `views/**/index.vue`，不把页面散落在 `src` 根或业务分组中。
- `index.vue` 组合页面区块、页面 hook 和必要的上下文；私有组件负责呈现、交互、焦点和组件局部状态。不为行数指标拆分，不把全部职责转移到一个万能 hook。
- 页面 `hooks` 管理有独立职责的状态、业务动作与副作用，保留真实请求取消及清理。新工程统一命名 `hooks`，不另建同义 `composables` 树。
- 页面 `schemas` 存放实际组件消费的查询字段、列、选项和校验定义，普通页面可继续用 TypeScript。已选 FormKit 的 Vue 表单在新建或本次改造时推荐将渲染结构放在 `schemas/<name>.form.schema.json`，Vue 入口负责装配。简单存量表单沿用原约定。适用条件与装配见 [表单选型与实现](optional-capabilities.md#表单选型与实现)。
- 页面 UI schema、运行时输入校验、OpenAPI 生成 DTO 和写入投影各自维护。`schemas` 内的文件由实际入口消费，请求、可变状态和草稿归现有组件、hook 或 service。依赖按选定技术方案采用，校验规则以真实业务与接口契约为准。
- 类型就近定义；页面内部私有引用统一使用相对路径（`./components/...`、`../hooks/...`），禁止非路由/测试入口通过 `@/views/**` 导入页面文件。页面可以引用共享层，共享组件、hook、service、store、feature、domain 均不反向引用页面目录。多页面复用时提取到真正的共享责任层或按下方 Tier 2 升档规范下沉至 `features/` / `domains/`，不从另一页的内部路径借用实现。

## Tier 1 到 Tier 2 的原位平滑升档

上述结构为中小规模工程的默认起点（Tier 1），不预先创建空的 `domains/` 或 `features/` 目录。以下信号触发[职责检查](domain-architecture.md)。存量优先复用当前边界，只有无法承载且迁移取舍明确时才局部升档至 Tier 2，**保留 `src/{api,components/ui,hooks,lib,styles}` 原位及原 `components.json` 不变**，仅新增 `src/domains/` 与 `src/features/`：

1. 同一业务组件、校验 Schema 或业务 Hook 被 ≥ 2 个不同 `views/` 页面消费；
2. 同一核心业务实体在多页面共享读取、缓存失效同步或存在非平凡跨页业务规则；
3. 单一扁平 `src/services/<name>.ts` 职责混杂或持续膨胀，需要按领域收敛（过渡期 `services/` 严禁反向引用 `views/`/`features/`，且不得与已迁出的 `domains/` 循环互引）。

Tier 2 严格遵循单向依赖：**应用装配（`main.ts`、`App.vue`、`router/`） → `views/` → `features/` · `stores/` → `domains/` → 原位共享底座层**；`domains/<name>/` 与 `features/<name>/` 均只经根 `index.ts` 暴露 Public API，`domains/` 保持零 Vue 组件依赖。需要梳理跨上下文术语或边界决定时，按需补装并使用 `domain-modeling`。

## 校验和完成条件

Frontend Starter 默认内置零新增依赖的 Level 1 原生 ESLint `no-restricted-imports` 边界防线（禁非豁免入口导入 `@/views/**` 及含 `views/` 的相对路径，并阻断 1–2 级跨页私有路径逃逸），同时明示其静态字面量覆盖边界；Tier 2 中大型工程可按 [前端务实 DDD 架构演进](domain-architecture.md#分级静态边界门禁) 与 [工程检查](quality-tooling.md#已确认模块边界的检查) 按需接入 Level 2 依赖分析插件。本版本仍不分发自定义检查脚本或强制构建门禁，按当前改动核对实际目录、入口、调用与类型。

目录核对涵盖基线目录、页面入口与命名、三个必需子目录及散落的页面文件。空占位目录合法，业务分组不要求三目录；页面私有组件的 `index.vue` 不作为新页面。

结构检查证明文件组织符合规范，不证明依赖方向、schema 被消费、组件职责合理或业务正确。这些通过实际调用、类型/行为测试和 review 验证。开发使用真实页面路径更新设计映射、测试和入口，不保留旧路径的兼容转发。
