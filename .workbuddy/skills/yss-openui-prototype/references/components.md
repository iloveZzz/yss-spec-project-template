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
