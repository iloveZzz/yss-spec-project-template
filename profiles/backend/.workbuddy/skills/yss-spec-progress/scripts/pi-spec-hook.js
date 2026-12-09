/**
 * YSS Spec 非阻断三点生命周期扩展（Pi 1.8+ 原生 Extension）
 *
 * 通过调用同目录确定性脚本 `spec-hook.mjs --host pi` 复用全部业务规则：
 * - session_start / before_agent_start：记录初始基线并一次性注入紧凑 Spec 摘要（不冷启动工作台）
 * - tool_result（edit / write）：非 .md 零开销跳过；附属稿免疫；主 Spec 非阻断校验与在线静默刷新
 * - agent_settled：单次非阻断未同步提醒（绝不触发新回合、绝不调用 yss-spec-autopilot、绝不改阶段或 confirm-content）
 * - 严格 fail-open：任何错误、超时、缺失 CLI 均静默放行，不阻塞 Pi 交互或工具执行
 */

import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url))
const DEFAULT_TIMEOUT_MS = 2500
const MIN_TIMEOUT_MS = 500
const MAX_TIMEOUT_MS = 8000
const MAX_STDOUT_BYTES = 256 * 1024

let sessionSeq = 0

function isDisabledByEnv() {
  const raw = String(process.env.YSS_SPEC_HOOK || '').trim().toLowerCase()
  return raw === 'off' || raw === '0' || raw === 'false' || raw === 'disabled'
}

function resolveTimeoutMs() {
  const parsed = Number.parseInt(String(process.env.YSS_HOOK_TIMEOUT_MS || ''), 10)
  if (!Number.isFinite(parsed)) return DEFAULT_TIMEOUT_MS
  return Math.max(MIN_TIMEOUT_MS, Math.min(MAX_TIMEOUT_MS, parsed))
}

function resolveSpecHookScript(cwd) {
  const sibling = path.join(SCRIPT_DIR, 'spec-hook.mjs')
  if (fs.existsSync(sibling)) return sibling
  if (cwd) {
    const fromCwd = path.join(cwd, '.agents', 'skills', 'yss-spec-progress', 'scripts', 'spec-hook.mjs')
    if (fs.existsSync(fromCwd)) return fromCwd
  }
  return ''
}

function isMarkdownPath(rawPath) {
  const lower = String(rawPath || '').trim().replace(/\\/g, '/').toLowerCase()
  return lower.endsWith('.md') || lower.endsWith('.markdown')
}

function runSpecHook(eventName, payload, cwd, signal) {
  return new Promise((resolve) => {
    if (isDisabledByEnv()) {
      resolve('')
      return
    }
    const scriptPath = resolveSpecHookScript(cwd)
    if (!scriptPath) {
      resolve('')
      return
    }

    let settled = false
    let child = null
    let timer = null

    const onAbort = () => {
      try {
        child?.kill('SIGKILL')
      } catch {
        // ignore
      }
      finish('')
    }

    const finish = (msg) => {
      if (settled) return
      settled = true
      if (timer) clearTimeout(timer)
      if (signal) {
        try {
          signal.removeEventListener('abort', onAbort)
        } catch {
          // ignore
        }
      }
      resolve(msg)
    }

    if (signal?.aborted) {
      finish('')
      return
    }

    try {
      child = spawn(process.execPath, [scriptPath, '--host', 'pi', '--event', eventName], {
        cwd: cwd || process.cwd(),
        stdio: ['pipe', 'pipe', 'ignore'],
        windowsHide: true,
      })
    } catch {
      finish('')
      return
    }

    let stdout = ''
    child.stdout?.on('data', (chunk) => {
      if (stdout.length < MAX_STDOUT_BYTES) {
        stdout += chunk.toString('utf8')
      }
    })
    child.on('error', () => finish(''))
    child.on('close', () => {
      try {
        const trimmed = stdout.trim()
        if (!trimmed) {
          finish('')
          return
        }
        const parsed = JSON.parse(trimmed)
        finish(typeof parsed?.message === 'string' ? parsed.message.trim() : '')
      } catch {
        finish('')
      }
    })

    timer = setTimeout(() => {
      try {
        child?.kill('SIGKILL')
      } catch {
        // ignore
      }
      finish('')
    }, resolveTimeoutMs() + 1000)

    if (signal) {
      signal.addEventListener('abort', onAbort, { once: true })
    }

    try {
      child.stdin?.end(JSON.stringify(payload || {}))
    } catch {
      // ignore broken pipe
    }
  })
}

export default function yssSpecProgressExtension(pi) {
  let sessionId = ''
  let pendingSessionSummary = ''
  let injectedSessionSummary = false

  pi.on('session_start', async (_event, ctx) => {
    try {
      pendingSessionSummary = ''
      injectedSessionSummary = false
      const cwd = ctx?.cwd || process.cwd()
      const mgrId = typeof ctx?.sessionManager?.getSessionId === 'function'
        ? ctx.sessionManager.getSessionId()
        : (typeof ctx?.sessionManager?.getSessionFile === 'function' ? ctx.sessionManager.getSessionFile() : '')
      sessionId = String(mgrId || `pi-${process.pid}-${++sessionSeq}`)

      const msg = await runSpecHook('session-start', { cwd, session_id: sessionId }, cwd)
      if (!msg) return
      pendingSessionSummary = msg
      if (ctx?.hasUI && typeof ctx?.ui?.notify === 'function') {
        const lines = msg.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
        const toast = lines.length >= 2
          ? `${lines[0]} ${lines[1].replace(/^-\s*/, '')}`
          : (lines[0] || msg)
        ctx.ui.notify(toast.length > 160 ? `${toast.slice(0, 157)}...` : toast, 'info')
      }
    } catch {
      // fail-open
    }
  })

  pi.on('before_agent_start', async (event) => {
    try {
      if (!pendingSessionSummary || injectedSessionSummary) return
      if (event?.messageType === 'custom') return
      injectedSessionSummary = true
      return {
        message: {
          customType: 'yss-spec-progress',
          content: pendingSessionSummary,
          display: false,
        },
      }
    } catch {
      // fail-open
    }
  })

  pi.on('tool_result', async (event, ctx) => {
    try {
      if (event?.isError) return
      const toolName = String(event?.toolName || '').toLowerCase()
      if (toolName !== 'edit' && toolName !== 'write') return

      const input = event?.input && typeof event.input === 'object' ? event.input : {}
      const rawPath = String(input.path || input.file_path || input.filePath || '').trim()
      if (!rawPath || !isMarkdownPath(rawPath)) return

      const cwd = ctx?.cwd || process.cwd()
      const msg = await runSpecHook(
        'post-tool-use',
        {
          cwd,
          session_id: sessionId || `pi-${process.pid}`,
          tool_name: event.toolName,
          tool_input: input,
        },
        cwd,
        ctx?.signal,
      )
      if (!msg) return

      if (ctx?.hasUI && typeof ctx?.ui?.notify === 'function') {
        ctx.ui.notify(msg, 'warning')
      }

      const existing = Array.isArray(event.content) ? event.content : []
      const patch = {
        content: [...existing, { type: 'text', text: `\n\n${msg}` }],
      }
      if (event.structuredContent !== undefined) {
        patch.structuredContent = event.structuredContent
      }
      return patch
    } catch {
      // fail-open
    }
  })

  pi.on('agent_settled', async (event, ctx) => {
    try {
      if (event?.aborted) return
      const cwd = ctx?.cwd || process.cwd()
      const msg = await runSpecHook(
        'stop',
        {
          cwd,
          session_id: sessionId || `pi-${process.pid}`,
        },
        cwd,
      )
      if (!msg) return

      // 绝不触发新回合，仅做单次非阻断提示
      if (ctx?.hasUI && typeof ctx?.ui?.notify === 'function') {
        ctx.ui.notify(msg, 'info')
      } else {
        process.stderr.write(`[yss-spec-hook] ${msg}\n`)
      }
      if (typeof pi.appendEntry === 'function') {
        pi.appendEntry('yss-spec-progress-stop', {
          message: msg,
          timestamp: new Date().toISOString(),
        })
      }
    } catch {
      // fail-open
    }
  })

  pi.on('session_shutdown', async () => {
    sessionId = ''
    pendingSessionSummary = ''
    injectedSessionSummary = false
  })
}
