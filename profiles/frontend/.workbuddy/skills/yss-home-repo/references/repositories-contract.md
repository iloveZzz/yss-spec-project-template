# 仓库地图与双向导航契约

定义产品或工程 Home 的共享地图 `REPOSITORIES.md` 标准契约（对齐 Workbench 产品 Home 导入检查），以及关联子仓回指 Home 的标准化轻量指针。地图是项目自有资料，由项目维护，不进入 CLI 安装收据和模板覆盖范围。

## 1. 标准 `REPOSITORIES.md` 结构

配置 Home 时先检查已有地图或等价 README 索引。已有独立地图沿用原文件增量演进，不创建并行索引。若既有项目把地图直接写在受管 `README.md` 中，须提示用户：当前 CLI 可能将 `README.md` 按 `managed-customizable` 参与同步，升级时存在双边冲突风险，建议迁移到独立根 `REPOSITORIES.md` 并在 `AGENTS.md` / `README.md` 中引用。

新建时在 Home 根目录创建 `REPOSITORIES.md`，以实际产品或工作空间名作标题，采用以下标准结构（下表为虚构示例，实际填写已核实信息）：

```markdown
# <实际产品或工作空间名> 仓库地图

## 仓库与资料

| 工程标识 | 职责 | 托管与权限 | Git 身份与子路径 | 资料入口 | Tracker 入口 | 关联 | 查找提示（可选） |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `product/home` | 产品 Home（业务规格、原型与跨仓共享区） | `managed-yss (spec)` | `https://git.example.com/org/product-home.git`，子路径：`.` | `AGENTS.md`、`CONTEXT.md`、`docs/spec/`、`docs/adr/` | `.template-spec/agents/issue-tracker.md` | 业务上游与默认跨仓入口 | `product-home` |
| `product/customer-api` | 客户后端服务 | `managed-yss (backend)` | `https://git.example.com/org/product.git`，子路径：`services/customer-api` | `services/customer-api/AGENTS.md`、OpenAPI 契约、`.agents/skills/` | 沿用 Home 集中 Tracker | 供 Web 与移动端调用 | `product/services/customer-api` |
| `product/web` | Web 管理端 | `managed-yss (frontend)` | `https://git.example.com/org/product.git`，子路径：`apps/web` | `apps/web/AGENTS.md`、接口消费代码、`.agents/skills/` | 沿用 Home 集中 Tracker | 消费 `product/customer-api` | `product/apps/web` |
| `product/miniapp` | 微信小程序端 | `external-unmanaged` | `https://git.example.com/org/product-miniapp.git`，子路径：`.` | `README.md`、页面与接口层 | `.template-spec/agents/issue-tracker.md`（独立） | 消费 `product/customer-api` | `product-miniapp` |
| `legacy/auth-sdk` | 存量认证参考库 | `read-only-ref` | `https://git.example.com/org/auth-sdk.git`，子路径：`.` | `README.md` | 无 | 仅只读参考，禁止写入 | `auth-sdk` |

## 协作与共享区约定

- **Home 形态**：Spec 兼任产品 Home（或：纯多仓工程 Home）。
- **Tracker 拓扑**：集中式（统一维护于 `product/home` 的 `.template-spec/agents/issue-tracker.md`） / 分布式（业务父票在 `product/home`，各工程票在各自仓配置）。
- **权威词汇表**：`product/home` 根 `CONTEXT.md`（若为 Monorepo，填 Git 根唯一 `CONTEXT.md` 路径，禁止子目录嵌套）。
- **跨仓共享资产**：跨仓系统级 ADR 位于 `docs/adr/`（按需）；跨仓知识库位于 `wiki/`（按需）；单仓技术方案、DDL、生产 API 与验证留在各自工程仓。
- **本机路径绑定**：个人检出路径写入 gitignored 的 `.yss/home-local.json` 或本机 Workbench 绑定，不写入本共享地图。
```

## 2. 字段契约与 Workbench 对齐规则

- **工程标识**：产品内稳定唯一；同仓多工程以“仓库身份 + 仓内子路径”区分，不因成员本机目录名不同而变化。
- **托管与权限（标准枚举）**：
  - `managed-yss (<profile>)`：由 YSS CLI 管理的工程（`spec` / `backend` / `frontend`），支持收据体检与受管同步；
  - `external-unmanaged`：非 YSS 托管但属产品可写范围的异构工程，遵守该仓自有工具链与规则；
  - `read-only-ref`：只读参考仓，**跨仓任务禁止自动纳入写入范围**。
- **Git 身份与子路径（Workbench 硬对齐）**：
  - 填写不含凭据的已核实远程地址，并用 `子路径：` 加反引号包裹仓内相对路径（如 ``子路径：`services/customer-api` ``，Git 根用 ``子路径：`.` ``）；
  - 当前 Workbench 绑定会使用检出目录的 `origin` 核对地图远程地址，用真实 Git 根核对仓内子路径。若某仓只使用其他 remote 名称，保留项目已有 remote 名称并在备注说明与 Workbench `origin` 校验的差异；
  - 无远程或暂时未知时明确注明“无远程（本地仓）”或“远程待核实”，保留子路径，不编造地址（Workbench 导入时会提示人工核对无远程行）。
- **资料入口**：标明仓内真实相对路径（如 `AGENTS.md`、OpenAPI、上游规格、实际技能目录），不把另一仓的技术事实或全量技能索引复制进地图。
- **Tracker 入口**：仅链接配置路径或声明沿用集中式/分布式模式，不复制平台字段、凭据或动态任务状态。
- **关联与查找提示**：只记录有依据的调用/上下游/共享关系；查找提示只放常用目录名或相对布局，**绝不写入个人绝对路径、当前分支、worktree、未提交状态或进度**。

## 3. 增删改与退役子仓维护

- **新增子仓**：先核实真实 Git 根、去凭据 remote、子路径、托管级别与 Tracker 归属，追加规范行；获授权时同步补齐该子仓反向指针与本机 `.yss/home-local.json`。
- **拆仓 / 合仓 / 迁子路径**：更新对应行的 Git 身份与子路径，同步检查并提示更新受影响的下游「关联」列、子仓反向指针、本机绑定及 Workbench 重新导入。
- **退役或归档子仓**：按用户意图移出主表或移入单独「已退役/归档仓库」小节并标注退役日期与替代仓，清理本机绑定中的失效条目，不静默删除本地目录。

## 4. 标准化子仓反向 Home 指针

仅在本次写入授权覆盖目标子仓时写入，保留子仓既有正文与定制。优先放入子仓 `AGENTS.md` 末尾（若目标仓 `AGENTS.md` 由受管模板维护且需避免升级冲突，改为写入子仓 `README.md` 并在 `AGENTS.md` 引用）：

```markdown
## 上游 Home

- 所属 Home：`<Home 工程标识>`（`<无凭据远程地址或本地仓说明>`，子路径：`<子路径>`）
- 仓库地图：`REPOSITORIES.md`（需跨仓上下文、产品词汇或关联仓导航时按需回溯；引用关系不扩大本仓或外仓授权）
```

## 5. 与 Workbench 导入衔接

修改 `REPOSITORIES.md` 后，若团队成员使用现役 Workbench，提醒其在「项目 → 产品 Home」点击「重新导入地图」核对并保存本机绑定。地图变更本身不自动修改 Workbench SQLite 状态。
