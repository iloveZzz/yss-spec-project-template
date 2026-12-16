# OpenUI 声明式字段扩展 · 本地评审

2026-12-16 按[批准规格](../../docs/spec/2026-12-16-openui-declarative-fields/2026-12-16-openui-declarative-fields-spec.md)执行，SHA-256 为 `3a04c194b022618fa3235e893c900d580312a8953988b57ad7e5f38767dce8bc`。采用本会话「批准授权，执行spec」及 AC-63 两项体验答复。未改写原规格、工作台记录、旧样例或用户安装。

两次临时改稿都只改变一份表单和一份页面声明。原记录、选择和输入留在原页面。当前版在本次采用的 Vue 热更新路径上丢失现场。两次任务只能证明本次修改范围缩小和现场保留，不能推算模型成本节省。[对照记录与 AC 复核](evidence/results.md)

## 直接体验

| 场景 | 当前版初稿 | 增强版初稿 | 应用两份声明后 |
|---|---|---|---|
| 联系人 | [初稿](http://127.0.0.1:5621/) | [初稿](http://127.0.0.1:5622/) | [接待方式](http://127.0.0.1:5625/) |
| 设备借用 | [初稿](http://127.0.0.1:5621/?equipment) | [初稿](http://127.0.0.1:5622/?equipment) | [出库批号、随附清单](http://127.0.0.1:5625/?equipment) |

- **联系人**　以员工甲搜索周晴，点姓名、编辑，备注输入「电话回访」。在增强版初稿弹窗内点修改组合、导入设计，选[联系人设计包](evidence/contacts/design.json)，检查差异后应用。原筛选和备注仍在。接待方式选远程会议，清空姓名试保存，再纠正并保存。核对详情和列表。要试停用，重新编辑，在组合面板的表单中移除 oneOf 里远程会议那一项，应用后核对停用标记。对未保存的新选择做同一操作会先提示损失。
- **设备借用**　选中 E-01 和 E-04，在底部借用信息点便携投影仪，编辑备注为「下午取件」。导入[设备设计包](evidence/equipment/design.json)，应用后填 001 和两行清单。保存只改变信息。再勾选 E-03、暂停模拟返回，确认借用，进入修改组合查看等待提示。手动返回后仅重试 E-04，检查处理记录。
- 设计包只用于相符的增强初稿。每个标签页独立，切页面或点右上重置会回到该入口的初始设计并清空模拟数据。试收回查看权限后用重置恢复。无真实借用、客户写入、模型调用或在线协作。

## 重新启动

使用 Node 26.15.0、pnpm 10.32.1。分别在 current 与 enhanced 内执行 `pnpm install --frozen-lockfile`、`pnpm typecheck`、`pnpm build`，再执行 `pnpm dev --port 5621 --strictPort` 或 `pnpm dev --port 5622 --strictPort`。已有可用入口时直接访问。两组初稿分别包含两个页面。

要重建改稿后的独立预览，从本说明所在目录运行下列命令，仅修改临时副本。仅复验一项时只复制对应场景的两份声明。

```sh
out=$(mktemp -d)
rsync -a --exclude node_modules --exclude dist enhanced/ "$out/"
cp evidence/contacts/contacts.oui evidence/contacts/contacts.form.schema.json "$out/src/"
cp evidence/equipment/equipment.oui evidence/equipment/equipment.form.schema.json "$out/src/"
(cd "$out" && pnpm install --frozen-lockfile && pnpm typecheck && pnpm build && pnpm preview --port 5625 --strictPort)
```

复核当前版改动时另建 current 副本，在副本根目录用 `git apply` 应用单个场景的 current.diff，保留原稿。独立使用技能时见[字段示例](../../.agents/skills/yss-openui-prototype/references/fields.md)。原工程不自动升级。
