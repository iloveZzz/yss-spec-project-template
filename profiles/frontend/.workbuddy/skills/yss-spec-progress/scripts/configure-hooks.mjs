#!/usr/bin/env node
/**
 * YSS Spec 多宿主非阻断 Hooks 增量配置工具（Claude Code / Codex / Antigravity / Pi）
 *
 * 安全不变量：
 * 1. 目标配置文件语法损坏时，严禁覆写并原样保留文件，明确报告解析位置。
 * 2. 增量合并完整保留用户既有权限、环境变量与其他自定义 Hooks。
 * 3. 重复启用幂等，绝不叠加重复条目。
 * 4. 卸载（--uninstall）仅移除受管条目，不破坏用户原有配置。
 */

import fs from 'node:fs'
import path from 'node:path'

const MARKER = 'yss-spec-progress/scripts/spec-hook.mjs'
const PI_MARKER = 'yss-spec-progress/scripts/pi-spec-hook.js'
const PI_EXTENSION_ENTRY = '../.agents/skills/yss-spec-progress/scripts/pi-spec-hook.js'
const AGY_KEY = 'yss-spec-progress'
const VALID_HOSTS = ['claude', 'codex', 'antigravity', 'pi']

function parseArgs(argv) {
  let host = ''
  let root = process.cwd()
  let uninstall = false
  let dryRun = false
  let json = false
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--host' && i + 1 < argv.length) {
      host = String(argv[++i]).toLowerCase()
    } else if (arg === '--root' && i + 1 < argv.length) {
      root = String(argv[++i])
    } else if (arg === '--uninstall') {
      uninstall = true
    } else if (arg === '--dry-run') {
      dryRun = true
    } else if (arg === '--json') {
      json = true
    } else if (arg === '-h' || arg === '--help') {
      printHelp()
      process.exit(0)
    } else {
      throw new Error(`未知参数：${arg}`)
    }
  }
  const hosts = host === 'all' ? [...VALID_HOSTS] : (VALID_HOSTS.includes(host) ? [host] : [])
  if (hosts.length === 0) {
    throw new Error('请通过 --host 指定 claude、codex、antigravity、pi 或 all')
  }
  return { hosts, root: path.resolve(root), uninstall, dryRun, json }
}

function printHelp() {
  console.log(`用法：
  node .agents/skills/yss-spec-progress/scripts/configure-hooks.mjs --host <claude|codex|antigravity|pi|all> --root <工程目录> [--uninstall] [--dry-run] [--json]`)
}

function locateJsonError(raw, err) {
  const msg = err instanceof Error ? err.message : String(err)
  const posMatch = msg.match(/position\s+(\d+)/i)
  if (posMatch) {
    const pos = Number.parseInt(posMatch[1], 10)
    const before = raw.slice(0, pos)
    const lines = before.split(/\r?\n/)
    const line = lines.length
    const col = lines[lines.length - 1].length + 1
    return `${msg}（约第 ${line} 行第 ${col} 列）`
  }
  return msg
}

function readExistingJson(filePath) {
  if (!fs.existsSync(filePath)) {
    return { existed: false, data: {} }
  }
  const lst = fs.lstatSync(filePath)
  if (lst.isSymbolicLink() || !lst.isFile()) {
    throw new Error(`目标配置路径不是普通文件，拒绝修改：${filePath}`)
  }
  const raw = fs.readFileSync(filePath, 'utf8')
  if (!raw.trim()) {
    return { existed: true, data: {} }
  }
  let parsed
  try {
    parsed = JSON.parse(raw)
  } catch (err) {
    throw new Error(`配置文件 JSON 语法损坏，已原样保留未修改：${filePath} — ${locateJsonError(raw, err)}`)
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error(`配置文件顶层必须是 JSON 对象，已原样保留未修改：${filePath}`)
  }
  return { existed: true, data: parsed }
}

function isManagedHandler(handler) {
  return Boolean(handler && typeof handler === 'object' && typeof handler.command === 'string' && handler.command.includes(MARKER))
}

function buildClaudeOrCodexEntries(host) {
  const cmdPrefix = host === 'claude'
    ? 'node "$CLAUDE_PROJECT_DIR/.agents/skills/yss-spec-progress/scripts/spec-hook.mjs"'
    : 'node .agents/skills/yss-spec-progress/scripts/spec-hook.mjs'
  const postMatcher = host === 'claude' ? 'Edit|Write|MultiEdit' : 'Edit|Write|MultiEdit|apply_patch'
  return {
    SessionStart: {
      matcher: '',
      hooks: [
        {
          type: 'command',
          command: `${cmdPrefix} --host ${host} --event session-start`,
          timeout: 5,
        },
      ],
    },
    PostToolUse: {
      matcher: postMatcher,
      hooks: [
        {
          type: 'command',
          command: `${cmdPrefix} --host ${host} --event post-tool-use`,
          timeout: 5,
        },
      ],
    },
    Stop: {
      matcher: '',
      hooks: [
        {
          type: 'command',
          command: `${cmdPrefix} --host ${host} --event stop`,
          timeout: 5,
        },
      ],
    },
  }
}

function stripManagedFromEventList(list) {
  if (!Array.isArray(list)) return []
  const next = []
  for (const group of list) {
    if (!group || typeof group !== 'object') {
      next.push(group)
      continue
    }
    if (Array.isArray(group.hooks)) {
      const remaining = group.hooks.filter((h) => !isManagedHandler(h))
      if (remaining.length > 0) {
        next.push({ ...group, hooks: remaining })
      }
    } else if (!isManagedHandler(group)) {
      next.push(group)
    }
  }
  return next
}

function applyClaudeOrCodex(data, host, uninstall) {
  const clone = structuredClone(data)
  const hooks = (clone.hooks && typeof clone.hooks === 'object' && !Array.isArray(clone.hooks))
    ? { ...clone.hooks }
    : {}

  const entries = buildClaudeOrCodexEntries(host)
  for (const eventName of ['SessionStart', 'PostToolUse', 'Stop']) {
    const cleaned = stripManagedFromEventList(hooks[eventName])
    if (uninstall) {
      if (cleaned.length > 0) {
        hooks[eventName] = cleaned
      } else {
        delete hooks[eventName]
      }
    } else {
      hooks[eventName] = [...cleaned, entries[eventName]]
    }
  }

  if (Object.keys(hooks).length > 0) {
    clone.hooks = hooks
  } else {
    delete clone.hooks
  }
  return clone
}

function buildAntigravityBlock() {
  return {
    SessionStart: [
      {
        type: 'command',
        command: 'node ./skills/yss-spec-progress/scripts/spec-hook.mjs --host antigravity --event session-start',
        timeout: 5,
      },
    ],
    PostToolUse: [
      {
        matcher: 'write_file|edit_file|write_to_file|replace_file_content|multi_replace_file_content',
        hooks: [
          {
            type: 'command',
            command: 'node ./skills/yss-spec-progress/scripts/spec-hook.mjs --host antigravity --event post-tool-use',
            timeout: 5,
          },
        ],
      },
    ],
    Stop: [
      {
        type: 'command',
        command: 'node ./skills/yss-spec-progress/scripts/spec-hook.mjs --host antigravity --event stop',
        timeout: 5,
      },
    ],
  }
}

function applyAntigravity(data, uninstall) {
  const clone = structuredClone(data)
  if (uninstall) {
    delete clone[AGY_KEY]
  } else {
    clone[AGY_KEY] = buildAntigravityBlock()
  }
  return clone
}

function applyPi(data, uninstall) {
  const clone = structuredClone(data)
  const existing = Array.isArray(clone.extensions) ? clone.extensions : []
  const cleaned = existing.filter((entry) => !(typeof entry === 'string' && entry.includes(PI_MARKER)))
  if (uninstall) {
    if (cleaned.length > 0) {
      clone.extensions = cleaned
    } else if ('extensions' in clone) {
      delete clone.extensions
    }
  } else {
    clone.extensions = [...cleaned, PI_EXTENSION_ENTRY]
  }
  return clone
}

function configPathForHost(root, host) {
  if (host === 'claude') return path.join(root, '.claude', 'settings.json')
  if (host === 'codex') return path.join(root, '.codex', 'hooks.json')
  if (host === 'pi') return path.join(root, '.pi', 'settings.json')
  return path.join(root, '.agents', 'hooks.json')
}

function processHost(root, host, uninstall, dryRun) {
  const target = configPathForHost(root, host)
  const { existed, data } = readExistingJson(target)
  const beforeSerialized = existed ? `${JSON.stringify(data, null, 2)}\n` : ''
  const nextData = host === 'antigravity'
    ? applyAntigravity(data, uninstall)
    : host === 'pi'
      ? applyPi(data, uninstall)
      : applyClaudeOrCodex(data, host, uninstall)
  const afterSerialized = `${JSON.stringify(nextData, null, 2)}\n`
  const changed = !existed || beforeSerialized !== afterSerialized

  if (uninstall && !existed) {
    return { host, path: target, action: 'unchanged', note: '目标配置文件不存在，无需卸载' }
  }

  if (!dryRun && changed) {
    fs.mkdirSync(path.dirname(target), { recursive: true })
    const tmp = `${target}.${process.pid}.tmp`
    fs.writeFileSync(tmp, afterSerialized, 'utf8')
    fs.renameSync(tmp, target)
  }

  const notice = !uninstall && host === 'codex'
    ? '提示：Codex 需信任当前仓库并开启 /hooks；apply_patch 将触发 PostToolUse，其余 Shell 编辑由 Stop 兜底。'
    : !uninstall && host === 'pi'
      ? '提示：Pi 首次在项目目录运行需信任该项目（交互模式按提示信任，或 CLI 传 --approve / -a）才会加载 .pi/settings.json 中的项目扩展。'
      : undefined

  return {
    host,
    path: target,
    action: changed ? (dryRun ? (uninstall ? 'would-uninstall' : 'would-install') : (uninstall ? 'uninstalled' : 'installed')) : 'unchanged',
    ...(notice ? { notice } : {}),
  }
}

function main() {
  const opts = parseArgs(process.argv.slice(2))
  if (!fs.existsSync(opts.root) || !fs.statSync(opts.root).isDirectory()) {
    throw new Error(`工程根目录不存在：${opts.root}`)
  }

  const results = []
  for (const host of opts.hosts) {
    results.push(processHost(opts.root, host, opts.uninstall, opts.dryRun))
  }

  if (opts.json) {
    console.log(JSON.stringify({ status: 'ok', dryRun: opts.dryRun, uninstall: opts.uninstall, results }, null, 2))
  } else {
    for (const r of results) {
      console.log(`[${r.host}] ${r.action}: ${r.path}`)
      if (r.notice) console.log(`  ${r.notice}`)
    }
  }
}

try {
  main()
} catch (err) {
  const message = err instanceof Error ? err.message : String(err)
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify({ status: 'error', error: { message } }, null, 2))
  } else {
    console.error(`错误：${message}`)
  }
  process.exit(1)
}
