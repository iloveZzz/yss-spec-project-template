/**
 * YSS Code Review 非阻断生命周期扩展（Pi 1.8+ 原生 Extension）
 *
 * 与 yss-spec-progress 的 pi-spec-hook.js 完全隔离：
 * - 环境变量 YSS_REVIEW_HOOK=off|0|false|disabled 独立控制开关；
 * - 仅在 agent_settled 时调用同目录确定性脚本 `review-hook.mjs --host pi --event stop`（零 LLM 成本、纯只读）；
 * - 严格 fail-open：任何错误、超时或缺失 ocr/git 均静默放行，不阻塞 Pi 交互或工具执行。
 */

import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url))
const DEFAULT_TIMEOUT_MS = 3000
const MIN_TIMEOUT_MS = 500
const MAX_TIMEOUT_MS = 8000
const MAX_STDOUT_BYTES = 128 * 1024

function isDisabledByEnv() {
  const raw = String(process.env.YSS_REVIEW_HOOK || '').trim().toLowerCase()
  return raw === 'off' || raw === '0' || raw === 'false' || raw === 'disabled'
}

function resolveTimeoutMs() {
  const parsed = Number.parseInt(String(process.env.YSS_REVIEW_HOOK_TIMEOUT_MS || ''), 10)
  if (!Number.isFinite(parsed)) return DEFAULT_TIMEOUT_MS
  return Math.max(MIN_TIMEOUT_MS, Math.min(MAX_TIMEOUT_MS, parsed))
}

function resolveReviewHookScript(cwd) {
  const sibling = path.join(SCRIPT_DIR, 'review-hook.mjs')
  if (fs.existsSync(sibling)) return sibling
  if (cwd) {
    const fromCwd = path.join(cwd, '.agents', 'skills', 'code-review', 'scripts', 'review-hook.mjs')
    if (fs.existsSync(fromCwd)) return fromCwd
  }
  return ''
}

function runReviewHook(cwd, signal) {
  return new Promise((resolve) => {
    if (isDisabledByEnv()) {
      resolve('')
      return
    }
    const scriptPath = resolveReviewHookScript(cwd)
    if (!scriptPath) {
      resolve('')
      return
    }

    let settled = false
    let child = null
    let timer = null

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

    const onAbort = () => {
      try {
        child?.kill('SIGKILL')
      } catch {
        // ignore
      }
      finish('')
    }

    if (signal?.aborted) {
      finish('')
      return
    }

    try {
      child = spawn(process.execPath, [scriptPath, '--host', 'pi', '--event', 'stop'], {
        cwd: cwd || process.cwd(),
        stdio: ['ignore', 'pipe', 'ignore'],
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
    }, resolveTimeoutMs())

    if (signal) {
      try {
        signal.addEventListener('abort', onAbort, { once: true })
      } catch {
        // ignore
      }
    }
  })
}

export default function yssCodeReviewHookExtension(pi) {
  if (!pi || typeof pi.on !== 'function') return

  pi.on('agent_settled', async (event, ctx) => {
    try {
      if (event?.aborted) return
      const cwd = ctx?.cwd || process.cwd()
      const msg = await runReviewHook(cwd, ctx?.signal)
      if (!msg) return
      if (ctx?.hasUI && typeof ctx?.ui?.notify === 'function') {
        ctx.ui.notify(msg, 'info')
      } else {
        process.stderr.write(`${msg}\n`)
      }
    } catch {
      // 严格 fail-open
    }
  })
}
