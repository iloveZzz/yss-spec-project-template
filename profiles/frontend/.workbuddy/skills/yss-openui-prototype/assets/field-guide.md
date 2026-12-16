
## 新增可选字段

常规改稿只改 src/@FORM@ 的 properties。用 x_ 开头的新键，保持 required、原字段及 src/field-history.json 不变。
每个新字段加 "x-ui":{"after":"name"}，自动绑定列表、详情、新增与编辑，无需修改 .oui 或 Vue。连续插入时第二项 after 引用第一项的键。以下片段按需加 x-ui。

- 短文本 {"type":"string","title":"编号"}，长文本另加 "x-widget":"textarea"。
- 日期或非负金额用 string，加 "x-widget":"date" 或 "x-widget":"money"。日期按 YYYY-MM-DD 保存，金额已含零值、两位小数展示和超精度拦截。
- 多选 {"type":"array","title":"分组","uniqueItems":true,"items":{"type":"string","oneOf":[{"const":"a","title":"甲组"},{"const":"b","title":"乙组"}]}}。单选采用 items 中的 string 和 oneOf，再补 title。

仅改显示名称用 x-ui.label。只展示部分区域时显式给 x-ui.views，取 list、detail、editor 的子集。没有 views 和 after 时沿用 .oui 原位置。勿复用停用标识。保存后核对列表、详情、重开、清空和取消。
