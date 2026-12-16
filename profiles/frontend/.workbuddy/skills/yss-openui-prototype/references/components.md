# 原型组件目录

脚本把 assets/starter 和 yss-design-ui 的固定组件、许可、主题复制到独立工程。默认取工程根目录的 .template-spec/design/tokens/variables.css，项目另有同角色变量时追加 `--tokens 路径`。启动文件为 src/main.ts，业务状态由 App.vue 持有。生成后普通生成文件归该工程所有。无需连接工作台或获取运行时模型凭据。

## 新建页面

`src/page.oui` 是可编辑的 OpenUI Lang 文件。起步页的 Actions 和 Records 是两个具名业务槽位，分别渲染 ActionBar 和 BusinessList。点击新增任务应追加一行。交换根数组中的两项即可调整顺序。

```text
root = Workspace([entries, rows])
entries = Actions(["add"])
rows = Records(["name"])
```

每行一个完整声明。根节点列出全部槽位，不能省略、重复或留下游离节点。每个组件接收 JSON 字符串数组作为参数，具体字段、操作名和可选值由场景注册。要用两张表就分别命名为 Orders 和 Details，底层仍复用 BusinessList。这个子集不接受脚本、工具调用、动态表达式或远端查询。

在 `createScene(page, blocks, options)` 中用 `block(render, required, optional)` 注册槽位，从 render 的参数读取列顺序、动作、可见项或容器类型。必需参数缺失、未知参数、重复值均拒绝。互斥条件交给 options.check，返回空串表示可用。OpenUI Renderer 渲染通过检查的声明，业务资格在触发动作时仍由宿主判断。

| src/kit 组件 | 输入与输出 | 可操作示例 |
|---|---|---|
| FilterBar | label、placeholder、v-model、search、reset，插槽可补条件 | 将输入和已采用条件分开。回车应用，重置后恢复初始集合 |
| BusinessList | rows 的 id 唯一，columns 按列名映射标题。同名插槽取得 row，openLabel 启用 open 事件 | 查看一条记录。传 selection、disabledReason 和 select 后尝试勾选有权与无权的行 |
| ActionBar | actions 含 key、label、disabled、secondary；action 回传 key | 分别配置新增与批量通过，点击时核对当前选择及权限 |
| RecordPanel | open、title、drawer、wide、close | 在宿主保留同一份草稿，切换 drawer。关闭或取消时只撤销未保存输入 |
| RecordFields | items 为标题与已格式化展示值 | 查看详情及只读值。按身份从输入中剔除不可见字段 |
| Surface | scene、可选 examples；scene.edit() 打开改稿面板 | 更换根节点顺序后应用，故意删掉必要动作再试一次 |

增加字段用生成目录中的 Input、Textarea、Label 等基础组件。业务模型、模拟数据、权限、错误文案和流程放在具体工程内，切勿将项目中的人员、客户、权限规则写进通用组件。

## 企业组件

生成工程中的 src/kit 可按组件导入。原始位置、许可和差异见[来源说明](sources.md)，生成工程根目录另有 COMPONENT-SOURCES.md。以下参数中业务文字、单位和数据均由宿主提供。不要把测试样例当成默认业务政策。

| 组件 | 对象、事件和现场 | 操作例 |
|---|---|---|
| QueryForm、FilterBar | submit 或 search 在输入法合成阶段被阻止。FilterBar 的 reset 清空主输入，附加条件由宿主一同清空。已用条件与 v-model 分开保存 | 在 FilterBar 默认插槽加入 SingleSelect，输入姓名、搜人并选中，再搜索。只改输入不改变现有行 |
| SingleSelect、ClearField | 单选用字符串 v-model、label、options。选项含 value、label，可补 description、group、disabled。禁选项不能提交。桌面搜索后直接选定。手机底部面板点完成才回写，取消保留原值。搜索词仅在弹层内有效。ClearField 用同一 v-model 包住一个可编辑控件 | 清空已选值后焦点回到触发器。只读值用 RecordFields，必填在业务保存时再核对 |
| usePagedList、TablePagination | 传 rows 取数函数、matches、compare 和正整数 size。返回排序后的 rows、分页 visible、current、pages、hidden、descending、reverseOrder。将 visible 传给 BusinessList，用 hidden 过滤声明中的可选列。TablePagination 绑定 v-model=current、pages、size | 查询和改排序字段时设 current 为 1。保存后只替换目标 id，页数缩减时自动收回。用 matches 判断不可见，不能只找当前页 |
| BatchPrecheckSummary | 接收 total、eligibleCount、unit、动作计数 split 和原因 hint。只有展示能力。ActionBar 插槽中可独立放置 | 选择一条待处理和一条可重试记录，核对两个动作各自数量。无权时保留选择但可处理为零 |
| BatchResultTable | details 每行有 id、title、batch、status、message、retryable。传 subject、unit、v-model:only-issues，action 插槽说明当前行允许的操作 | 勾选问题筛选再重排。重试成功后筛选仍在。冲突可留在问题中且没有重试动作 |
| StageBoardShell | title、loading、groups。每组含 id、name、rows。card 插槽用 row 渲染业务卡片，详情入口由场景控制 | 以 steps.map(name => ({id:name,name,rows:visible.filter(r => r.stage === name)})) 分组，切回表格核对相同编号 |
| useSnapshot、LoadFeedback | useSnapshot(read) 返回 data、loading、error、load、complete、held、isCurrent。LoadFeedback 接收 title、loading、error、ready、empty，发出 retry、reset | 首次或换范围先关详情再 load(true)。同范围刷新 load(false)。第二参 true 暂停返回，取 held 中的请求号调用 complete(id, 是否失败)。新请求发起后旧请求不能写回，ready 之前不展示表格或空态 |

### 从新目录组装批量操作

将以下声明写入生成工程 src/page.oui。顺序可改。单独选用某一类组件时只注册需要的区块。使用整组 useBatch 时每个区块和首次、重试两个绑定都必需。

```text
root = Workspace([tools, rows, results, log])
tools = ActionBar(["precheck","submit","retry"])
rows = BusinessList(["select","id","title","state"])
results = Results(["issues"])
log = History(["history"])
```

在 src/App.vue 的 script setup 中导入 page、createScene 和 Surface，改用下列注册。模板保留 Surface 并传入 scene。无需连接业务服务。

```ts
import { useBatch } from './kit/batch'
const batch = useBatch({
  rows: [{ id: 'A', title: '会议室' }, { id: 'B', title: '自习室' }],
  columns: { id: '编号', title: '场地', state: '状态' },
  subject: '场地', unit: '间', action: '预约', pending: '待预约', retry: '重试预约',
  forbid: () => '',
  blocked: row => row.id === 'B' ? '维护中' : '',
  decide: (_, retry) => retry
    ? { status: '成功', message: '已预约', retryable: false }
    : { status: '失败', message: '稍后再试', retryable: true },
})
const scene = createScene(page, batch.blocks, { waiting: () => batch.waiting.value })
```

勾选 A，预约失败后只重试 A，B 始终禁选。forbid 读实时身份，blocked 返回行级原因，有权限且可用时均返回空串。每行 id 唯一且稳定，首次受理前不产生批次。decide 为纯本地结果函数，用 status 表示成功、失败或冲突，retryable 独立决定后续资格。额外列在 columns 和声明中同时指定。历史记录保留每次受理，结果按原批次和编号更新，问题筛选仅影响结果。把 useBatch 放在宿主 setup 中，不能放入区块渲染函数。

## 连续改稿组件

起步页采用 [RevisionSurface、SchemaFields 与 OrderedTabs](revision.md)。这些能力使用相同的 block 注册及 Workspace 声明。上文 createScene 示例为兼容入口，未包含历史与交接。连续改稿使用结构化目标更新最新候选，维护页面与表单的对应关系。

## 未预置的普通字段

需要列表、详情、编辑共享同一新字段时，参照[字段扩展](fields.md)中的 fieldBlock、createFields 与 SchemaFields。编辑器的固定单选使用 SingleSelect，筛选场景原有的空值提示不变。

## 工作区与字段

用 [WorkspaceShell、ViewDeck 和 useWorkspacePages](workspace.md) 组合导航、内容视图与跨页状态。日期使用日期输入，金额用十进制字符串校验，固定多选由 ChoiceGroup 渲染。字段声明见[快速查表](fields.md#快速查表)。需要其它能力时返回[速查目录](catalog.md)。


涉及放弃、重置时复用 ConfirmAction。传入 v-model:open、title、description 和 action，只有 confirm 事件可执行清理。确认层打开时锁住下层 RecordPanel 的关闭处理。默认聚焦取消，Esc 只退一层，有效入口恢复焦点。未改动时直接离开。具体示例见 assets/fields/App.vue 与[两端交互约定](workspace.md#两端的交互约定)。
