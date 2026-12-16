# 用两份声明增加未预置字段

适用于已接入 createFields 的本地原型。对新场景从项目根运行：

```sh
python3 .agents/skills/yss-openui-prototype/scripts/compose.py --fields prototypes/task-demo
cd prototypes/task-demo
pnpm install --frozen-lockfile
pnpm dev
```

打开任务表格，点查看、编辑，输入备注但暂不保存。点弹窗内的「修改组合」。已有业务草稿时在面板里提交两份候选，避免开发服务器热更新重置现场。无在途编辑时可直接编辑工程里的两份文件。

## 快速查表

新字段只需改 src/task.form.schema.json 的 properties 和 src/page.oui 的 Records、Details、Editor 三个数组。保持三个位置的顺序一致。以下是支持的定义片段。没有默认值，不要改变 required，不用新增 Vue 分支。

```json
{
  "x_start": {"type":"string","title":"起始日","x-widget":"date"},
  "x_price": {"type":"string","title":"客单价","x-widget":"money"},
  "x_teams": {"type":"array","title":"团队","uniqueItems":true,"items":{"type":"string","oneOf":[{"const":"first","title":"一组"},{"const":"second","title":"二组"}]}}
}
```

- date 使用日期输入，按本地日历的 YYYY-MM-DD 字符串保存，不做时区换算。
- money 是可选非负金额，最多两位小数。保存时做十进制字符串处理，0 显示 0.00，空值保持为空。允许更正非法草稿，提交时阻止负数、科学计数法和超过两位的小数。
- 数组项的 oneOf 使用固定标识。复选框可多选、取消，列表与详情显示全部中文名称。原型内部在字符串记录中用 JSON 数组编码标识，所有选项取消后记空。停用项仅显示于保有旧值的记录，允许取消。失效草稿确认后只移除失效选择。
- 需要日期范围、精度或币种换算、最少勾选数等额外约束时，交由宿主明确实现。不要据此推导接口模型。

## 设计者修改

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
4. 应用设计不会保存业务。撤销设计不回滚已存值。导出仅包含生效设计，刷新会清除本地会话。要留存改稿，保存设计包，或按授权把生效的两份声明写入对应工程。

## 场景作者接入

参照 [任务示例](../assets/fields/App.vue) 和 [字段工具](../assets/starter/src/kit/fields.ts)。默认起步页及旧工程不会自动开放字段。

- 将宿主受保护字段与必填约束作为可信 core，独立于候选 Schema。只在明确允许扩展的三个字段区用 fieldBlock。动作、选择、权限和资格用独立 block 或宿主处理。不要把扩展标识分配给系统字段。
- 每个独立业务对象类型创建一份 createFields，绑定列表、详情、编辑三个槽位。将 check、实时 access、losses 和 applied 接入 createRevision。首次有效设计调用 remember，接替成功才调用 reconcile。输入损失应传真实对象标识、最新草稿及保存值。授权收窄时同步清理宿主之外的展示与提示，防止预览泄漏。
- 表单传 SchemaFields 的 display，列表和详情用同一个 display。编辑草稿按当前 Editor 初始化。提交前调用 fields.validate 并定位错误，再核对对象权限及场景校验，只合并 patch 返回的可写键。允许各字段不同的权限时，宿主另行收窄可读可写项，不能把这个单角色样例当作权限实现。
- 新必填、身份规则、跨字段联动、动态选项或新增业务动作均回到宿主实现。当前仅支持以上可选字段，不解释任意 JSON Schema 或执行外部请求。
