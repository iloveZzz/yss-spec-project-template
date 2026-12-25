
## 新增可选字段

常规改稿只改 src/@FORM@ 的 properties。用 x_ 开头的新键，保持 required、原字段及 src/field-history.json 不变。
每个新字段加 "x-ui":{"after":"name"}，自动绑定列表、详情、新增与编辑，无需修改 .oui 或 Vue。连续插入时第二项 after 引用第一项的键。以下片段按需加 x-ui。

- 短文本 {"type":"string","title":"编号"}，长文本另加 "x-widget":"textarea"。
- 日期或非负金额用 string，加 "x-widget":"date" 或 "x-widget":"money"。日期按 YYYY-MM-DD 保存，金额已含零值、两位小数展示和超精度拦截。
- 多选 {"type":"array","title":"分组","uniqueItems":true,"items":{"type":"string","oneOf":[{"const":"a","title":"甲组"},{"const":"b","title":"乙组"}]}}。单选采用 items 中的 string 和 oneOf，再补 title。

仅改显示名称用 x-ui.label。只展示部分区域时显式给 x-ui.views，取 list、detail、editor 的子集。没有 views 和 after 时沿用 .oui 原位置。勿复用停用标识。保存后核对列表、详情、重开、清空和取消。

## 编辑区联动

在扩展字段的 x-ui 中声明规则。依赖项必须是最终编辑区中排在本字段之前的可编辑单值字段。

- 条件显隐用 `"visibleWhen":{"field":"x_phase","equals":"active"}`。隐藏期间不提交该字段，保留历史值。
- 日期先后用 `"notBefore":"x_due"`。例如新增可选评审日期，提交时不得早于交付日期。
- 联动选项用 `"optionsFrom":{"field":"x_phase","source":"teamsByStage"}`。工作区已登记此示例来源，可加到 x_team。调研中只提供产品和设计。其他宿主在 createFields 第五个参数登记函数，接收前置值并返回允许的标识数组。结果和 oneOf 取交集。过期的未保存选择需改选或清空，已保存的停用值可保留。表单声明不能发起请求或执行脚本。
