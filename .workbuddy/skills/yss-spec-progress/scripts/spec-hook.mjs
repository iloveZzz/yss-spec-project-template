#!/usr/bin/env node
/**
 * YSS Spec 非阻断三点 Hook 执行器（Claude Code / Codex / Antigravity / Pi）
 *
 * 原则：
 * 1. 严格 fail-open：任何错误、超时、缺失 CLI、旧版 CLI、非 Git 目录、损坏 JSON 均以退出码 0 安全放行。
 * 2. 非冷启动：绝不冷启动 Node 工作台（在线调用一律 --if-running；离线直接走纯 Rust local-scan）。
 * 3. 四条红线：绝不自动 confirm-content、绝不替业务拍板、绝不执行 git 写操作、绝不绕过权限或泄露凭据。
 * 4. 零阻断：PostToolUse 不阻断保存；Stop 永远不返回 continue / block，不触发 yss-spec-autopilot。
 */

import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const SCRIPT_MARKER = 'yss-spec-progress/scripts/spec-hook.mjs'
const DEFAULT_TIMEOUT_MS = 2500
const MIN_TIMEOUT_MS = 500
const MAX_TIMEOUT_MS = 8000
const MAX_STDIN_BYTES = 512 * 1024

function parseArgs(argv) {
  let host = ''
  let event = ''
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--host' && i + 1 < argv.length) {
      host = String(argv[++i]).toLowerCase()
    } else if (arg === '--event' && i + 1 < argv.length) {
      event = String(argv[++i]).toLowerCase()
    }
  }
  return { host, event }
}

function isDisabledByEnv() {
  const raw = String(process.env.YSS_SPEC_HOOK || '').trim().toLowerCase()
  return raw === 'off' || raw === '0' || raw === 'false' || raw === 'disabled'
}

function timeoutMs() {
  const parsed = Number.parseInt(String(process.env.YSS_HOOK_TIMEOUT_MS || ''), 10)
  if (!Number.isFinite(parsed)) return DEFAULT_TIMEOUT_MS
  return Math.max(MIN_TIMEOUT_MS, Math.min(MAX_TIMEOUT_MS, parsed))
}

function yssBinary() {
  const override = String(process.env.YSS_BIN || '').trim()
  return override || 'yss'
}

function workbenchDataDir() {
  const dir = String(process.env.YSS_WORKBENCH_DATA_DIR || '').trim()
  return dir || ''
}

function defaultWorkbenchDataDir() {
  if (process.platform === 'darwin') {
    const home = os.homedir()
    return home ? path.join(home, 'Library', 'Application Support', 'com.ysstech.yss-workbench') : ''
  }
  if (process.platform === 'win32') {
    const base = process.env.LOCALAPPDATA || process.env.APPDATA || (os.homedir() ? path.join(os.homedir(), 'AppData', 'Local') : '')
    return base ? path.join(base, 'ysstech', 'yss-workbench', 'data') : ''
  }
  const xdg = process.env.XDG_DATA_HOME && path.isAbsolute(process.env.XDG_DATA_HOME)
    ? process.env.XDG_DATA_HOME
    : (os.homedir() ? path.join(os.homedir(), '.local', 'share') : '')
  return xdg ? path.join(xdg, 'yss-workbench') : ''
}

function isCustomWorkbenchDataDir(dataDir) {
  if (!dataDir || typeof dataDir !== 'string') return false
  const def = defaultWorkbenchDataDir()
  if (!def) return false
  return normComparePath(dataDir) !== normComparePath(def)
}

function formatAmbiguousNotice(online, prefixText) {
  const candidates = Array.isArray(online?.details?.candidates) ? online.details.candidates : []
  const countText = candidates.length >= 2 ? `${candidates.length} 个` : '多个'
  const lead = prefixText ? `${prefixText}；` : ''
  return `[YSS Spec 工作台冲突提示] ${lead}本机存在 ${countText} 运行中工作台同时关联当前仓库，未自动择库或写入；请通过 --data-dir 或环境变量 YSS_WORKBENCH_DATA_DIR 指定目标（可运行 \`yss workbench instances --root . --json\` 查看候选）。`
}

function readStdinSync() {
  try {
    if (process.stdin.isTTY) return ''
    const buf = fs.readFileSync(0)
    if (buf.length > MAX_STDIN_BYTES) {
      return buf.subarray(0, MAX_STDIN_BYTES).toString('utf8')
    }
    return buf.toString('utf8')
  } catch {
    return ''
  }
}

function parseInputJson(raw) {
  const trimmed = String(raw || '').trim()
  if (!trimmed) return {}
  try {
    const parsed = JSON.parse(trimmed)
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function detectHost(argHost, input) {
  if (argHost === 'claude' || argHost === 'codex' || argHost === 'antigravity' || argHost === 'pi') return argHost
  if ('conversationId' in input || 'workspacePaths' in input || 'toolCall' in input || 'continuationActive' in input) {
    return 'antigravity'
  }
  if (process.env.CLAUDE_PROJECT_DIR) return 'claude'
  return 'codex'
}

function detectEvent(argEvent, input) {
  const norm = (val) => String(val || '').trim().toLowerCase().replace(/[^a-z]/g, '')
  const candidate = norm(argEvent) || norm(input.hookEventName || input.hook_event_name || input.event)
  if (candidate === 'sessionstart') return 'session-start'
  if (candidate === 'posttooluse') return 'post-tool-use'
  if (candidate === 'stop') return 'stop'
  return ''
}

function sanitizeText(text) {
  const str = String(text || '')
  return str
    .replace(/(bearer\s+)[a-zA-Z0-9._~+/=-]{8,}/gi, '$1[REDACTED]')
    .replace(/((?:token|secret|password|authorization|api[_-]?key|session[_-]?token|cookie)\s*[:=]\s*["']?)[^\s"',;}{]{6,}/gi, '$1[REDACTED]')
    .replace(/gh[pousr]_[A-Za-z0-9_]{12,}/g, '[REDACTED]')
    .replace(/glpat-[A-Za-z0-9_-]{12,}/g, '[REDACTED]')
}

function emitResult(host, event, message) {
  const clean = message ? sanitizeText(message).trim() : ''
  if (host === 'pi') {
    process.stdout.write(JSON.stringify(clean ? { message: clean } : {}) + '\n')
    return
  }
  if (host === 'antigravity') {
    if (!clean) {
      process.stdout.write('{}\n')
      return
    }
    if (event === 'session-start') {
      process.stdout.write(JSON.stringify({
        injectSteps: [
          {
            systemMessage: {
              systemMessage: clean,
            },
          },
        ],
      }) + '\n')
      return
    }
    if (event === 'stop') {
      // Antigravity Stop 严禁输出 decision: "continue"
      process.stdout.write(JSON.stringify({
        decision: 'allow',
        reason: clean,
      }) + '\n')
      return
    }
    // Antigravity PostToolUse 仅允许 {} 或 overwriteResult；绝不覆盖工具结果
    process.stderr.write(`[yss-spec-hook] ${clean}\n`)
    process.stdout.write('{}\n')
    return
  }

  // Claude Code & Codex 契约（全部 exit 0，绝不输出 decision: block）
  if (!clean) return
  if (event === 'session-start') {
    process.stdout.write(JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'SessionStart',
        additionalContext: clean,
      },
    }) + '\n')
    return
  }
  if (event === 'post-tool-use') {
    process.stdout.write(JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PostToolUse',
        additionalContext: clean,
      },
    }) + '\n')
    return
  }
  if (event === 'stop') {
    process.stdout.write(JSON.stringify({
      systemMessage: clean,
    }) + '\n')
  }
}

function toPosix(p) {
  return String(p || '').replace(/\\/g, '/')
}

function normComparePath(p) {
  if (!p) return ''
  try {
    const resolved = fs.realpathSync(p)
    const posix = toPosix(resolved).replace(/\/+$/, '')
    return process.platform === 'win32' ? posix.toLowerCase() : posix
  } catch {
    const posix = toPosix(path.resolve(p)).replace(/\/+$/, '')
    return process.platform === 'win32' ? posix.toLowerCase() : posix
  }
}

function resolveBaseCwd(host, input) {
  const candidates = []
  if (typeof input.cwd === 'string' && input.cwd.trim()) candidates.push(input.cwd.trim())
  if (Array.isArray(input.workspacePaths) && typeof input.workspacePaths[0] === 'string' && input.workspacePaths[0].trim()) {
    candidates.push(input.workspacePaths[0].trim())
  }
  if (host === 'claude' && process.env.CLAUDE_PROJECT_DIR) {
    candidates.push(process.env.CLAUDE_PROJECT_DIR)
  }
  const cwd = process.cwd()
  // Antigravity 在 .agents/ 目录下运行 hooks.json 命令，需要回退到项目根
  if (path.basename(cwd) === '.agents' && fs.existsSync(path.join(cwd, 'hooks.json'))) {
    candidates.push(path.dirname(cwd))
  }
  candidates.push(cwd)

  for (const candidate of candidates) {
    try {
      const real = fs.realpathSync(candidate)
      if (fs.statSync(real).isDirectory()) return real
    } catch {
      // try next
    }
  }
  return ''
}

function detectGitRoot(dir) {
  try {
    const res = spawnSync('git', ['-C', dir, 'rev-parse', '--show-toplevel'], {
      encoding: 'utf8',
      timeout: Math.min(timeoutMs(), 1500),
      windowsHide: true,
    })
    if (res.status === 0 && res.stdout) {
      const top = res.stdout.trim()
      if (top) return fs.realpathSync(top)
    }
  } catch {
    // non-git or git missing
  }
  return ''
}

function isMarkdown(p) {
  const lower = toPosix(p).toLowerCase()
  return lower.endsWith('.md') || lower.endsWith('.markdown')
}

function isLedgerPath(relPosix) {
  return relPosix === '.yss/spec-ledger' || relPosix.startsWith('.yss/spec-ledger/')
}

function isSafeRepoRelativePath(repoRoot, rawPath) {
  if (!rawPath || typeof rawPath !== 'string') return ''
  const trimmed = rawPath.trim()
  if (!trimmed || trimmed.includes('\0')) return ''

  // 显式拒绝包含 .. 段
  const rawPosix = toPosix(trimmed)
  if (rawPosix.split('/').some((seg) => seg === '..')) return ''

  const absTarget = path.isAbsolute(trimmed)
    ? path.resolve(trimmed)
    : path.resolve(repoRoot, trimmed)

  const normRoot = normComparePath(repoRoot)
  const relFromRoot = toPosix(path.relative(repoRoot, absTarget))
  if (!relFromRoot || relFromRoot === '.' || relFromRoot.startsWith('../') || relFromRoot === '..' || path.isAbsolute(relFromRoot)) {
    return ''
  }
  if (relFromRoot.split('/').some((seg) => seg === '..' || seg === '.git')) {
    return ''
  }

  // 逐段拒绝符号链接
  const segs = relFromRoot.split('/')
  let cur = repoRoot
  for (const seg of segs) {
    cur = path.join(cur, seg)
    try {
      const lst = fs.lstatSync(cur)
      if (lst.isSymbolicLink()) return ''
    } catch {
      return ''
    }
  }

  try {
    const realTarget = normComparePath(absTarget)
    if (realTarget !== normRoot && !realTarget.startsWith(`${normRoot}/`)) {
      return ''
    }
  } catch {
    return ''
  }

  return relFromRoot
}

function runYssJson(args) {
  const bin = yssBinary()
  const fullArgs = []
  const dataDir = workbenchDataDir()
  if (args[0] === 'workbench' && dataDir) {
    fullArgs.push('workbench', '--data-dir', dataDir, ...args.slice(1))
  } else {
    fullArgs.push(...args)
  }

  try {
    const res = spawnSync(bin, fullArgs, {
      encoding: 'utf8',
      timeout: timeoutMs(),
      windowsHide: true,
      maxBuffer: 2 * 1024 * 1024,
    })
    if (res.error) {
      return { ok: false, transportError: res.error.code || res.error.message }
    }
    const raw = String(res.stdout || '').trim()
    if (!raw) {
      return { ok: false, exitCode: res.status ?? 1 }
    }
    const envelope = JSON.parse(raw)
    if (envelope && envelope.status === 'ok') {
      return { ok: true, result: envelope.result }
    }
    return {
      ok: false,
      code: envelope?.error?.code || 'ERROR',
      message: envelope?.error?.message || '',
      details: envelope?.error?.details || null,
      exitCode: res.status ?? 1,
    }
  } catch {
    return { ok: false, transportError: 'PARSE_OR_EXEC_ERROR' }
  }
}

function sessionStatePath(repoRoot, input) {
  const sessionId = String(input.session_id || input.conversationId || 'default').trim() || 'default'
  const hash = createHash('sha256')
    .update(`${normComparePath(repoRoot)}\0${sessionId}`)
    .digest('hex')
    .slice(0, 24)
  const dir = path.join(os.tmpdir(), 'yss-spec-hook')
  return { dir, file: path.join(dir, `${hash}.json`) }
}

function readSessionState(repoRoot, input) {
  const { file } = sessionStatePath(repoRoot, input)
  try {
    const raw = fs.readFileSync(file, 'utf8')
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : null
  } catch {
    return null
  }
}

function writeSessionState(repoRoot, input, state) {
  const { dir, file } = sessionStatePath(repoRoot, input)
  try {
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 })
    const tmp = `${file}.${process.pid}.tmp`
    fs.writeFileSync(tmp, JSON.stringify(state), { mode: 0o600 })
    fs.renameSync(tmp, file)
  } catch {
    // fail-open
  }
}

function fileSignature(repoRoot, relPosix) {
  try {
    const abs = path.join(repoRoot, ...relPosix.split('/'))
    const lst = fs.lstatSync(abs)
    if (lst.isSymbolicLink()) return 'symlink'
    if (lst.isDirectory()) return 'dir'
    return `${lst.size}:${Math.floor(lst.mtimeMs)}`
  } catch {
    return 'deleted'
  }
}

function fileMtimeMs(repoRoot, relPosix) {
  try {
    const abs = path.join(repoRoot, ...relPosix.split('/'))
    const lst = fs.lstatSync(abs)
    return lst.mtimeMs || 0
  } catch {
    return 0
  }
}

function captureGitDirtyMap(gitRoot) {
  if (!gitRoot) return null
  try {
    const res = spawnSync('git', ['-C', gitRoot, 'status', '--porcelain=v1', '-z', '--untracked-files=all'], {
      encoding: 'utf8',
      timeout: Math.min(timeoutMs(), 1500),
      windowsHide: true,
      maxBuffer: 2 * 1024 * 1024,
    })
    if (res.status !== 0) return null
    const map = {}
    const entries = String(res.stdout || '').split('\0')
    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i]
      if (!entry || entry.length < 4) continue
      const xy = entry.slice(0, 2)
      const rel = toPosix(entry.slice(3))
      if (!rel) continue
      // Rename/copy consumes an extra NUL-delimited old path entry in -z mode
      if (xy.includes('R') || xy.includes('C')) {
        i++
      }
      map[rel] = fileSignature(gitRoot, rel)
    }
    return map
  } catch {
    return null
  }
}

function collectHomeRelatedRoots(repoRoot) {
  const roots = new Set([normComparePath(repoRoot)])
  // 1. 读取 .yss/home-local.json（本机 Home 绑定）
  try {
    const homeLocalPath = path.join(repoRoot, '.yss', 'home-local.json')
    const stat = fs.lstatSync(homeLocalPath)
    if (stat.isFile() && !stat.isSymbolicLink() && stat.size <= 256 * 1024) {
      const parsed = JSON.parse(fs.readFileSync(homeLocalPath, 'utf8'))
      const scanValues = (obj) => {
        if (!obj || typeof obj !== 'object') return
        if (Array.isArray(obj)) {
          obj.forEach(scanValues)
          return
        }
        for (const [k, v] of Object.entries(obj)) {
          if (typeof v === 'string' && (k.toLowerCase().includes('path') || k.toLowerCase().includes('root') || k.toLowerCase().includes('dir'))) {
            const candidate = path.isAbsolute(v) ? v : path.resolve(repoRoot, v)
            try {
              if (fs.statSync(candidate).isDirectory()) {
                roots.add(normComparePath(candidate))
              }
            } catch {
              // ignore missing paths
            }
          } else if (v && typeof v === 'object') {
            scanValues(v)
          }
        }
      }
      scanValues(parsed)
    }
  } catch {
    // optional file
  }
  return roots
}

function filterOnlineSpecsForRepo(items, repoRoot) {
  if (!Array.isArray(items) || items.length === 0) return []
  const relatedRoots = collectHomeRelatedRoots(repoRoot)
  const matched = items.filter((item) => {
    const pRoot = normComparePath(item?.projectRoot || '')
    return pRoot && relatedRoots.has(pRoot)
  })
  if (matched.length > 0) return matched

  // 兜底检查工作台 snapshot 是否把当前仓登记到某个已绑定 Home 中
  const snap = runYssJson(['workbench', '--if-running', 'snapshot', '--root', repoRoot, '--json'])
  if (!snap.ok || !snap.result) return []
  const projects = Array.isArray(snap.result.projects) ? snap.result.projects : []
  const curProject = projects.find((p) => {
    const rec = p?.record || p
    return normComparePath(rec?.rootPath || '') === normComparePath(repoRoot)
  })
  if (!curProject) return []
  const curProjectId = (curProject.record || curProject).id
  // 若该工程参与了某个 Home 绑定，把同 Home 的 Spec 纳入关联
  const homeRoots = new Set(relatedRoots)
  const bindings = snap.result.homeBindings || snap.result.homes || []
  if (Array.isArray(bindings)) {
    for (const binding of bindings) {
      const members = JSON.stringify(binding || '')
      if (curProjectId && members.includes(String(curProjectId))) {
        for (const p of projects) {
          const rec = p?.record || p
          if (rec?.id && members.includes(String(rec.id)) && rec.rootPath) {
            homeRoots.add(normComparePath(rec.rootPath))
          }
        }
      }
    }
  }
  return items.filter((item) => {
    const pRoot = normComparePath(item?.projectRoot || '')
    return pRoot && homeRoots.has(pRoot)
  })
}

function latestTeamCliActivityMs() {
  const dirs = []
  const envTeam = String(process.env.YSS_TEAM_CLI_DIR || '').trim()
  if (envTeam) dirs.push(envTeam)
  const dataDir = workbenchDataDir()
  if (dataDir) dirs.push(dataDir)

  let maxMtime = 0
  for (const dir of dirs) {
    try {
      const scan = (cur, depth) => {
        if (depth > 3) return
        const entries = fs.readdirSync(cur, { withFileTypes: true })
        for (const entry of entries) {
          const full = path.join(cur, entry.name)
          if (entry.isDirectory()) {
            if (['pending', 'receipts', 'team', 'reports', 'outbox'].some((k) => entry.name.toLowerCase().includes(k))) {
              scan(full, depth + 1)
            }
          } else if (entry.isFile() && entry.name.endsWith('.json')) {
            if (entry.name.toLowerCase().includes('report') || entry.name.toLowerCase().includes('receipt') || entry.name.toLowerCase().includes('team')) {
              const st = fs.statSync(full)
              if (st.mtimeMs > maxMtime) maxMtime = st.mtimeMs
            }
          }
        }
      }
      scan(dir, 0)
    } catch {
      // ignore
    }
  }
  return maxMtime
}

function buildSpecProgressSig(item) {
  return JSON.stringify([
    item?.stage ?? null,
    item?.status ?? null,
    item?.contentStatus ?? null,
    item?.notes ?? '',
    item?.nextAction ?? '',
    item?.blocker ?? '',
    item?.progress?.status ?? null,
    item?.progress?.primaryStage ?? null,
    item?.progress?.goalVersion ?? null,
    item?.progress?.toSign ?? [],
    item?.progress?.nextAction ?? '',
    item?.progress?.blocker ?? '',
    item?.progress?.summary ?? '',
  ])
}

// signoff counts grouped reminders, not individual acceptance items. Never
// substitute the round-wide pending count for the current user's assignment.
function assignedSignoffs(item) {
  if (Array.isArray(item.progress?.toSign)) {
    return new Set(item.progress.toSign.filter(id => typeof id === 'string' && id.length > 0)).size
  }
  const reminder = Array.isArray(item.reminders) && item.reminders.find(row => row?.kind === 'signoff')
  if (reminder && Number.isSafeInteger(reminder.pending) && reminder.pending > 0) return reminder.pending
  return item.reminderCounts?.signoff > 0 ? null : 0
}

function handleSessionStart(host, repoRoot, gitRoot, input) {
  const baselineDirty = captureGitDirtyMap(gitRoot)
  const state = {
    startedAt: new Date().toISOString(),
    startedMs: Date.now(),
    repoRoot,
    gitRoot,
    baselineDirty: baselineDirty || {},
    baselineSpecUpdatedAt: {},
    baselineSpecProgressSig: {},
    autoRefreshAtMs: {},
    baselineTeamActivityMs: latestTeamCliActivityMs(),
    touchedSpecs: [],
    pendingDiagnostics: [],
  }

  // 1. 优先复用在线工作台（显式传 --root 驱动按仓库自动发现，绝不冷启动）
  const online = runYssJson([
    'workbench',
    '--if-running',
    'query',
    '--root',
    repoRoot,
    '--entity',
    'spec',
    '--progress-basis',
    'effective',
    '--activity',
    'active',
    '--json',
  ])

  if (!online.ok && online.code === 'AMBIGUOUS_WORKBENCH') {
    writeSessionState(repoRoot, input, state)
    emitResult(host, 'session-start', formatAmbiguousNotice(online))
    return
  }

  if (online.ok && online.result) {
    const items = Array.isArray(online.result.items) ? online.result.items : []
    const matched = filterOnlineSpecsForRepo(items, repoRoot)
    for (const item of matched) {
      if (item.specId) {
        if (item.updatedAt) state.baselineSpecUpdatedAt[item.specId] = item.updatedAt
        state.baselineSpecProgressSig[item.specId] = buildSpecProgressSig(item)
      }
    }
    writeSessionState(repoRoot, input, state)

    if (matched.length === 0) {
      // 若工作台在线但当前仓无在线登记，检查本地是否有未登记主 Spec
      const local = runYssJson(['workbench', 'local-scan', '--root', repoRoot, '--json'])
      if (!local.ok || !local.result || !Array.isArray(local.result.specs) || local.result.specs.length === 0) {
        emitResult(host, 'session-start', '')
        return
      }
      const summary = formatOfflineSummary(local.result, true)
      emitResult(host, 'session-start', summary)
      return
    }

    const customDirTag = isCustomWorkbenchDataDir(online.result.dataDir)
      ? ` · 自定义目录 ${online.result.dataDir}`
      : ''
    const lines = [`[YSS Spec 进度摘要（工作台在线${customDirTag}）] 当前关联 ${matched.length} 条活跃 Spec：`]
    for (const item of matched.slice(0, 5)) {
      const eff = item.effectiveStatus || item.progress?.status || item.status || 'unmarked'
      const stage = item.progress?.primaryStage || item.stage || 'unmarked'
      const stale = item.goalState === 'unverified' || item.progress?.validity === 'unverified'
      const src = item.progress?.sourceKind === 'team' ? '团队' : item.progress ? '归档' : '个人'
      const flags = []
      if (stale) flags.push('最近结果待核实')
      else {
        const count = assignedSignoffs(item)
        if (count !== 0 && !['done', 'canceled', 'cancelled'].includes(eff)) {
          flags.push(count === null ? '待本人签收' : `待本人签收 ${count} 项`)
        }
        if (item.reminderCounts?.decision) flags.push(`待决定或纳入 ${item.reminderCounts.decision} 项`)
        if (item.reminderCounts?.overdue) flags.push(`阻塞或待复核 ${item.reminderCounts.overdue} 项`)
        if (item.reminderCounts?.writeback && item.hasSourceProblem) flags.push('Agent 回写受阻')
        if (item.materialReview && !item.reminderCounts?.overdue) flags.push('关联材料待核实')
      }
      if (item.ledgerIssue) flags.push('账本异常/待落盘')
      if (item.hasSourceProblem) flags.push('来源异常')
      const flagText = flags.length ? ` | ${flags.join('，')}` : ''
      lines.push(`- ${item.title || item.sourcePath}（${stale ? '最近记录' : src} · ${stage} · ${eff}${flagText}）`)
    }
    if (matched.length > 5) {
      lines.push(`- 其余 ${matched.length - 5} 条可用 \`yss workbench query --entity spec --json\` 查看。`)
    }
    emitResult(host, 'session-start', lines.join('\n'))
    return
  }

  writeSessionState(repoRoot, input, state)

  // 2. 离线降级：纯 Rust local-scan（绝不冷启动 Node 工作台）
  const local = runYssJson(['workbench', 'local-scan', '--root', repoRoot, '--json'])
  if (!local.ok || !local.result || !Array.isArray(local.result.specs) || local.result.specs.length === 0) {
    emitResult(host, 'session-start', '')
    return
  }
  emitResult(host, 'session-start', formatOfflineSummary(local.result, false))
}

function formatOfflineSummary(scanResult, workbenchOnlineButUnregistered) {
  const specs = Array.isArray(scanResult.specs) ? scanResult.specs : []
  const sum = scanResult.summary || {}
  const header = workbenchOnlineButUnregistered
    ? `[YSS Spec 本地摘要（本地未登记主 Spec ${specs.length} 条）]`
    : `[YSS Spec 进度摘要（工作台未运行，离线模式；未核对登记态与待落盘账本）] 发现 ${specs.length} 条本地主 Spec：`
  const lines = [header]
  for (const spec of specs.slice(0, 5)) {
    const flags = []
    if (Array.isArray(spec.metadataErrors) && spec.metadataErrors.length > 0) flags.push(`元数据错误:${spec.metadataErrors.length}`)
    if (spec.blockingQuestions > 0) flags.push(`阻塞问题:${spec.blockingQuestions}`)
    if (spec.openQuestions > 0 && spec.blockingQuestions === 0) flags.push(`开放问题:${spec.openQuestions}`)
    if (spec.conflictQuestions > 0) flags.push(`账本冲突:${spec.conflictQuestions}`)
    if (spec.hasLedgerAnomalies) flags.push('账本篡改/异常')
    const flagText = flags.length ? ` | ${flags.join('，')}` : ''
    lines.push(`- ${spec.title || spec.sourcePath}（${spec.sourcePath}，内容:${spec.contentStatus}${flagText}）`)
  }
  if ((sum.ledgerAnomalyCount || 0) > 0) {
    lines.push(`- 账本目录存在 ${sum.ledgerAnomalyCount} 个异常文件已隔离，请检查 .yss/spec-ledger/。`)
  }
  return lines.join('\n')
}

function extractEditedPaths(input) {
  const found = []
  const add = (v) => {
    if (typeof v === 'string' && v.trim()) found.push(v.trim())
  }

  // Claude Code / Codex: tool_input
  const ti = input.tool_input || input.toolInput || input.input
  if (ti && typeof ti === 'object') {
    add(ti.file_path)
    add(ti.filePath)
    add(ti.path)
    add(ti.TargetFile)
    add(ti.Path)
    if (Array.isArray(ti.edits)) {
      for (const e of ti.edits) add(e?.file_path || e?.path)
    }
    // Codex apply_patch 文本解析（Codex 0.174+ 通过 tool_input.command 传入补丁正文）
    const patchCandidates = [ti.patch, ti.input, ti.command].filter((v) => typeof v === 'string' && v.trim())
    for (const patchText of patchCandidates) {
      if (!patchText.includes('*** ')) continue
      for (const line of patchText.split(/\r?\n/)) {
        const m = line.match(/^\*\*\*\s+(?:Update File|Add File|Move to):\s+(.+)$/)
        if (m && m[1]) add(m[1].trim())
      }
    }
  }

  // Antigravity: toolCall.args
  const tc = input.toolCall
  if (tc && typeof tc === 'object' && tc.args && typeof tc.args === 'object') {
    add(tc.args.Path)
    add(tc.args.TargetFile)
    add(tc.args.path)
    add(tc.args.file_path)
  }

  return [...new Set(found)]
}

function handlePostToolUse(host, repoRoot, input) {
  // 若工具本身执行失败，静默跳过
  if (input.error) {
    emitResult(host, 'post-tool-use', '')
    return
  }

  const rawPaths = extractEditedPaths(input)
  if (rawPaths.length === 0) {
    emitResult(host, 'post-tool-use', '')
    return
  }

  // 快速路径：非 Markdown 零开销跳过（绝不调用 yss CLI）
  const mdPaths = rawPaths.filter(isMarkdown)
  if (mdPaths.length === 0) {
    emitResult(host, 'post-tool-use', '')
    return
  }

  const notes = []
  const state = readSessionState(repoRoot, input) || {
    startedAt: new Date().toISOString(),
    startedMs: Date.now(),
    repoRoot,
    baselineDirty: {},
    baselineSpecUpdatedAt: {},
    baselineTeamActivityMs: 0,
    touchedSpecs: [],
    pendingDiagnostics: [],
  }
  const touched = new Set(Array.isArray(state.touchedSpecs) ? state.touchedSpecs : [])
  const pendingDiag = Array.isArray(state.pendingDiagnostics) ? [...state.pendingDiagnostics] : []

  for (const raw of mdPaths) {
    const rel = isSafeRepoRelativePath(repoRoot, raw)
    if (!rel) continue

    const scan = runYssJson(['workbench', 'local-scan', '--root', repoRoot, '--spec-path', rel, '--json'])
    if (!scan.ok || !scan.result) continue

    const res = scan.result
    if (res.kind === 'ignored' || res.kind === 'document') {
      continue
    }

    if (res.kind === 'companion') {
      // 附属文档（*-interaction.md / *-design.md）：绝不校验主元数据、绝不单独登记
      if (typeof res.companionOf === 'string' && res.companionOf) {
        runYssJson([
          'workbench',
          '--if-running',
          'register',
          '--root',
          repoRoot,
          '--source',
          res.companionOf,
          '--refresh-only',
          '--json',
        ])
      }
      continue
    }

    if (res.kind === 'spec') {
      touched.add(rel)
      const errors = Array.isArray(res.errors) ? res.errors : []
      const warnings = Array.isArray(res.warnings) ? res.warnings : []

      if (errors.length > 0) {
        const msg = `[YSS Spec 校验提示（非阻断）] ${rel} 元数据存在 ${errors.length} 处问题：${errors.slice(0, 3).join('；')}`
        notes.push(msg)
        pendingDiag.push(msg)
        continue
      }

      if (warnings.length > 0) {
        notes.push(`[YSS Spec 提示] ${rel}：${warnings.slice(0, 2).join('；')}`)
      }

      // 元数据合法时仅在工作台在线且已登记时静默刷新，绝不自动新建重复 Spec；多实例冲突时静默跳过绝不猜库写入
      const refresh = runYssJson([
        'workbench',
        '--if-running',
        'register',
        '--root',
        repoRoot,
        '--source',
        rel,
        '--refresh-only',
        '--json',
      ])
      if (!refresh.ok && refresh.code === 'AMBIGUOUS_WORKBENCH') {
        continue
      }
      if (refresh.ok && refresh.result) {
        if (refresh.result.registered === false) {
          const hint = `[YSS Spec 提示] 主规格 ${rel} 尚未在工作台登记（未自动建档以防改名产生重复记录）；若为新建请显式执行 register，若为主规格改名请先编辑原记录路径再刷新。`
          notes.push(hint)
          pendingDiag.push(hint)
        } else if (refresh.result.refreshed === true && refresh.result.specId) {
          if (!state.autoRefreshAtMs || typeof state.autoRefreshAtMs !== 'object') {
            state.autoRefreshAtMs = {}
          }
          state.autoRefreshAtMs[refresh.result.specId] = Date.now()
        }
      }
    }
  }

  state.touchedSpecs = [...touched]
  state.pendingDiagnostics = [...new Set(pendingDiag)].slice(-6)
  writeSessionState(repoRoot, input, state)

  emitResult(host, 'post-tool-use', notes.join('\n'))
}

function handleStop(host, repoRoot, gitRoot, input) {
  // 1. 严格防重入循环 + 异常/用户取消退出时不打扰
  if (input.stop_hook_active === true || input.continuationActive === true) {
    emitResult(host, 'stop', '')
    return
  }
  const termReason = String(input.terminationReason || '').toUpperCase()
  if (termReason === 'USER_CANCELED' || termReason === 'ERROR') {
    emitResult(host, 'stop', '')
    return
  }

  const state = readSessionState(repoRoot, input)
  const baselineDirty = (state && state.baselineDirty && typeof state.baselineDirty === 'object') ? state.baselineDirty : {}
  const touchedSpecs = new Set(Array.isArray(state?.touchedSpecs) ? state.touchedSpecs : [])
  const currentDirty = captureGitDirtyMap(gitRoot)

  // 计算本轮新增/新改动的路径（严格排除会话前未动脏文件 & .yss/spec-ledger/**）
  const changedFiles = []
  if (currentDirty) {
    for (const [rel, sig] of Object.entries(currentDirty)) {
      if (isLedgerPath(rel)) continue
      if (baselineDirty[rel] && baselineDirty[rel] === sig) continue
      changedFiles.push(rel)
    }
  }
  // 合并 PostToolUse 记录的本轮主 Spec（覆盖非 Git 目录场景）
  for (const rel of touchedSpecs) {
    if (!isLedgerPath(rel) && !changedFiles.includes(rel)) {
      changedFiles.push(rel)
    }
  }

  if (changedFiles.length === 0) {
    emitResult(host, 'stop', '')
    return
  }

  let latestChangeMs = state?.startedMs || 0
  for (const rel of changedFiles) {
    const mtime = fileMtimeMs(gitRoot || repoRoot, rel)
    if (mtime > latestChangeMs) latestChangeMs = mtime
  }

  // 兜底检查本轮新增改动的 docs/spec/** 主 Spec（覆盖 Shell 重定向与 Codex apply_patch）
  const changedSpecFiles = []
  const metadataErrors = []
  for (const rel of changedFiles) {
    if (!isMarkdown(rel)) continue
    if (!rel.startsWith('docs/spec/') && !touchedSpecs.has(rel)) continue
    const safeRel = isSafeRepoRelativePath(gitRoot || repoRoot, rel)
    if (!safeRel) continue
    const scan = runYssJson(['workbench', 'local-scan', '--root', gitRoot || repoRoot, '--spec-path', safeRel, '--json'])
    if (scan.ok && scan.result && scan.result.kind === 'spec') {
      changedSpecFiles.push(safeRel)
      if (Array.isArray(scan.result.errors) && scan.result.errors.length > 0) {
        metadataErrors.push(`${safeRel}: ${scan.result.errors[0]}`)
      }
    }
  }

  // 2. 尝试在线复用工作台判断同步态（显式传 --root 驱动按仓库自动发现，绝不冷启动）
  const online = runYssJson([
    'workbench',
    '--if-running',
    'query',
    '--root',
    repoRoot,
    '--entity',
    'spec',
    '--progress-basis',
    'effective',
    '--activity',
    'active',
    '--json',
  ])

  if (!online.ok && online.code === 'AMBIGUOUS_WORKBENCH') {
    const leadParts = [`本轮改动了 ${changedFiles.length} 个文件`]
    if (metadataErrors.length > 0) {
      leadParts.push(`主规格元数据待修复：${metadataErrors.slice(0, 2).join('；')}`)
    }
    emitResult(host, 'stop', formatAmbiguousNotice(online, leadParts.join('，')))
    return
  }

  if (online.ok && online.result) {
    const items = Array.isArray(online.result.items) ? online.result.items : []
    const matched = filterOnlineSpecsForRepo(items, repoRoot)
    const teamActivityMs = latestTeamCliActivityMs()
    const baselineTeamMs = Number(state?.baselineTeamActivityMs || 0)
    const teamSyncedThisTurn = teamActivityMs > baselineTeamMs && teamActivityMs >= latestChangeMs - 2000

    // 无在线关联 Spec 且本轮未改主 Spec → 无关仓静默退出
    if (matched.length === 0 && changedSpecFiles.length === 0) {
      emitResult(host, 'stop', '')
      return
    }

    // 检查是否本轮已完成单机或团队同步
    const baseUpdatedMap = (state && state.baselineSpecUpdatedAt && typeof state.baselineSpecUpdatedAt === 'object')
      ? state.baselineSpecUpdatedAt
      : {}
    const baseProgressMap = (state && state.baselineSpecProgressSig && typeof state.baselineSpecProgressSig === 'object')
      ? state.baselineSpecProgressSig
      : {}
    const autoRefreshMap = (state && state.autoRefreshAtMs && typeof state.autoRefreshAtMs === 'object')
      ? state.autoRefreshAtMs
      : {}
    let anySyncedThisTurn = teamSyncedThisTurn
    let hasTeamRound = false
    let hasPendingLedger = false
    const specNames = []

    for (const item of matched) {
      specNames.push(item.title || item.sourcePath)
      if (item.progress?.sourceKind === 'team') hasTeamRound = true
      if (item.ledgerIssue) hasPendingLedger = true
      const curMs = Date.parse(item.updatedAt || '') || 0
      const baseMs = Date.parse(baseUpdatedMap[item.specId] || '') || 0
      const autoRefreshMs = Number(autoRefreshMap[item.specId] || 0)
      const isOnlyAutoRefresh = autoRefreshMs > 0 && curMs <= autoRefreshMs + 3000
      if (curMs > baseMs && curMs >= latestChangeMs - 2000 && !isOnlyAutoRefresh) {
        anySyncedThisTurn = true
      }
      const curSig = buildSpecProgressSig(item)
      if (item.specId && baseProgressMap[item.specId] && baseProgressMap[item.specId] !== curSig) {
        anySyncedThisTurn = true
      }
    }

    if (anySyncedThisTurn && metadataErrors.length === 0 && !hasPendingLedger) {
      emitResult(host, 'stop', '')
      return
    }

    const parts = []
    if (metadataErrors.length > 0) {
      parts.push(`主规格元数据待修复：${metadataErrors.slice(0, 2).join('；')}`)
    }
    if (hasPendingLedger) {
      parts.push('存在挂起待落盘或异常账本（可检查 `yss workbench ledger-retry`）')
    }
    if (!anySyncedThisTurn) {
      const targetHint = hasTeamRound
        ? '请按需执行 `yss workbench team report` 同步团队进度'
        : '请按需执行 `yss workbench spec-advance` 或 `$yss-spec-progress` 同步客观状态'
      const scopeHint = specNames.length > 0
        ? `关联 Spec「${specNames.slice(0, 2).join('、')}」`
        : `主规格 ${changedSpecFiles.slice(0, 2).join('、')}`
      parts.push(`本轮改动了 ${changedFiles.length} 个文件且 ${scopeHint} 尚未同步进度，${targetHint}（未自动修改工作台状态）`)
    }

    emitResult(host, 'stop', `[YSS Spec 同步提醒] ${parts.join('；')}。`)
    return
  }

  // 3. 工作台离线：仅在本轮新增改动含主 Spec 时给出单次离线提醒
  if (changedSpecFiles.length === 0) {
    emitResult(host, 'stop', '')
    return
  }

  const offlineParts = [`本轮修改了主规格 ${changedSpecFiles.slice(0, 2).join('、')}`]
  if (metadataErrors.length > 0) {
    offlineParts.push(`元数据错误：${metadataErrors.slice(0, 2).join('；')}`)
  }
  offlineParts.push('工作台未运行（离线模式），未核对登记态与待落盘账本；启动 YSS Desktop 并核对目录后可运行 `$yss-spec-progress` 同步')
  emitResult(host, 'stop', `[YSS Spec 离线提醒] ${offlineParts.join('；')}。`)
}

function main() {
  const { host: argHost, event: argEvent } = parseArgs(process.argv.slice(2))
  const rawStdin = readStdinSync()
  const input = parseInputJson(rawStdin)
  const host = detectHost(argHost, input)
  const event = detectEvent(argEvent, input)

  if (isDisabledByEnv()) {
    emitResult(host, event, '')
    return
  }

  if (!event) {
    emitResult(host, event, '')
    return
  }

  const baseCwd = resolveBaseCwd(host, input)
  if (!baseCwd) {
    emitResult(host, event, '')
    return
  }

  const gitRoot = detectGitRoot(baseCwd)
  const repoRoot = gitRoot || baseCwd

  if (event === 'session-start') {
    handleSessionStart(host, repoRoot, gitRoot, input)
  } else if (event === 'post-tool-use') {
    handlePostToolUse(host, repoRoot, input)
  } else if (event === 'stop') {
    handleStop(host, repoRoot, gitRoot, input)
  } else {
    emitResult(host, event, '')
  }
}

try {
  main()
} catch {
  // 严格 fail-open，绝不以非零码阻断宿主
  const { host: argHost } = parseArgs(process.argv.slice(2))
  if (argHost === 'antigravity' || argHost === 'pi') {
    process.stdout.write('{}\n')
  }
}
process.exit(0)
