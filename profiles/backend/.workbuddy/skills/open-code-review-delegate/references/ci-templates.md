# L4 CI/CD 无人值守 MR/PR 审查参考模板

本模板供项目负责人按自身仓库授权主动 `include` 引入并配置专用凭据；YSS 工程安装或同步**绝不自动写入或改写项目 CI 文件**。

## 安全与成本基线（GitLab / GitHub 通用）

1. **锁定 `ocr` 版本并关闭后台更新检查**：固定 `OCR_VERSION` 并设 `OCR_NO_UPDATE=1`，避免临时 runner 拉取非预期版本或后台轮询外网。
2. **保证 Git 版本与历史深度**：设 `GIT_DEPTH: "0"`（或 `fetch-depth: 0`）并显式校验 runner 内 `git >= 2.41`，确保准确计算 `merge-base`。
3. **按已审 `headSha` 精确去重**：在每次回贴的摘要备注末尾写入稳定标记（`<!-- yss-ocr-sha:<HEAD_SHA> -->`）。查询历史评注时按最新倒序（`sort=desc`）拉取，同一 `HEAD_SHA` 重复触发（重跑、改标题/标签、无代码变动）跳过审查；推送含新代码变更的新提交 `SHA-2` 时正常执行新一轮复审。同时开启同 MR/PR 并发取消旧流水线（GitLab `interruptible: true` / GitHub `concurrency.cancel-in-progress: true`）。
4. **成本封顶与非阻断**：强制设置 `--max-tokens-budget` 与 `--concurrency 4`；初期建议设为非阻断（GitLab `allow_failure: true` / GitHub `continue-on-error: true`）。
5. **凭据缺失快速失败且零回显**：缺少 `OCR_LLM_URL`、`OCR_LLM_AUTH_TOKEN`、`OCR_LLM_MODEL` 或平台回贴 Token 时立即以明确错误退出，严禁在脚本或日志中打印任何密钥值。

---

## 一、GitLab CI 参考模板（推荐按需 `include: local`）

在项目内新建 `ci/yss-ocr-review.gitlab-ci.yml`，并在根 `.gitlab-ci.yml` 中按需引入：

```yaml
include:
  - local: 'ci/yss-ocr-review.gitlab-ci.yml'
```

`ci/yss-ocr-review.gitlab-ci.yml` 参考内容（采用 Debian Trixie 基础镜像以原生提供 `git >= 2.41`，并在脚本中显式校验版本下限）：

```yaml
yss_ocr_review:
  stage: test
  image: node:22-trixie-slim
  interruptible: true
  allow_failure: true
  rules:
    - if: '$CI_PIPELINE_SOURCE == "merge_request_event"'
      when: on_success
  variables:
    OCR_VERSION: "1.14.11"
    OCR_NO_UPDATE: "1"
    OCR_MAX_TOKENS_BUDGET: "150000"
    GIT_DEPTH: "0"
  before_script:
    - |
      for v in OCR_LLM_URL OCR_LLM_AUTH_TOKEN OCR_LLM_MODEL; do
        if [ -z "$(eval echo \$$v)" ]; then
          echo "ERROR: 缺少必需 CI 变量 $v（已中止，未打印任何密钥）" >&2
          exit 1
        fi
      done
    - apt-get update && apt-get install -y --no-install-recommends git python3 ca-certificates >/dev/null
    - |
      python3 -c '
      import re, subprocess, sys
      out = subprocess.check_output(["git", "--version"], text=True).strip()
      m = re.search(r"(\d+)\.(\d+)", out)
      if not m or (int(m.group(1)), int(m.group(2))) < (2, 41):
          sys.exit(f"ERROR: OCR 要求 git >= 2.41，当前 runner 为: {out}")
      print("Verified:", out)
      '
    - npm install -g "@alibaba-group/open-code-review@${OCR_VERSION}"
    - ocr config set language 中文
    - ocr config set llm.url "${OCR_LLM_URL}"
    - ocr config set llm.auth_token "${OCR_LLM_AUTH_TOKEN}"
    - ocr config set llm.model "${OCR_LLM_MODEL}"
    # 注意：GitLab 拒绝短于 8 字符的 Masked 变量；若使用 Anthropic 协议请直接在此行设置
    # - ocr config set llm.use_anthropic true
  script:
    - |
      python3 - <<'PY'
      import json, os, subprocess, sys, urllib.request

      server = os.environ.get("CI_SERVER_URL", "https://gitlab.com").rstrip("/")
      project_id = os.environ["CI_PROJECT_ID"]
      mr_iid = os.environ["CI_MERGE_REQUEST_IID"]
      head_sha = os.environ["CI_COMMIT_SHA"]
      target_branch = os.environ["CI_MERGE_REQUEST_TARGET_BRANCH_NAME"]
      mr_title = os.environ.get("CI_MERGE_REQUEST_TITLE", "")
      budget = os.environ.get("OCR_MAX_TOKENS_BUDGET", "150000")
      api_token = os.environ.get("GITLAB_API_TOKEN") or os.environ.get("CI_JOB_TOKEN")
      if not api_token:
          print("ERROR: 缺少 GITLAB_API_TOKEN 或 CI_JOB_TOKEN（未回显密钥）", file=sys.stderr)
          sys.exit(1)

      header_key = "PRIVATE-TOKEN" if os.environ.get("GITLAB_API_TOKEN") else "JOB-TOKEN"
      headers = {header_key: api_token, "Content-Type": "application/json"}

      def gl_req(method, path, payload=None):
          data = json.dumps(payload).encode("utf-8") if payload is not None else None
          req = urllib.request.Request(f"{server}/api/v4{path}", data=data, headers=headers, method=method)
          with urllib.request.urlopen(req, timeout=30) as resp:
              return json.loads(resp.read().decode("utf-8"))

      # 1. 按最新倒序查询 MR notes，以已审 headSha 精确去重（同 headSha 跳过，新 headSha 复审）
      marker = f"<!-- yss-ocr-sha:{head_sha} -->"
      notes = gl_req("GET", f"/projects/{project_id}/merge_requests/{mr_iid}/notes?per_page=100&sort=desc")
      if any(marker in str(n.get("body", "")) for n in notes):
          print(f"已存在针对提交 {head_sha[:8]} 的 OCR 审查记录，跳过重复运行。")
          sys.exit(0)

      # 2. 运行 OCR 区间审查（自动加载仓内 .opencodereview/rule.json）
      subprocess.run(["git", "fetch", "origin", target_branch, "--depth=0"], check=False)
      cmd = [
          "ocr", "review",
          "--from", f"origin/{target_branch}",
          "--to", head_sha,
          "--background", f"MR: {mr_title}",
          "--analysis",
          "--concurrency", "4",
          "--max-tokens-budget", budget,
          "--format", "json",
          "--audience", "agent",
          "--output", "ocr-result.json",
      ]
      proc = subprocess.run(cmd)
      if proc.returncode != 0 or not os.path.exists("ocr-result.json"):
          print(f"ERROR: ocr review 退出码 {proc.returncode}", file=sys.stderr)
          sys.exit(proc.returncode or 1)

      with open("ocr-result.json", "r", encoding="utf-8") as f:
          result = json.load(f)

      versions = gl_req("GET", f"/projects/{project_id}/merge_requests/{mr_iid}/versions")
      latest_ver = versions[0] if versions else {}
      base_sha = latest_ver.get("base_commit_sha")
      start_sha = latest_ver.get("start_commit_sha")
      ver_head = latest_ver.get("head_commit_sha") or head_sha

      comments = result.get("comments") or []
      fallback_items = []
      posted_inline = 0

      for item in comments:
          file_path = item.get("file") or item.get("path") or ""
          line = item.get("end_line") or item.get("start_line") or item.get("line") or 0
          sev = item.get("severity") or "info"
          body = f"**[{sev}]** {item.get('comment') or item.get('content') or ''}".strip()
          if file_path and isinstance(line, int) and line > 0 and base_sha and start_sha:
              try:
                  gl_req("POST", f"/projects/{project_id}/merge_requests/{mr_iid}/discussions", {
                      "body": body,
                      "position": {
                          "position_type": "text",
                          "base_sha": base_sha,
                          "start_sha": start_sha,
                          "head_sha": ver_head,
                          "new_path": file_path,
                          "new_line": line,
                      },
                  })
                  posted_inline += 1
                  continue
              except Exception:
                  pass
          fallback_items.append(f"- `{file_path}:{line}` {body}")

      summary_lines = [
          f"### OpenCodeReview 自动审查摘要（提交 `{head_sha[:8]}`）",
          f"- 发现总数：{len(comments)}（行内讨论：{posted_inline}，摘要回退：{len(fallback_items)}）",
          "- 说明：自动审查结果仅供辅助参考，不替代需求验收或合并批准。",
      ]
      if fallback_items:
          summary_lines.append("\n#### 摘要回退项（无有效行号或行内定位失败）\n" + "\n".join(fallback_items))
      summary_lines.append(f"\n{marker}")
      gl_req("POST", f"/projects/{project_id}/merge_requests/{mr_iid}/notes", {"body": "\n".join(summary_lines)})
      PY
  artifacts:
    when: always
    expire_in: 7 days
    paths:
      - ocr-result.json
```

> 推荐为项目配置专用 `GITLAB_API_TOKEN`（Project/Group Access Token，命名如 `OpenCodeReview Bot` 并授予 `api` scope，勾选 Masked）。内网项目请将 `OCR_LLM_URL` 指向已审批的内部网关。

---

## 二、GitHub Actions 参考模板

> **重要策略前提（2026-12-02 起生效）**：GitHub 默认拦截托管公开仓库中的 `pull_request_target` 事件。若需支持外部 fork PR 并改用 `pull_request_target`，必须在仓库 **Settings → Actions → Policies** 为 `.github/workflows/yss-ocr-review.yml` 显式放行 `pull_request_target` 与 `issue_comment` 事件。以下同仓内部模板默认使用 `pull_request` 事件。

```yaml
# 按需复制为 .github/workflows/yss-ocr-review.yml
name: YSS Open Code Review

on:
  pull_request:
    types: [opened, synchronize, reopened]

concurrency:
  group: yss-ocr-pr-${{ github.event.pull_request.number }}
  cancel-in-progress: true

permissions:
  contents: read
  pull-requests: write

jobs:
  ocr-review:
    runs-on: ubuntu-latest
    continue-on-error: true
    env:
      OCR_VERSION: "1.14.11"
      OCR_NO_UPDATE: "1"
      OCR_MAX_TOKENS_BUDGET: "150000"
      OCR_LLM_URL: ${{ secrets.OCR_LLM_URL }}
      OCR_LLM_AUTH_TOKEN: ${{ secrets.OCR_LLM_AUTH_TOKEN }}
      OCR_LLM_MODEL: ${{ secrets.OCR_LLM_MODEL }}
      GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
      PR_NUMBER: ${{ github.event.pull_request.number }}
      BASE_REF: ${{ github.event.pull_request.base.ref }}
      HEAD_SHA: ${{ github.event.pull_request.head.sha }}
      PR_TITLE: ${{ github.event.pull_request.title }}
    steps:
      - name: Fail fast on missing credentials (zero secret echo)
        run: |
          for v in OCR_LLM_URL OCR_LLM_AUTH_TOKEN OCR_LLM_MODEL; do
            if [ -z "${!v}" ]; then
              echo "ERROR: 缺少必需 Secret $v（已中止，未打印任何密钥）" >&2
              exit 1
            fi
          done

      - uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - uses: actions/setup-node@v4
        with:
          node-version: "22"

      - name: Verify git >= 2.41 and install pinned ocr
        run: |
          python3 -c '
          import re, subprocess, sys
          out = subprocess.check_output(["git", "--version"], text=True).strip()
          m = re.search(r"(\d+)\.(\d+)", out)
          if not m or (int(m.group(1)), int(m.group(2))) < (2, 41):
              sys.exit(f"ERROR: OCR 要求 git >= 2.41，当前 runner 为: {out}")
          '
          npm install -g "@alibaba-group/open-code-review@${OCR_VERSION}"
          ocr config set language 中文
          ocr config set llm.url "${OCR_LLM_URL}"
          ocr config set llm.auth_token "${OCR_LLM_AUTH_TOKEN}"
          ocr config set llm.model "${OCR_LLM_MODEL}"

      - name: Dedup by headSha, run OCR review, and post summary/inline comments
        run: |
          python3 - <<'PY'
          import json, os, subprocess, sys, urllib.request

          repo = os.environ["GITHUB_REPOSITORY"]
          pr = os.environ["PR_NUMBER"]
          head_sha = os.environ["HEAD_SHA"]
          base_ref = os.environ["BASE_REF"]
          title = os.environ.get("PR_TITLE", "")
          budget = os.environ.get("OCR_MAX_TOKENS_BUDGET", "150000")
          token = os.environ["GITHUB_TOKEN"]
          headers = {
              "Authorization": f"Bearer {token}",
              "Accept": "application/vnd.github+json",
              "Content-Type": "application/json",
          }

          def gh_req(method, path, payload=None):
              data = json.dumps(payload).encode("utf-8") if payload is not None else None
              req = urllib.request.Request(f"https://api.github.com{path}", data=data, headers=headers, method=method)
              with urllib.request.urlopen(req, timeout=30) as resp:
                  return json.loads(resp.read().decode("utf-8"))

          marker = f"<!-- yss-ocr-sha:{head_sha} -->"
          comments_existing = gh_req("GET", f"/repos/{repo}/issues/{pr}/comments?per_page=100&direction=desc")
          if any(marker in str(c.get("body", "")) for c in comments_existing):
              print(f"已存在针对提交 {head_sha[:8]} 的 OCR 审查记录，跳过重复运行。")
              sys.exit(0)

          proc = subprocess.run([
              "ocr", "review",
              "--from", f"origin/{base_ref}",
              "--to", head_sha,
              "--background", f"PR: {title}",
              "--analysis",
              "--concurrency", "4",
              "--max-tokens-budget", budget,
              "--format", "json",
              "--audience", "agent",
              "--output", "ocr-result.json",
          ])
          if proc.returncode != 0 or not os.path.exists("ocr-result.json"):
              sys.exit(proc.returncode or 1)

          with open("ocr-result.json", "r", encoding="utf-8") as f:
              result = json.load(f)

          items = result.get("comments") or []
          inline = []
          fallback = []
          for item in items:
              path = item.get("file") or item.get("path") or ""
              line = item.get("end_line") or item.get("start_line") or item.get("line") or 0
              sev = item.get("severity") or "info"
              body = f"**[{sev}]** {item.get('comment') or item.get('content') or ''}".strip()
              if path and isinstance(line, int) and line > 0:
                  inline.append({"path": path, "line": line, "side": "RIGHT", "body": body})
              else:
                  fallback.append(f"- `{path}:{line}` {body}")

          summary = [
              f"### OpenCodeReview 自动审查摘要（提交 `{head_sha[:8]}`）",
              f"- 发现总数：{len(items)}（拟行内：{len(inline)}，摘要回退：{len(fallback)}）",
              "- 说明：自动审查结果仅供辅助参考，不替代需求验收或合并批准。",
          ]
          if fallback:
              summary.append("\n#### 摘要回退项\n" + "\n".join(fallback))
          summary.append(f"\n{marker}")
          try:
              gh_req("POST", f"/repos/{repo}/pulls/{pr}/reviews", {
                  "commit_id": head_sha,
                  "event": "COMMENT",
                  "body": "\n".join(summary),
                  "comments": inline,
              })
          except Exception:
              all_lines = summary + [f"- `{c['path']}:{c['line']}` {c['body']}" for c in inline]
              gh_req("POST", f"/repos/{repo}/issues/{pr}/comments", {"body": "\n".join(all_lines)})
          PY

      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: ocr-review-result
          path: ocr-result.json
          retention-days: 7
```
