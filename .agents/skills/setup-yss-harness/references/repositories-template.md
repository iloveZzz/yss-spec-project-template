# 产品仓库地图模板

配置 Home 时先检查已有 README、地图和交接说明。已有等价地图就沿用，可按工作台的字段映射或人工核对行导入。需要新文件时，在 Home 根目录创建 `REPOSITORIES.md`，以实际产品名作标题，按下表填写已核实的信息。地图是项目自有资料，由项目维护。

## 仓库与资料

下表为虚构示例。实际地图中只填写已核实的远程地址，同仓工程各行填写相同地址及各自的子路径。

| 工程标识 | 职责 | Git 身份与子路径 | 资料入口 | 关联 | 查找提示（可选） |
| --- | --- | --- | --- | --- | --- |
| product/spec | 产品 Home、规则与原型 | `https://git.example.com/example-org/product.git`，子路径：`spec` | `spec/AGENTS.md`、主 Spec、`spec/.agents/skills/` | 为各实现工程提供业务依据 | `product/spec` |
| product/customer-api | 客户后端 | `https://git.example.com/example-org/product.git`，子路径：`services/customer-api` | `services/customer-api/AGENTS.md`、实际 API | 供 Web 查询客户 | `product/services/customer-api` |
| product/web | Web 应用 | `https://git.example.com/example-org/product.git`，子路径：`apps/web` | `apps/web/AGENTS.md`、接口消费代码 | 消费客户 API、共享 UI | `product/apps/web` |
| shared-ui | 共享 UI | `https://git.example.com/example-org/shared-ui.git`，子路径：`.` | `AGENTS.md`、组件入口与使用说明 | 供 Web 复用 | `shared-ui` |

- 标识在本产品内稳定且不重复，以“仓库身份 + 仓内子路径”区分同仓工程。职责说明产品边界、实现端或只读参考用途，不从角色名推断所有端都需要修改。
- 在 Git 身份列填写不含凭据的已核实远程地址，使用 `子路径：` 标注以反引号包裹的仓内相对路径，如 `spec`。指向 Git 根时使用 `.`。没有远程或暂时未知时在该列明确注明，并保留子路径。工作台会提示人工核对缺少可识别远程地址的行。
- 资料入口写明所属仓及仓内实际相对路径，按需引用工程入口、技术说明、API、上游规格、实际技能目录及技能来源说明；已配置 tracker 时可链接该工程 `.template-spec/agents/issue-tracker.md`，不复制其平台/项目字段或任务状态。不复制另一仓的技术事实，不维护重复的全量技能索引。
- 关联只记录有依据的上游、调用或共享关系。未知关系明确说明，缺少关系不阻止目标已清楚的任务。
- 查找提示可以是常用目录名或相对布局，仅用于查找候选。个人绝对路径、当前分支、worktree、未提交状态、任务版本及进度不放进共享地图。

## 使用约定

Agent 按当前任务核实实际 Git 根、remote、工作树和允许范围，再读取目标仓规则与必要资料。多个位置都符合身份但无法按本次任务消歧时，只暂停相关写入并询问位置；缺失 checkout 时说明缺口，不自动克隆全部关联仓。

当前工作台绑定会用检出目录的 `origin` 核对地图中的远程地址，用实际 Git 根核对仓内子路径。保留项目已有的远程名称。若只有其他名称的 remote，说明它与当前工作台绑定检查的差异，继续使用已核实的工程路径开展可独立完成的工作。

地图中的用途和链接不扩大用户授权，不自动触发安装、研发、提交或发布。关系发生实质变化时，沿本文件或既有地图更新，不创建并行索引。

按本次检出的工程核实技能来源和运行路径，各工程按需安装 YSS。完整协调方法见本包 [Git 接入与 Skills 共享](project-portability.md)。
