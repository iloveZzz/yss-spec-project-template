# 前端务实 DDD 架构演进与状态边界

在应用出现跨页面共享业务实体、复合交互区块、服务端缓存与实时同步，或需要接入静态模块边界门禁时按需读取。中小型单页/独立页面应用维持 [项目与页面目录规范](project-structure.md) 的 Tier 1 轻量起点，不预先创建空的 `domains/` 或 `features/` 目录。

## 两档架构与原位平滑升档

YSS 前端采用 **Tier 1（轻量页面模式）→ Tier 2（原位务实领域模块模式）** 两档平滑演进模型。

### 从复用信号判断现有边界

下列信号用于定位需要检查的调用点。存量工程先证明现有边界是否够用，复用次数、缓存规模或文件长度不能单独决定迁移。

1. **跨页复用**：同一业务组件、校验 Schema 或业务 Hook 被多个页面消费。不得跨页直引另一页私有目录。
2. **共享业务实体**：同一核心业务实体在多页面共享读取、缓存失效同步，或承载非平凡跨页业务规则；
3. **扁平服务膨胀**：单一 `src/services/<name>.ts` 职责混杂（同时耦合传输协议、DTO、业务规则与 UI 展示标签）或持续膨胀影响维护。

从实际页面沿组件、校验、请求状态、业务服务追到传输适配。对照项目约定和导入图，说明当前能承载什么、哪条边越界、最小调整是什么。只咨询时交付判断和证据，未知行为单列。既有缺陷不当作必须保留的约定。

| 复用对象 | 存量优先位置与方向 |
| --- | --- |
| 页面布局、单页草稿和私有交互 | 留在所属页，另一页不直引其私有目录 |
| 跨页业务组件 | 复用既有业务组件公共入口，输入数据、输出事件。若工程已有 ui、common、layout、business 分层，保持原职责，下层不导入页面 |
| 金额精度等纯校验 | 两页调用现有共享规则层的同一实现，无 Vue、页面状态或网络依赖。若各页精度政策不同，传入参数或保留各自策略 |
| 协议转换 | service 或已有防腐层（ACL）负责 DTO 与业务模型映射，展示标签留给视图。后端访问控制另行核对 |

例如实际导入为 `Contacts → Patients/private/amount → Contacts/private/precision` 且 precision 回引 amount，指出闭环的两条具体边。只抽取共同的纯精度判定，双方改依赖它，复查导入图和边界值。没有环的第二个消费者直接复用。已选 Tier 2 的工程通过相应域的公开 `index.ts` 引用，保留依赖方向。空白工程仍从 Tier 1 起步。现有边界确实无法承载且迁移取舍已明确时，才对受影响范围采用下述方案。

### Tier 2 原位目录结构

升档采用**原位兼容策略**：保留 Starter 与既有工程的 `src/{api,components/ui,hooks,lib,styles}` 原位作为共享底座层，不要求迁入 `src/shared/`，不改配 `components.json` 与既有样式别名；仅按需新增 `src/domains/` 与 `src/features/`。

```text
src/
├── main.ts
├── App.vue
├── router/                         # 应用装配层（可按需导入 views/**/index.vue）
├── views/                          # 路由页面层（薄装配，页内一律相对导入）
│   └── OrderDetail/
│       ├── index.vue
│       ├── components/
│       ├── hooks/
│       └── schemas/
├── features/                       # Tier 2 跨页业务能力层（动词/复合交互，仅经 index.ts 暴露）
│   └── document-viewer/
│       ├── ui/
│       ├── hooks/
│       ├── use-cases/
│       └── index.ts
├── stores/                         # 跨页客户端与草稿状态层（与 features/ 同级权限）
│   └── spec-draft.ts
├── domains/                        # Tier 2 核心业务域层（名词，零 Vue 组件依赖，仅经 index.ts 暴露）
│   └── spec/
│       ├── model.ts                # 只读领域模型、Branded ID、Discriminated Union 状态
│       ├── schemas.ts              # Zod / Valibot 运行时契约防线
│       ├── mappers.ts              # 纯函数 ACL 映射（DTO -> 领域模型）
│       ├── rules.ts                # 纯业务规则与状态转移函数（零 DOM/网络副作用）
│       ├── queries.ts              # @pinia/colada query key 与 defineQueryOptions 封装
│       └── index.ts                # 唯一 Public API
├── services/                       # 存量过渡层（渐进收敛进 domains/，新领域不再继续堆入）
├── api/                            # 原位共享底座：generated/ + transport.ts
├── components/ui/                  # 原位共享底座：shadcn-vue 本地原语
├── hooks/                          # 原位共享底座：无业务语义的通用组合式能力
├── lib/                            # 原位共享底座：cn 等基础工具
└── styles/                         # 原位共享底座：全局语义主题与样式
```

### 单向依赖、Public API 与同层隔离

严格遵循自上而下的单向依赖方向：

**应用装配（`main.ts`、`App.vue`、`router/`） → `views/` → `features/` · `stores/` → `domains/` → 原位共享底座层（`api/`、`components/ui/`、`hooks/`、`lib/`、`styles/`）**

- **Public API 封装**：每个 `domains/<name>/` 与 `features/<name>/` 必须通过根目录 `index.ts` 暴露公开接口，外部模块禁止绕过 `index.ts` 深导其内部文件。
- **各层硬性边界**：
  - `views/`：同层严禁跨页互引；页面内部私有文件统一使用相对路径导入（`./components/...`、`../hooks/...`）。
  - `features/`：同层原则上不直接互引；多能力需要协同编排时由 `views/` 组合，或将稳定共享概念下沉至 `domains/`。
  - `stores/`：依赖权限与 `features/` 同级——可依赖 `domains/` 与共享底座层，严禁反向导入 `views/`，严禁被 `domains/` 或共享底座层反向导入。
  - `domains/`：零 Vue 组件依赖；同层原则上保持隔离，确需跨领域引用稳定核心类型（如 `ProjectId`）时，仅允许经目标域 `index.ts` 无环单向引用（禁止循环依赖与深导内部文件）。
  - 过渡期 `services/`：存量工程收敛过渡层，严禁反向导入 `views/` 与 `features/`，禁止与已迁出的 `domains/` 形成双向循环依赖。
  - 原位共享底座层：严禁反向引用 `domains/`、`features/`、`stores/`、`views/` 或应用装配层。

### 深度模块与反模式禁令

结合 `codebase-design` 深度模块原则，明确禁止以下过度设计：

- **禁止“Java-in-TypeScript”重型 OOP 领域层**：不在 `domains/` 中编写带 getter/setter/继承树的可变聚合根类，不为单一实现强造 `IXxxRepository` + `XxxRepositoryImpl` + DI 容器。
- **禁止浅透传包装**：删除某模块若复杂度随之消失，则该分层多余；领域模块应把契约校验、映射、不变量和查询选项凝聚在窄小的 `index.ts` 之后。
- **禁止前端复制后端物理表镜像**：`domains/` 只建模服务于界面任务与前端不变量的读取/命令模型，不替后端维护跨表持久化一致性。

## 务实函数式领域建模与反腐层（ACL）

### 标准四段数据管道

```text
Orval 8 生成 DTO (src/api/generated/)
  → 运行时契约校验 (domains/<name>/schemas.ts, Zod / Valibot)
  → 纯函数 ACL 映射 (domains/<name>/mappers.ts)
  → 只读领域模型与纯规则 (domains/<name>/model.ts & rules.ts)
```

1. **生成传输层**：Orval 8 生成原始 HTTP 函数与 DTO，原始 DTO 绝不直接穿透到组件模板或草稿状态。
2. **运行时契约防线**：网络响应属于不可信输入；在领域边界使用工程选定的运行时校验器（如 Zod 或 Valibot）解析关键结构、必填字段与枚举。字段漂移或未知关键枚举在边界显式抛错/拒绝，不得静默强转或吞错。
3. **纯函数 ACL 映射**：将后端 `snake_case`、状态码或字符串时间转为前端语义化、只读的领域模型，后端字段改名只影响本域 `schemas.ts` 与 `mappers.ts`。
4. **类型级不变量与零 DOM 纯规则**：
   - **Branded Types**：对易混淆的业务主键使用品牌类型，在编译期阻止裸 `string` 或不同主键串用：
     ```ts
     type Brand<K extends string, T> = T & { readonly __brand: K }
     export type SpecId = Brand<'SpecId', string>
     export type ProjectId = Brand<'ProjectId', string>

     export function asSpecId(raw: string): SpecId {
       if (!raw.trim()) throw new Error('SpecId 不能为空')
       return raw as SpecId
     }
     ```
   - **Discriminated Unions**：对异步、编辑、提交、冲突、审批等互斥状态使用可辨识联合替代多布尔标志位共存，让非法状态在类型层面不可表达：
     ```ts
     export type DraftState =
       | { readonly kind: 'clean'; readonly text: string; readonly baseVersion: number }
       | { readonly kind: 'editing'; readonly text: string; readonly baseVersion: number }
       | { readonly kind: 'saving'; readonly text: string; readonly baseVersion: number; readonly operationRef: string }
       | { readonly kind: 'unconfirmed'; readonly text: string; readonly baseVersion: number; readonly operationRef: string; readonly receiptId?: string }
       | { readonly kind: 'failed'; readonly text: string; readonly baseVersion: number; readonly errorMessage: string }
       | {
           readonly kind: 'conflicted'
           readonly text: string
           readonly baseVersion: number
           readonly serverVersion: number
           readonly serverText: string
         }
     ```
   `operationRef` 仅关联当前会话中的原提交快照，不能当作服务端回执号、幂等键或授权依据。提交后可继续编辑时，草稿与原提交分别保存。无响应时也能进入 `unconfirmed`，只有取得真实回执号后才携带它。
   - **零 DOM 纯单测**：`domains/<name>/rules.ts`、`mappers.ts` 与 `schemas.ts` 不依赖 Vue 组件、DOM 或 Pinia 全局实例，应支持在纯 Node/Vitest 环境中毫秒级验证边界输入与状态转移。

### 与 `CONTEXT.md` 及 `domain-modeling` 协同

- 新建或扩展 `src/domains/<domain>/` 时，目录名与核心类型优先复用项目根 `CONTEXT.md` 中已确认的稳定英文标识和业务术语。
- `domain-modeling` 在 Frontend Profile 中保持为**可按需补装技能**（默认不占用轻量项目安装清单）。出现以下任一场景时，按需补装并使用 `domain-modeling` 对齐业务词汇与边界决定：
  1. 工程首次从 Tier 1 升档至 Tier 2 并划分 `domains/`；
  2. 多个业务域共享同名但语义不同的概念；
  3. 业务状态归属、权限判定时点或关键架构取舍存在分歧并需要沉淀 `CONTEXT.md` 或 ADR。

## Server State 与 Client/Draft State 分层双轨

先从调用点核实谁管理读缓存、谁持有草稿、谁启动轮询。已有查询管理器或等价封装满足要求时沿用，缺什么先局部补足。下表的库用于新选型，不能因跨页改库。

- 按账号、单位、授权范围、对象和实际查询参数隔离键。确认哪些查询允许复用及新鲜期，敏感或强实时数据按约不缓存。并发同键共享在途请求，一页离开只解除自己的订阅，最后一位离开按约取消并传递信号。写成功使对应列表与详情失效，刷新失败只重读。
- 核对工作区页签、KeepAlive 激活、文档可见性和卸载。失活停定时器、解除本页订阅，恢复只启动一个调度，按新鲜度补读。后台轮询按项目协议标记为非用户活动，核对服务端是否真的不续期。用户主动操作按会话约定处理。
- 迟到的成功、失败和清理回调都要匹配会话代次、对象和最新请求。切换身份清理旧代次所有读写状态，撤权时清除越权字段、选中项和持久缓存。仅干净同步态可水合草稿，编辑、保存、待核对、失败和冲突均保持独立。

| 状态象限 | 权威所有者 | 适用场景与关键规则 |
| --- | --- | --- |
| **Server State（服务端读缓存）** | 新选型中大型/共享缓存/实时同步：**`@pinia/colada`**（推荐）；轻量单页：[VueUse 的 useAsyncState](vueuse.md#轻量单页读取)；`@tanstack/vue-query` 为按需备选 | 复用原查询入口。Tier 2 下封装于 `domains/<name>/queries.ts`（如 `defineQueryOptions`）。WebSocket/实时事件只触发对应 query key 失效，不直接改写用户草稿。**同一读取路径严禁叠加两套请求状态引擎**（也不得同时维护手写 `AbortController` + `shallowRef` 副本状态机）。 |
| **Client / Draft State（本地编辑草稿）** | 页面局部状态，或按实体 ID 分键的**独立 Pinia Draft Store**（如 `src/stores/<name>-draft.ts`） | 与服务端查询缓存失效严格物理隔离；遵循下文语义状态水合守卫；登出或切换租户时与服务端缓存一并清理。 |
| **URL State（可分享导航态）** | Vue Router Query | 承载筛选、排序、页码、标签页等刷新或分享需恢复的状态；读取时必须做类型与范围校验；敏感输入与草稿不入 URL。 |
| **局部瞬时 UI 态** | 组件内部 `ref` / `computed` | 对外暴露只读（`readonly`），派生值一律用 `computed`，禁止用 `watch` 做状态镜像拷贝。 |

### 草稿水合与写入保护规则

权限或身份变化时先清除不可持有的内容，下列保留和重试规则仅适用于当前获准的数据。可按 `DraftState` 可辨识联合建模（存量守卫须同时排除待核对、失败、冲突和身份或对象不匹配）：

1. **仅干净态允许自动水合**：只有处于 `clean`（干净已同步态）时，服务端查询刷新或实时重连响应才可自动更新草稿文本与 `baseVersion`。
2. **保护尚未同步的草稿**：处于 `editing`、`saving`、`unconfirmed`、`failed` 或 `conflicted` 任一状态时，后台刷新、缓存失效或 WS `resync` **绝不得覆盖**用户本地编辑内容；若服务端版本已推进，可记录最新服务端快照用于提示冲突，同时保留用户输入。
3. **提交中防重与终态保护**：进入 `saving` 后立即阻止重复提交，未确认服务端终态前不得静默清空草稿；超时或结果未知时进入待核对态，继续防重。按 `.template-spec/agents/operation-contract.md` 核对结果，查到原提交成功也不能清空后续编辑。
4. **失败保留与显式冲突恢复**：已确认保存失败才退回 `failed`（或保留未保存态并附错误信息），按契约保留获准输入并给出修正或核对入口，且继续受水合隔离保护；进入 `conflicted` 后，仅当用户显式放弃本地草稿（接受服务端最新版）或显式解决冲突并重新保存成功后，才允许回到 `clean` 态。
5. **跨记录与跨会话隔离**：独立 Draft Store 必须按实体 ID 分键存储，切换编辑实体 B 不得影响实体 A 未保存草稿；用户登出或切换租户时统一清理草稿与查询缓存。

### 上帝页面与复杂写流治理

- `views/<Page>/index.vue` 定位为薄装配层：只负责读取路由参数、组织顶层布局区块与连接必要上下文，不堆砌多条并发写流。
- 涉及多步交互、乐观提交与版本冲突解决的复杂写流，抽离为 `features/<name>/use-cases/` 或页面 `hooks/` 下的纯 TS 显式状态转移模块，配合零 DOM 单测覆盖状态×事件矩阵。不为机械行数上限拆分组件，而按状态归属与职责边界拆分。

## 分级静态边界门禁

### Level 1：Starter 默认零依赖防线

Frontend Starter 的 `eslint.config.mjs` 默认内置基于 ESLint 10 原生 `no-restricted-imports` 的边界规则（零额外依赖、不改动锁文件）：

- **页内相对导入**：`views/<Page>/**` 或 `views/<Group>/<Page>/**` 内部私有引用统一使用相对路径（`./components/...`、`../hooks/...`、`../../schemas/...`；`components/` 内部子目录兄弟组件如 `../Header/index.vue` 同样放行）。
- **全局禁非豁免入口导入视图**：路由与视图装配统一经 `src/App.vue`、`src/router/**`（或单文件 `src/router.{ts,js,mjs}`）；除上述路由装配入口及测试文件（`**/*.{test,spec}.{ts,tsx,js,mjs}`、`src/**/__tests__/**`、`src/tests/**` 与根目录 `tests/**`）外，其余全部源码统一禁止静态导入或静态重导出 `@/views/**` 及任何进入 `views/` 目录段的相对路径（包括 `./views/**`、`../views/**`、`./../views/**`、`../../src/views/**`，覆盖 `views/`、`features/`、`stores/`、`domains/`、`services/` 与原位共享底座层）。
- **阻断同级及邻近跨页相对逃逸**：页面根级文件阻断 1–2 级跨页私有目录及页面入口相对导入（含 `./` 前缀与 `?`/`#` 查询后缀）；页面私有三目录（`components/`、`hooks/`、`schemas/`）内部文件阻断 2 级跨页相对逃逸，避免误伤页内 1 级兄弟组件目录（如 `components/Sidebar/Panel.vue` 导入 `../Header/index.vue`）。

**Level 1 已知覆盖边界（诚实声明）**：原生 `no-restricted-imports` 仅覆盖静态导入与静态重导出（`import`/`export ... from`）的字面量路径文本匹配，**不覆盖**跨业务分组的 3 级及以上相对逃逸（如 `../../../OtherGroup/OtherPage/...`）、深层页内嵌套子目录（如 `components/A/B/C.vue` 导入 `../../Header/index.vue` 触发的 2 级模式误伤或页内再嵌套同名 `components/` 目录）、中间段 `.././` 或 URL 编码的等价绕过、**动态导入（含字面量 `import('...')`、变量导入与 `import.meta.glob`）**，以及符号链接。通过 Level 1 不等同于完成完整模块依赖图校验。

### Level 2：Tier 2 中大型工程按需边界插件

当工程升档至 Tier 2（多域并行演进或需强控五层依赖与 Public API）时，按需在目标工程引入 1 个依赖边界分析插件，并结合 [工程检查](quality-tooling.md#已确认模块边界的检查) 验证别名、动态导入与依赖环：

- **候选工具 A：`eslint-plugin-boundaries`**（适合与 ESLint flat config 一体化执行，按 `boundaries/elements` 声明 `app`/`view`/`feature`/`store`/`domain`/`shared` 六类元素，强制单向依赖与 `index.ts` Public API）：
  ```js
  // eslint.config.mjs（按目标工程已安装插件版本核对 API 后接入）
  // 关键规则语义：
  // 1. view -> feature, store, domain, shared（禁止 view -> view）
  // 2. feature, store -> domain, shared（禁止反引 view，禁止同层 feature 互引）
  // 3. domain -> shared, domain(仅经 index.ts 且无环)（禁止反引 view/feature/store）
  // 4. shared -> shared（禁止反引任何上层）
  // 5. 外部导入 domain/feature 仅允许命中其根 index.ts
  ```
- **候选工具 B：`@softarc/sheriff-core`（Sheriff）**（适合强调无桶或 TypeScript 路径解析精确度的中大型单仓，用 `sheriff.config.ts` 声明 `depRules` 标签矩阵，同样在 `pnpm lint` 或独立脚本中执行）。
- **存量工程渐进迁移策略（基线豁免 + 增量零违规）**：存量工程首次接入 Level 2 时，不要因历史跨页引用阻塞日常迭代；先将已有违规文件显式登记为受控豁免清单（并标注归属域与清理目标），对所有新增与本次触达文件强制 `error` 级零违规，再按业务域分批清零存量基线。接入前后按 [工程检查](quality-tooling.md#已确认模块边界的检查) 用违规探针实测规则确能拦截。
