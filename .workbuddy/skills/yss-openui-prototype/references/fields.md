# 用一份表单声明同步多个视图

适用于已接入 createFields 的本地原型。对新场景从项目根运行：

```sh
python3 .agents/skills/yss-openui-prototype/scripts/compose.py --fields prototypes/task-demo
cd prototypes/task-demo
pnpm install --frozen-lockfile
pnpm dev
```

打开任务表格，点查看、编辑，输入备注但暂不保存。点弹窗内的「修改组合」。已有业务草稿时在面板里修改「表单 JSON Schema」，避免开发服务器热更新重置现场。没有在途编辑时可以改工程源码。

## 快速查表

先读生成工程的 README.md。新版任务页只改 src/task.form.schema.json，项目工作区改 src/project.form.schema.json。把以下字段并入 properties。按 after 依次插在名称后面，新增、编辑、列表和详情共同生效。不改 required，不向 .oui 再写一遍。

```json
{
  "x_start": {"type":"string","title":"起始日","x-widget":"date","x-ui":{"after":"name"}},
  "x_price": {"type":"string","title":"客单价","x-widget":"money","x-ui":{"after":"x_start"}},
  "x_teams": {"type":"array","title":"团队","x-ui":{"after":"x_price"},"uniqueItems":true,"items":{"type":"string","oneOf":[{"const":"first","title":"一组"},{"const":"second","title":"二组"}]}}
}
```

- date 使用日期输入，按本地日历的 YYYY-MM-DD 字符串保存，不做时区换算。
- money 是可选非负金额，最多两位小数。保存时做十进制字符串处理，0 显示 0.00，空值保持为空。允许更正非法草稿，提交时阻止负数、科学计数法和超过两位的小数。
- 数组项的 oneOf 使用固定标识。复选框可多选、取消，列表与详情显示全部中文名称。原型内部在字符串记录中用 JSON 数组编码标识，所有选项取消后记空。停用项仅显示于保有旧值的记录，允许取消。失效草稿确认后只移除失效选择。
- 需要日期范围、精度或币种换算、最少勾选数等额外约束时，交由宿主明确实现。不要据此推导接口模型。

## 展示调整与例外

| 需要 | x-ui 设置 | 约束 |
|---|---|---|
| 多处同步 | `{"after":"name"}` | 默认三处。相同位置按字段键排序。指定严格顺序时让后一项引用前一项。位置缺失或循环会拒绝 |
| 只在详情与表单展示 | `{"views":["detail","editor"],"after":"name"}` | list、detail、editor 对应列表、详情、新增与编辑。显式 views 优先于 .oui，空数组全部隐藏。只指定 views 时保留原位置或追加末尾 |
| 展示改名 | `{"label":"预算金额（元）"}` | 在已有 x-ui 对象上合并属性，保留原有 after 和 views。原 title、类型、键、选项含义不变。不能与其他展示名重复 |
| 输入提示 | `{"placeholder":"填写预计金额"}` | 用于文本、长文本、金额和单选。纯展示改动不新增绑定 |

只有显式 after 或 views 才自动安排位置。展示名称不能代替业务含义变更，跨含义必须换新键。在「影响范围」中核对省略的视图、受影响记录数和失效选择。未明确声明范围的局部绑定给出提示，允许保留确有需要的例外。控件消失或新选择失效时逐条确认输入损失。确需保存停用含义时用[固化工程](project.md)。

## 兼容显式布局

旧版不支持 x-ui 时，或各视图需独立精确布局时，使用不带 after、views 的字段和显式布局。

在「表单 JSON Schema」对应的 src/task.form.schema.json 中保留原有定义，将以下三项并入 properties。标识在同一对象上稳定，扩展键用 x_ 加英文字母开头的名称，后续可有英文、数字和下划线。名称不能重复。不要修改 required、只读项或对象权限。

```json
{
  "x_code": { "type": "string", "title": "编号" },
  "x_summary": { "type": "string", "title": "补充", "x-widget": "textarea" },
  "x_plan": { "type": "string", "title": "计划", "oneOf": [
    { "const": "month", "title": "月度" },
    { "const": "quarter", "title": "季度" }
  ] }
}
```

「页面与布局」对应 src/page.oui。把字段放到希望出现的区域。新增和编辑共用 Editor。详情和列表的顺序可不同。下例一次加入三项。

```text
root = Workspace([list, view, edit])
list = Records(["name","x_plan","x_code","x_summary","note"])
view = Details(["name","x_plan","x_code","x_summary","note"])
edit = Editor(["name","x_plan","x_code","x_summary","note"])
```

1. 核对差异后应用，备注草稿仍在。输入 001、两行文字，选择季度，保存并重开。新增另一条记录不应沿用上一条的值。
2. 暂时从 Editor 移除 x_code。若有新输入，核对具体对象、字段、原文，取消后可以继续编辑。保存其他字段再恢复控件时读当前已存值。
3. 撤下季度选项时，从 oneOf 移除对应项，保留单选类型。已存值显示「季度（已停用）」，允许原样保存、清空或改选，新记录不可再选。若只是未保存的新选择，先放弃候选回去改选或清空，或在确认时只放弃提示的输入。恢复同一选项须沿用原标识和含义。
4. 应用设计不会保存业务。撤销设计不回滚已存值。导出仅包含生效设计，刷新从本机恢复设计与业务现场。交接同基线净变化用设计包。需要独立工程用固化副本。

## 场景作者接入

参照 [任务示例](../assets/fields/App.vue) 和 [字段工具](../assets/starter/src/kit/fields.ts)。默认起步页及旧工程不会自动开放字段。

- 将宿主受保护字段与必填约束作为可信 core，独立于候选 Schema。只在明确允许扩展的三个字段区用 fieldBlock。动作、选择、权限和资格用独立 block 或宿主处理。不要把扩展标识分配给系统字段。
- 每个独立业务对象类型创建一份 createFields，绑定列表、详情、编辑三个槽位。将 check、实时 access、losses 和 applied 接入 createRevision。把独立字段含义目录作为 createFields 第四个参数，传入 `...fields.bindings(() => 当前授权可读记录)` 接入布局、影响分析和历史记忆，接替成功对各草稿调用 reconcile。输入损失应传真实对象标识、最新草稿及保存值。授权收窄时同步清理宿主之外的展示与提示，防止预览泄漏。
- 表单传 SchemaFields 的 display，列表和详情用同一个 display。编辑草稿按当前 Editor 初始化。提交前调用 fields.validate 并定位错误，再核对对象权限及场景校验，只合并 patch 返回的可写键。允许各字段不同的权限时，宿主另行收窄可读可写项，不能把这个单角色样例当作权限实现。
- 新必填、身份规则、选项来源登记和新增业务动作由宿主实现。当前仅支持以上可选字段，不解释任意 JSON Schema 或执行外部请求。

## 编辑区联动

在扩展字段的 x-ui 中声明规则。依赖项必须是最终编辑区中排在本字段之前的可编辑单值字段。

- 条件显隐用 `"visibleWhen":{"field":"x_phase","equals":"active"}`。隐藏期间不提交该字段，保留历史值。
- 日期先后用 `"notBefore":"x_due"`。例如新增可选评审日期，提交时不得早于交付日期。
- 联动选项用 `"optionsFrom":{"field":"x_phase","source":"teamsByStage"}`。工作区已登记此示例来源，可加到 x_team。调研中只提供产品和设计。其他宿主在 createFields 第五个参数登记函数，接收前置值并返回允许的标识数组。结果和 oneOf 取交集。过期的未保存选择需改选或清空，已保存的停用值可保留。表单声明不能发起请求或执行脚本。
