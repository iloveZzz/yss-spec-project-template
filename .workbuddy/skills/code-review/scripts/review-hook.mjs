#!/usr/bin/env node
/**
 * YSS Code Review 非阻断多宿主事件钩子（零 LLM 成本、纯只读、严格 fail-open）
 *
 * 行为约定：
 * - 环境变量 YSS_REVIEW_HOOK=off|0|false|disabled 时立即静默退出（与 YSS_SPEC_HOOK 完全独立）。
 * - 优先以短超时执行 `ocr delegate preview --format json`；未装 ocr 或失败时回退至只读 `git --no-pager status --porcelain`。
 * - 仅当可审文件数达到阈值（默认 YSS_REVIEW_HOOK_MIN_FILES=4）或命中敏感路径（权限/安全/资金/迁移/Mapper XML/共享契约）时输出一条非阻断审查提醒；未命中不输出。
 * - 绝不调用付费 LLM、绝不写文件、绝不执行 Git 写操作、任何异常或超时均以退出码 0 静默放行。
 */

import { execFileSync } from 'node:child_process'

const DEFAULT_MIN_FILES = 4
const DEFAULT_TIMEOUT_MS = 3000
const IGNORED_AGENT_CONFIG_RE = /^\.(claude|codex|agents|pi|workbuddy|yss)\//i
const SENSITIVE_PATTERNS = [
  /(^|\/)(auth|authn|authz|security|permission|rbac|acl|payment|billing|pay|settlement|ledger)(\/|\.|-|_)/i,
  /mapper\.xml$/i,
  /(^|\/)migration(s)?\//i,
  /\.sql$/i,
  /(^|\/)\.opencodereview\/rule\.json$/i,
  /(^|\/)(openapi|swagger)[^/]*\.(json|ya?ml)$/i,
  /-client\/src\//i,
]

function isDisabled() {
  const raw = String(process.env.YSS_REVIEW_HOOK || '').trim().toLowerCase()
  return raw === 'off' || raw === '0' || raw === 'false' || raw === 'disabled'
}

function parseArgs(argv) {
  let host = 'generic'
  let event = 'stop'
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--host' && i + 1 < argv.length) host = String(argv[++i]).toLowerCase()
    else if (argv[i] === '--event' && i + 1 < argv.length) event = String(argv[++i]).toLowerCase()
  }
  return { host, event }
}

function minFilesThreshold() {
  const parsed = Number.parseInt(String(process.env.YSS_REVIEW_HOOK_MIN_FILES || ''), 10)
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : DEFAULT_MIN_FILES
}

function timeoutMs() {
  const parsed = Number.parseInt(String(process.env.YSS_REVIEW_HOOK_TIMEOUT_MS || ''), 10)
  if (!Number.isFinite(parsed)) return DEFAULT_TIMEOUT_MS
  return Math.max(500, Math.min(8000, parsed))
}

function tryOcrPreview(cwd, timeout) {
  try {
    const out = execFileSync('ocr', ['delegate', 'preview', '--format', 'json'], {
      cwd,
      timeout,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      windowsHide: true,
      env: { ...process.env, OCR_NO_UPDATE: '1' },
    })
    const parsed = JSON.parse(out)
    const files = Array.isArray(parsed?.reviewable_files)
      ? parsed.reviewable_files
          .map((item) => (typeof item === 'string' ? item : String(item?.path || '')))
          .filter(Boolean)
      : []
    return { source: 'ocr', files }
  } catch {
    return null
  }
}

function tryGitStatus(cwd, timeout) {
  try {
    const out = execFileSync('git', ['--no-pager', 'status', '--porcelain'], {
      cwd,
      timeout,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      windowsHide: true,
    })
    const files = out
      .split(/\r?\n/)
      .filter((line) => line.length >= 4)
      .map((line) => {
        const body = line.slice(3).trim()
        const arrow = body.indexOf(' -> ')
        return (arrow >= 0 ? body.slice(arrow + 4) : body).replace(/^"|"$/g, '')
      })
      .filter(Boolean)
    return { source: 'git', files }
  } catch {
    return null
  }
}

function emitMessage(host, message) {
  if (!message) return
  if (host === 'pi') {
    process.stdout.write(`${JSON.stringify({ message })}\n`)
    return
  }
  if (host === 'claude' || host === 'codex') {
    process.stdout.write(`${JSON.stringify({ systemMessage: message })}\n`)
    return
  }
  process.stdout.write(`${message}\n`)
}

function main() {
  if (isDisabled()) return
  const { host } = parseArgs(process.argv.slice(2))
  const cwd = process.cwd()
  const timeout = timeoutMs()

  const preview = tryOcrPreview(cwd, timeout) || tryGitStatus(cwd, timeout)
  if (!preview || preview.files.length === 0) return

  const uniqueFiles = [...new Set(preview.files)].filter((f) => !IGNORED_AGENT_CONFIG_RE.test(f))
  if (uniqueFiles.length === 0) return
  const sensitiveHits = uniqueFiles.filter((f) => SENSITIVE_PATTERNS.some((re) => re.test(f)))
  const threshold = minFilesThreshold()

  if (sensitiveHits.length === 0 && uniqueFiles.length < threshold) {
    return
  }

  const reasons = []
  if (sensitiveHits.length > 0) {
    const sample = sensitiveHits.slice(0, 3).join('、')
    const suffix = sensitiveHits.length > 3 ? ` 等 ${sensitiveHits.length} 处` : ''
    reasons.push(`命中敏感路径（${sample}${suffix}）`)
  }
  if (uniqueFiles.length >= threshold) {
    reasons.push(`待审文件数达 ${uniqueFiles.length} 个`)
  }

  const engineHint = preview.source === 'ocr'
    ? '可运行 `code-review`（含 OCR 委托规则与覆盖率账本）执行只读审查。'
    : '本机未检测到可用 ocr，可运行 `code-review` 执行纯 YSS 审查（或安装 ocr 后获得多语言规则与覆盖率账本）。'

  const msg = `[YSS Review Hook] 当前工作区${reasons.join('且')}。${engineHint}（非阻断提醒；临时关闭可设 YSS_REVIEW_HOOK=off）`
  emitMessage(host, msg)
}

try {
  main()
} catch {
  // 严格 fail-open：任何异常均静默放行
}
