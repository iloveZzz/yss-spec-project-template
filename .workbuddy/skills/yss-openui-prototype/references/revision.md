# 连续改稿

从生成工程的 src/App.vue 开始。用 createRevision(page, blocks, options) 生成场景，把它传给 RevisionSurface 的 scene，弹层内也提供 scene.edit()。新旧入口共用 block 和 OpenUI Renderer。每个业务槽位声明一次。根引用、组件名、字符串数组和真实解析结果必须相符，动作绑定和身份判断留在 Vue 宿主。

| 位置 | 可调整项与回放 | 必须保留 |
|---|---|---|
| page.oui、document.ts | 起步页新增任务后选“列表前移”，核对 Workspace 顺序并应用，再撤销。changes 的函数收到最新候选的 order、nodes、ids 和独立表单对象。move(order,'Records') 移到首位，move(nodes.BusinessList,'phone','name') 调整列 | 用组件名和字段键定位。缺目标保留原文，修正后再改。禁用、按权隐藏、未打开的面板不等于缺组件 |
| FilterBar、ActionBar、BusinessList | 用 order 移动区块，按节点参数生成列和动作。审批用 useBatch，分别按当前普通项、失败项资格提交。selectionHint 可覆盖有普通项时的提示 | 必需动作如 search、reset、create、detail 或 submit、retry、select 由场景注册。固定位置与只读项在 check 中校验，禁止设计改写审批对象 |
| SchemaFields、RecordPanel | 独立 *.form.schema.json 以 ?raw 导入并传 options.form。properties 的 type 为 string，title 为标签，长文本用 x-widget 等于 textarea。required 列出必填键。groups 按阅读顺序传二维键数组，double 控制宽屏双列，长文本跨列。values、errors 按键传入，prefix 用于定位，change 回传键与值 | 只传可编辑字段，类型、跟进人等只读值由 RecordFields 显示。宿主用 check 校验 Schema 子集、字段语义、控件支持、角色及绑定，未知类型须抛出带位置的错误。保存由宿主校验并只更新可见可写字段。详情与列表读同一对象 |
| OrderedTabs | labels 接收过滤后的授权标签，v-model 绑定宿主当前标签，默认插槽放匹配的 TabsContent。把 materials 移到第一位，原有 team 仍选中 | 先按稳定键过滤，再映射唯一标签。失权时同步移除内容并切回允许的详情。固定阶段顺序在 check 校验，禁止调序改变诊疗流程 |

## 同一步中的修改

例如初稿有 ContactForm(["dialog","name","note","save","cancel"]) 和 BusinessList(["name","note","detail"])，并已注册可选 phone、drawer、double 与对应展示。先在页面与 Schema 注册允许的字段定义，给 changes 配置如下操作。新增电话后输入 00123，切到详情复查文本，再撤销设计、重做，确认保存值不随设计回退。

```ts
const changes: Record<string, Change> = {
  改为抽屉({ nodes }) {
    nodes.ContactForm = nodes.ContactForm.map(k => k === 'dialog' ? 'drawer' : k)
  },
  添加联系电话({ nodes }, form) {
    form.properties.phone = { type: 'string', title: '联系电话' }
    for (const keys of [nodes.BusinessList, nodes.ContactForm]) {
      if (!keys.includes('phone')) keys.splice(keys.indexOf('name') + 1, 0, 'phone')
    }
  },
  移除备注({ nodes }) {
    nodes.ContactForm = nodes.ContactForm.filter(k => k !== 'note')
  },
}
```

options.name 和 version 标识场景和能力版本。check(nodes, form) 须无副作用，拒绝不匹配的含义或布局。losses(prev, next) 返回本次会丢失的每一项 { object, field, value }，对象包含稳定标识，值取最新原文。applied(prev, next) 仅在接替成功后重置已确认移除的字段，用当前保存值或空值。筛选输入、已应用条件、选择、结果、历史、权限和焦点目标留在宿主。focus 在离开编辑器时恢复业务焦点。waiting 返回在途原因，pending 插槽可放模拟返回。结果到达后手动继续。不要在这些回调中执行新增、保存、审批或重试。

## 交接与恢复

编辑器中可以手改完整声明和独立表单、预览差异。撤销、重做先预览，再点“应用撤销”或“应用重做”。有候选先选保留或放弃。出现输入损失时先核对对象和字段再确认。可勾选“模拟下次接替失败”验证渲染异常后的恢复。首次声明无效时使用“修正组合”。

在 localhost 或 HTTPS 下导出。每份文件只含来源、版本、起点摘要及发生变化的页面或表单完整定义。起点使用规范化页面、表单、工程 Vue、TS、CSS 与 package.json 的摘要。保留配套 vite.config.ts 的 design-source-hash 转换。接收方先在起点一致的工程导入，再核对本地输入影响。整次导入为一步。不同设计先切回对应副本，不能改包内摘要强行覆盖。刷新保留同一浏览器同一身份的现场，导出不写回工程、不交接业务数据或待应用候选。

## 未预置字段与选择失效

上面的电话示例使用已登记字段。需要在初稿完成后仅改声明时，使用[开放字段示例](fields.md)。losses 与 applied 的第三、四个参数分别是接替前后表单原文。按最新业务值复核，失败不清理输入。

## 交付副本

「固化工程」导出当前生效的完整设计声明和字段含义目录，配合对应源码中的 project.mjs 生成[独立工程](project.md)。普通「导出设计」仍适用于同一起点之间的差异交接。多页改稿遍历所有仍保留的草稿，按对象标识逐一报告和恢复。

## 继续上次编辑

在「修改组合」里切换可视化编辑与源码。页面标题和区块顺序写入 page.oui，扩展字段显示名写入独立表单。拖动、按 Alt 加上下方向键或点击箭头调序。应用前核对差异和输入损失，撤销设计保留业务记录。

示例只用合成数据。设计历史、未应用候选、已保存记录和草稿保存在同一浏览器的 IndexedDB。切换站点、端口、工程、基线或身份会隔离记录。多页冲突时先核对要保留的版本。存储不可用时只在页面内继续编辑。需要从头开始时点「清除本机记录并重置」。导出与固化需要 localhost 或 HTTPS，交接文件不带业务现场。

升级前保留原工程和锁文件。旧设计先在原副本里导入核对，再用新模板单独装配，对照移入页面和字段声明。若起点不符，返回原副本，保留原摘要。

useRecovery 的第二个参数返回宿主可信的稳定身份。示例为单角色 local。接入多角色时使用身份和权限版本作为 Vue 宿主的 key，变更后重新挂载，按最新授权过滤记录和字段。收回访问后旧页停止读写。工程默认按构建目录摘要分区，可在构建时指定稳定且唯一的 OPENUI_PROJECT_ID。数据仅适用于本地模拟，没有跨设备或服务端同步。
