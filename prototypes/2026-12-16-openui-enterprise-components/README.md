# OpenUI 企业业务原型评审

本地实现依据为[企业组件增强规格](../../docs/spec/2026-12-16-openui-enterprise-components/2026-12-16-openui-enterprise-components-spec.md)及其继承的[业务原型规格](../../docs/spec/2026-12-16-openui-business-prototypes/2026-12-16-openui-business-prototypes-spec.md)。2026-12-16 交接确认 V2-Q1～13 均选 A，整稿 SHA-256 为 `f29a155bb7b396a5f85a2d23477924a26f5b2653a2e13f2a75c394f4de7ac145`。仅执行本地实现。未改工作台、规格或用户确认状态。**产品视觉评审待确认。**

## 入口和启动

| 场景 | 本次预览 | 编辑位置 | 上一版 OpenUI 对照 |
|---|---|---|---|
| 联系人 | [常规数据](http://127.0.0.1:5481/) · [姓名换页](http://127.0.0.1:5481/?sort) | [组合](contacts/src/page.oui) · [场景](contacts/src/App.vue) | [联系人](http://127.0.0.1:5471/) |
| 资料审批 | [审批人或只读成员](http://127.0.0.1:5482/) | [组合](approval/src/page.oui) · [场景](approval/src/App.vue) | [原审批](http://127.0.0.1:5472/) |
| 医疗服务 | [联系人](http://127.0.0.1:5483/#contacts) · [患者](http://127.0.0.1:5483/#patients) · [就诊记录](http://127.0.0.1:5483/#care-records) · [暂停首次读取](http://127.0.0.1:5483/?hold#care-records) | [组合](medical/src/page.oui) · [场景](medical/src/App.vue) · [样例](medical/src/records.ts) | [原医疗 OpenUI](http://127.0.0.1:5473/#contacts) |
| 设备借用试装 | [设备借用](http://127.0.0.1:5484/) | [组合](equipment/page.oui) · [场景](equipment/App.vue) | 首次试装 |

链接指向本机回环地址，服务关闭后可重启。进入 contacts、approval 或 medical 任一工程，使用 Node 26.15.0、pnpm 10.32.1（工程内实测）。执行 `pnpm install --frozen-lockfile`、`pnpm typecheck`、`pnpm build`，再执行 `pnpm preview --port 5481 --strictPort`，端口按表替换。编辑时可运行 `pnpm dev`。旧工程在[原目录](../2026-12-16-openui-business-prototypes/README.md)。所有数据均为虚构，保存在当前页面内存，整页刷新恢复入口初态。页面内的“刷新记录”只重读当前范围。无外部服务、模型、生产写入或真实鉴权。

### 联系人

员工甲可编辑示例中的乙负责记录。输入“林”，在跟进人中搜“乙”并选员工乙，点击搜索。隐藏跟进人，翻至第 2 页。把查询输入改为“周”但先不查询。打开林三，编辑备注，点“修改组合 → 重排并改抽屉 → 应用改稿”。可继续输入，也可清空姓名试错。取消返回详情，再次编辑保存，关闭详情后核对原页。此时点搜索才会显示周四。

“移除备注”只在有未保存备注时提示损失。放弃或无效组合均不提交。确认生效后保留已保存备注。改名或新增后，若不满足当前条件，关闭详情后按提示重置。姓名换页入口另用三条独立样例，按姓名升序搜索“林甲”和员工乙，改第 2 页的林甲3 为林甲0。

### 资料审批

M-002 缺件。勾选 M-001 和 M-003 后点“批量通过”，无需确认。默认约 900 毫秒后返回。要稳定复现处理中，先勾选“暂停模拟返回”。此时可切只读、编辑组合或放弃。页面和编辑器中的“返回模拟结果”都只结束当前受理，允许只读体验者推进模拟时钟。编辑器内结果返回后需手动应用。

部分失败后勾“只看问题项”，再点“修改组合 → 结果区前移”。切回审批人，重试后仍保留问题筛选。取消筛选看最新两条成功，处理记录保留每次尝试。另可从初态只提交 M-003，失败后再选 M-001，分别试“批量通过”优先和“重试失败项”优先。结果中的动作列说明操作资格，实际入口在操作栏。

### 医疗服务

默认员工甲，按患者看单独采用主管医生体验身份。联系人甲 → 就诊记录 → 林嘉禾 → 住院手术记录。再从患者和住院明细表进入同一记录。看板横向滚动查看各阶段。顶栏滑杆可将视图栏前移。按患者看时从顶栏切换体验身份，或在详情内直接切身份。后者关闭原详情，重新读取授权内容。只提供查看和模拟切换。

暂停首次读取入口可直接点“返回失败”。点重试后选“返回成功”。勾选暂停时，刷新、查询和切体验身份产生的新请求需手动返回。旧请求按钮可在新请求结束后点，便于验证乱序。取消暂停只影响后续请求，已暂停的请求仍可独立返回。

### 设备试装重放

只保留两个业务文件。从模板仓根目录执行以下命令，在未占用的位置生成独立工程。借用不使用审批人的身份配置。

```sh
trial="$(mktemp -d)/equipment"
python3 .agents/skills/yss-openui-prototype/scripts/compose.py "$trial"
cp prototypes/2026-12-16-openui-enterprise-components/equipment/{App.vue,page.oui} "$trial/src/"
diff -qr .agents/skills/yss-openui-prototype/assets/starter/src/kit "$trial/src/kit"
cd "$trial"
pnpm install --frozen-lockfile
pnpm typecheck && pnpm build
pnpm preview --port 5484 --strictPort
```

选择全部可借用设备，确认借用，勾选只看问题项。E-03 禁止重试，E-04 重试后仅余 E-03。按“台”核对明细和历史。

## 验收材料

- [逐条实测、差异、成本与未验项](verification.md)
- [业务组件选用和组装例](../../.agents/skills/yss-openui-prototype/references/components.md) · [来源、版本、许可和适配](contacts/COMPONENT-SOURCES.md)
- [整页截图](screens/)以 `-n` 表示 390 × 844 触控模拟，其他为 1440 × 960。旧医疗截图来自指定 pd-spec 工作树的隔离构建，和上表上一版 OpenUI 入口分开记录。

修改组合只作用于当前预览会话。需要固化布局时复制完整声明到对应 src/page.oui 后重新构建。不要在核对同会话草稿时重载页面。
