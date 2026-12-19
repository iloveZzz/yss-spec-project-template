#!/usr/bin/env node
// Approved post-edit refresh only. Never store the tool payload or emit session reminders.
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const project = fs.realpathSync(fileURLToPath(new URL('../../../../', import.meta.url)))
const limit = 512 * 1024
const timeout = Math.min(8000, Math.max(500, Number(process.env.YSS_HOOK_TIMEOUT_MS) || 2500))
const deadline = Date.now() + timeout

function yss(...args) {
  const left = deadline - Date.now()
  if (left <= 0) return
  const reply = spawnSync(process.env.YSS_BIN || 'yss', ['workbench', ...args, '--json'], {
    cwd: project, encoding: 'utf8', timeout: left, windowsHide: true, maxBuffer: 2 * 1024 * 1024,
  })
  if (reply.status !== 0) return
  const response = JSON.parse(reply.stdout)
  if (response.status === 'ok') return response.result
}

function safeSource(raw, cwd) {
  if (!raw || typeof raw !== 'string' || raw.includes('\0') || raw.split(/[\\/]/).includes('..')) return
  const absolute = path.resolve(cwd, raw)
  const rel = path.relative(project, absolute).split(path.sep).join('/')
  if (!/\.(?:md|markdown)$/i.test(rel) || path.isAbsolute(rel)
    || rel.split('/').some(part => ['..', '.git', '.yss'].includes(part.toLowerCase()))) return
  let current = project
  for (const part of rel.split('/')) {
    current = path.join(current, part)
    const info = fs.lstatSync(current)
    if (info.isSymbolicLink() || (info.isDirectory() && fs.existsSync(path.join(current, '.git')))) return
  }
  if (fs.statSync(current).isFile()) return rel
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


function refresh(input) {
  if (input.error || input.isError || input.tool_response?.is_error) return
  const cwd = input.cwd || input.workspacePaths?.[0] || process.env.CLAUDE_PROJECT_DIR || project
  const files = extractEditedPaths(input).filter(name => /\.(?:md|markdown)$/i.test(name))
  if (!files.length || !yss('spec-reader', '--help')) return
  const refreshed = new Set()
  for (const file of files) {
    try {
      const rel = safeSource(file, cwd)
      if (!rel) continue
      const scan = yss('local-scan', '--root', project, '--spec-path', rel)
      const source = scan?.isSpec ? rel : safeSource(scan?.companionOf, project)
      if (!source || refreshed.has(source)) continue
      refreshed.add(source)
      yss('--if-running', 'register', '--root', project, '--source', source, '--refresh-only')
    } catch {
      // A missing or inaccessible source never blocks another edit.
    }
  }
}

try {
  const event = process.argv.indexOf('--event')
  if (event >= 0 && process.argv[event + 1] === 'post-tool-use' && !process.stdin.isTTY
    && !/^(?:off|false|0|disabled)$/i.test((process.env.YSS_SPEC_HOOK || '').trim())) {
    let size = 0
    const chunks = []
    for await (const chunk of process.stdin) {
      size += chunk.length
      if (size > limit) break
      chunks.push(chunk)
    }
    if (size <= limit) refresh(JSON.parse(Buffer.concat(chunks).toString('utf8')))
  }
} catch {
  // Optional source refresh is silent if the CLI, service or input is unavailable.
}
process.stdout.write('{}\n')
