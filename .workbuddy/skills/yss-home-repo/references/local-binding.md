# 个人本机工作区绑定（`.yss/home-local.json`）

在保证共享 `REPOSITORIES.md` 绝对不含个人绝对路径的前提下，为非 Workbench 的终端与 IDE 会话（Codex、Claude Code、Antigravity、Pi、WorkBuddy 等）提供可选的轻量本机绑定缓存，减少每次新会话重复扫描父目录和反复消歧。

## 1. 文件位置与防泄密硬约束

- **路径**：Home 安装根下的 `.yss/home-local.json`。
- **绝不纳入 Git 提交**：该文件属于个人本机运行时资料，与 `/.yss/lock`、`/.yss/transactions/` 并列排除。
- **写前必检 `.gitignore`**：每次创建或更新 `.yss/home-local.json` 前，先用 `git -C "<Home目录>" rev-parse --is-inside-work-tree` 核实是否已位于 Git 工作树内：
  - **已处于 Git 仓内**：执行 `git -C "<Home目录>" check-ignore -q .yss/home-local.json` 并核对 `git -C "<Home目录>" ls-files --error-unmatch .yss/home-local.json` 未被跟踪：
    - 若未被忽略且未跟踪、且本次已获修改 `.gitignore` 授权，先读取原文并增量补齐 `/.yss/home-local.json`（保留全部用户定制），再次 `check-ignore` 确认通过后再写绑定文件；
    - 若已被 Git 跟踪或无权改 `.gitignore`，**停止写入 `.yss/home-local.json`**，向用户报告泄密风险，本次任务直接在会话中使用已核实路径继续。
  - **尚未初始化 Git 仓**（例如新建空目录刚准备搭建 Home）：先在获授权范围内确保目录 `.gitignore` 包含 `/.yss/home-local.json`（保留已有规则）后再写入绑定文件，并提醒首次 `git init` 时复核忽略规则生效。

## 2. 最小 JSON 结构（`schemaVersion: 1`）

```json
{
  "schemaVersion": 1,
  "mapPath": "REPOSITORIES.md",
  "updatedAt": "2026-12-02T17:40:00+08:00",
  "source": "agent-verified",
  "entries": {
    "product/customer-api": {
      "localPath": "/abs/path/to/customer-api",
      "gitTopLevel": "/abs/path/to/customer-api",
      "remoteUrl": "https://git.example.com/org/customer-api.git",
      "remoteName": "origin",
      "subpath": ".",
      "lastVerifiedAt": "2026-12-02T17:40:00+08:00"
    }
  }
}
```

字段约束：
- `entries` 的键必须与 `REPOSITORIES.md` 中的「工程标识」完全一致。
- `localPath` 指向该工程实际物理根目录（Monorepo 子工程时为 `<gitTopLevel>/<subpath>`）。
- `remoteUrl` 必须去除凭据；本地无远程仓时置空字符串 `""` 并加 `"localOnly": true`。
- **不存储**分支名、未提交状态、任务进度、凭据或临时一次性 worktree（若本次任务使用了特定 worktree，仅在当前会话记录，不覆盖默认绑定，除非用户明确要求切换默认检出）。

## 3. 消费校验与防过期规则

`.yss/home-local.json` 是**加速候选缓存，不是绝对真相**：
1. 读取命中 `localPath` 后，执行实质操作（尤其是写入）前必须快速核验：
   - 目录仍存在且 `git -C "$localPath" rev-parse --show-toplevel` 与 `gitTopLevel` 一致；
   - 实际 remote URL（去凭据、兼容 SSH/HTTPS 等价身份）及相对 `subpath` 仍与 `REPOSITORIES.md` 一致。
2. 若目录已挪动、被删除或 remote 发生变化：立即将其标为过期漂移，不得盲目按旧路径读写，回退到有限查找或向用户确认后按授权刷新绑定。

## 4. 与 Workbench 本机绑定互认

- 若本机已通过 Workbench「项目 → 产品 Home」完成绑定且可读，初始化或刷新 `.yss/home-local.json` 时可优先对照复用其已核实路径，减少重复输入；
- 两者互为补充：不要求安装或启动 Workbench 才能使用 `.yss/home-local.json`，修改 `.yss/home-local.json` 也不会自动改写 Workbench SQLite 数据。若发现两处记录的路径不一致，按真实 `git rev-parse` 核实后向用户说明差异。
