#!/usr/bin/env node
/**
 * YSS 可视化工作台开发态本地调试与快速验证辅助脚本（零第三方依赖）。
 * - 默认强制要求显式 --data-dir（禁止静默直连正式数据目录）；
 * - 仅连接已核验 realpath 与 HMAC 挑战的 127.0.0.1 本机工作台服务；
 * - 绝不向 stdout/stderr 打印 session.token。
 */
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { readFileSync, realpathSync } from 'node:fs'
import { homedir } from 'node:os'
import { isAbsolute, join, resolve } from 'node:path'
import { parseArgs } from 'node:util'

const SESSION_FILE = 'workbench-node.session.json'
const LOOPBACK_ORIGIN = /^http:\/\/127\.0\.0\.1:([1-9][0-9]{0,4})$/

const HELP = [
  'YSS 工作台开发态实时调试与一键验证工具（仅限本机 127.0.0.1）',
  '',
  '用法:',
  '  node workbench-dev-inspect.mjs <子命令> --data-dir <隔离数据目录绝对路径> [选项]',
  '  （默认拒绝省略 --data-dir 以保护正式数据目录；仅在已获授权时可加 --allow-default-data-dir）',
  '',
  '子命令:',
  '  smoke        一键全链路快检（会话/健康/Canvas/WS/Bot/Pi；传 --ui-origin 同步验证 Vite 代理与跨端口 403 隔离）',
  '  url          铸造一次性 #connect=<grant> 链接（可选 --ui-origin http://127.0.0.1:<端口> --route /specs[...]）',
  '  health       汇总 /api/node-session、/api/system 与 Pi/DSH 宿主探测（可选 --refresh）',
  '  models       查询指定宿主可用模型（--host pi|dsh，可选 --refresh）',
  '  jobs         列出近期作业摘要，快速获取 jobId / conversationId（可选 --limit <条数> --kind <类型>）',
  '  bots         列出助手/频道目录与近期总览（/api/bots 与 /api/bots/overview）',
  '  context      预览助手生效上下文、记忆预算与技能索引（--assistant <id>）',
  '  pi-preview   预览单轮 Pi 扩展加载计划（可选 --sandbox off|required --policy none|readonly_only|full）',
  '  trace        查看指定会话轮次的 Trace 与证据（--conversation <id> --job <jobId>，可选 --diagnosis）',
  '  messages     查看指定会话轮次的模型收发消息（--conversation <id> --job <jobId>）',
  '  cua          查看 CUA / GUI 控制运行时状态（可选 --refresh）',
  '  tail-job     实时跟踪作业 NDJSON 事件流（--job <jobId>，可选 --after <游标>）',
  '  tail-changes 实时跟踪工作台 /api/changes 修订流（可选 --limit <条数>）',
  '  bot-run      经 owner 通道触发 /api/bot-cli/run（--payload-file <json> 或 --stdin；可选 --follow 或 --stream --timeout <秒>）',
  '  bot-stop     中止指定 /api/bot-cli 请求（--request-id <id>）',
].join('\n')

function fail(message, code = 1) {
  process.stderr.write(`[workbench-dev-inspect] ${message}\n`)
  process.exit(code)
}

function errorText(err) {
  return err instanceof Error ? err.message : String(err)
}

function defaultDataDir() {
  if (process.platform === 'darwin') {
    return join(homedir(), 'Library', 'Application Support', 'com.ysstech.yss-workbench')
  }
  if (process.platform === 'win32') {
    const base = process.env.LOCALAPPDATA
    if (!base) fail('无法确定默认工作台目录，请显式传入 --data-dir。')
    return join(base, 'ysstech', 'yss-workbench', 'data')
  }
  const xdg = process.env.XDG_DATA_HOME
  return join(xdg && isAbsolute(xdg) ? xdg : join(homedir(), '.local', 'share'), 'yss-workbench')
}

function validateLoopbackOrigin(raw, label) {
  const value = raw.trim()
  const match = LOOPBACK_ORIGIN.exec(value)
  const port = match ? Number(match[1]) : NaN
  if (!match || !Number.isInteger(port) || port < 1 || port > 65535) {
    fail(`${label} 仅允许本机回环地址（http://127.0.0.1:<端口>），收到：${raw}`)
  }
  return value
}

function sameSecret(actual, expected) {
  if (typeof actual !== 'string' || typeof expected !== 'string') return false
  const a = Buffer.from(actual)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

function proveSession(session, challenge) {
  return createHmac('sha256', session.token)
    .update(JSON.stringify([
      session.protocolVersion,
      session.version,
      session.pid,
      session.origin,
      session.instanceId,
      session.dataDir,
      session.databaseId,
      challenge,
    ]))
    .digest('hex')
}

async function connectSession(dataDir) {
  let canonicalDir
  try {
    canonicalDir = realpathSync(dataDir)
  } catch (err) {
    fail(`数据目录不存在或不可访问（${dataDir}）：${errorText(err)}`)
  }
  const filePath = join(canonicalDir, SESSION_FILE)
  let raw
  try {
    raw = readFileSync(filePath, 'utf8')
  } catch (err) {
    fail(`读取工作台会话文件失败（${filePath}）：${errorText(err)}`)
  }
  let session
  try {
    session = JSON.parse(raw)
  } catch {
    fail(`会话文件不是有效 JSON：${filePath}`)
  }
  if (!session || typeof session !== 'object' || typeof session.origin !== 'string' || typeof session.token !== 'string') {
    fail(`会话文件字段不完整：${filePath}`)
  }
  if (session.dataDir !== canonicalDir) {
    fail(`会话记录归属目录（${session.dataDir ?? '未知'}）与当前目录（${canonicalDir}）不一致，已拒绝连接。`)
  }
  validateLoopbackOrigin(session.origin, 'session.origin')

  const challenge = randomBytes(32).toString('hex')
  let res
  try {
    res = await fetch(`${session.origin}/api/desktop-challenge?challenge=${challenge}`, {
      redirect: 'error',
      signal: AbortSignal.timeout(2000),
    })
  } catch (err) {
    fail(`无法连接工作台服务 ${session.origin}：${errorText(err)}`)
  }
  if (!res.ok) fail(`工作台挑战接口返回异常状态 ${res.status}`)
  const proof = await res.json()
  if (proof?.instanceId !== session.instanceId || !sameSecret(proof?.proof, proveSession(session, challenge))) {
    fail('工作台服务 HMAC 身份验证失败，请确认数据目录与运行中实例匹配。')
  }
  return session
}

async function apiJson(session, path, { method, body, timeoutMs = 15000 } = {}) {
  const actualMethod = method ?? (body === undefined ? 'GET' : 'POST')
  const res = await fetch(session.origin + path, {
    method: actualMethod,
    headers: {
      Authorization: `Bearer ${session.token}`,
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    redirect: 'error',
    signal: AbortSignal.timeout(timeoutMs),
  })
  const text = await res.text()
  let parsed = null
  try {
    parsed = text ? JSON.parse(text) : null
  } catch {
    parsed = { raw: text }
  }
  if (!res.ok) {
    const errMsg = parsed?.error?.message ?? `HTTP ${res.status}`
    const errCode = parsed?.error?.code ?? 'HTTP_ERROR'
    throw new Error(`${actualMethod} ${path} 失败 [${errCode} / ${res.status}]: ${errMsg}`)
  }
  return parsed
}

async function streamNdjson(session, path, { limit, timeoutMs, onEvent, writeStdout = true } = {}) {
  const controller = new AbortController()
  const onSignal = () => controller.abort()
  process.once('SIGINT', onSignal)
  process.once('SIGTERM', onSignal)
  const timer = timeoutMs ? setTimeout(() => controller.abort(), timeoutMs) : null
  let count = 0
  try {
    const res = await fetch(session.origin + path, {
      headers: { Authorization: `Bearer ${session.token}` },
      redirect: 'error',
      signal: controller.signal,
    })
    if (!res.ok || !res.body) {
      throw new Error(`GET ${path} 流式订阅失败：HTTP ${res.status}`)
    }
    const decoder = new TextDecoder()
    let buffer = ''
    for await (const chunk of res.body) {
      buffer += decoder.decode(chunk, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() ?? ''
      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed) continue
        if (writeStdout) process.stdout.write(trimmed + '\n')
        if (onEvent) {
          try { onEvent(JSON.parse(trimmed)) } catch {}
        }
        count += 1
        if (limit && count >= limit) {
          controller.abort()
          return count
        }
      }
    }
    if (buffer.trim()) {
      if (writeStdout) process.stdout.write(buffer.trim() + '\n')
      if (onEvent) {
        try { onEvent(JSON.parse(buffer.trim())) } catch {}
      }
      count += 1
    }
    return count
  } catch (err) {
    if (err?.name !== 'AbortError') {
      throw new Error(`流式读取中断：${errorText(err)}`)
    }
    return count
  } finally {
    if (timer) clearTimeout(timer)
    process.off('SIGINT', onSignal)
    process.off('SIGTERM', onSignal)
  }
}

async function runSmoke(session, uiOrigin) {
  const checks = []
  const runCheck = async (name, fn) => {
    const start = performance.now()
    try {
      const detail = await fn()
      checks.push({ name, ok: true, ms: Math.round(performance.now() - start), detail })
    } catch (err) {
      checks.push({ name, ok: false, ms: Math.round(performance.now() - start), error: errorText(err) })
    }
  }

  await runCheck('node-session', async () => {
    const info = await apiJson(session, '/api/node-session')
    if (info?.runtimeHealth?.status === 'stalled') {
      throw new Error(`服务处于 stalled 状态：${info.runtimeHealth.message ?? ''}`)
    }
    return {
      version: info.version,
      pid: info.pid,
      runtimeHealth: info.runtimeHealth?.status ?? 'unknown',
      capabilities: Array.isArray(info.capabilities) ? info.capabilities.length : 0,
    }
  })

  await runCheck('changes-ndjson', async () => {
    let first = null
    await streamNdjson(session, '/api/changes', {
      limit: 1,
      timeoutMs: 4000,
      writeStdout: false,
      onEvent: ev => { first = ev },
    })
    if (!first || typeof first.revision !== 'number') throw new Error('未收到 /api/changes 首条修订帧')
    return { revision: first.revision, changeSequence: first.changeSequence ?? null }
  })

  let exchangedViewToken = null
  const targetOrigin = uiOrigin ?? session.origin

  await runCheck(uiOrigin ? 'vite-proxy-local-view-open' : 'local-view-open', async () => {
    const { grant } = await apiJson(session, '/api/local-view/grant', { body: {} })
    if (uiOrigin) {
      const decoyPort = uiOrigin.endsWith(':9999') ? 9998 : 9999
      const crossRes = await fetch(`${uiOrigin}/api/local-view/open`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: `http://127.0.0.1:${decoyPort}` },
        body: JSON.stringify({ grant }),
        redirect: 'error',
        signal: AbortSignal.timeout(5000),
      })
      if (crossRes.status !== 403) {
        throw new Error(`跨端口回环 Origin 未被拒绝（期望 403，实际 ${crossRes.status}）`)
      }
    }
    const openRes = await fetch(`${targetOrigin}/api/local-view/open`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: targetOrigin },
      body: JSON.stringify({ grant }),
      redirect: 'error',
      signal: AbortSignal.timeout(5000),
    })
    if (!openRes.ok) throw new Error(`POST /api/local-view/open 返回 ${openRes.status}`)
    const opened = await openRes.json()
    if (typeof opened?.token !== 'string' || !/^[0-9a-f]{64}$/.test(opened.token)) {
      throw new Error('换取的视图令牌格式无效')
    }
    exchangedViewToken = opened.token
    return { origin: targetOrigin, crossPortGuard403: Boolean(uiOrigin) }
  })

  await runCheck('bot-canvas-sandbox', async () => {
    const res = await fetch(`${targetOrigin}/bot-canvas-sandbox?mount=0123456789abcdef`, {
      redirect: 'error',
      signal: AbortSignal.timeout(5000),
    })
    const html = await res.text()
    if (!res.ok || !html.includes('YSS Canvas Sandbox')) {
      throw new Error(`/bot-canvas-sandbox 响应异常（status=${res.status}）`)
    }
    return { status: res.status }
  })

  await runCheck('changes-websocket', async () => {
    // Undici's global WebSocket omits Origin by default, so for same-origin backend/proxy probe we verify via direct backend WS or Node ws if available.
    const wsProbeOrigin = session.origin
    const wsToken = exchangedViewToken ?? session.token
    // Direct loopback WS check via raw HTTP Upgrade ensures strict Origin header matches targetOrigin (works identically for Vite proxy and direct backend!).
    const target = new URL(targetOrigin)
    const { createConnection } = await import('node:net')
    const { createHash } = await import('node:crypto')
    return await new Promise((resolveWs, rejectWs) => {
      const key = randomBytes(16).toString('base64')
      const expectedAccept = createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')
      const socket = createConnection({ host: target.hostname, port: Number(target.port) })
      const timer = setTimeout(() => {
        socket.destroy()
        rejectWs(new Error(`WS 升级超时（${targetOrigin}/api/changes/ws）`))
      }, 5000)
      let headersDone = false
      let headerBuf = Buffer.alloc(0)
      socket.on('connect', () => {
        socket.write([
          'GET /api/changes/ws HTTP/1.1',
          `Host: ${target.host}`,
          'Upgrade: websocket',
          'Connection: Upgrade',
          `Origin: ${targetOrigin}`,
          `Sec-WebSocket-Key: ${key}`,
          'Sec-WebSocket-Version: 13',
          '',
          '',
        ].join('\r\n'))
      })
      socket.on('data', chunk => {
        if (!headersDone) {
          headerBuf = Buffer.concat([headerBuf, chunk])
          const sep = headerBuf.indexOf('\r\n\r\n')
          if (sep === -1) return
          headersDone = true
          const head = headerBuf.subarray(0, sep).toString('utf8')
          if (!head.startsWith('HTTP/1.1 101') || !head.toLowerCase().includes(`sec-websocket-accept: ${expectedAccept.toLowerCase()}`)) {
            clearTimeout(timer)
            socket.destroy()
            rejectWs(new Error(`WS 握手失败：${head.split('\r\n')[0]}`))
            return
          }
          // Send masked client text frame containing auth token
          const payload = Buffer.from(wsToken, 'utf8')
          const mask = randomBytes(4)
          const masked = Buffer.alloc(payload.length)
          for (let i = 0; i < payload.length; i += 1) masked[i] = payload[i] ^ mask[i % 4]
          const frame = Buffer.concat([Buffer.from([0x81, 0x80 | payload.length]), mask, masked])
          socket.write(frame)
          const rest = headerBuf.subarray(sep + 4)
          if (rest.length > 0 && rest.toString('utf8').includes('revision')) {
            clearTimeout(timer)
            socket.end()
            resolveWs({ origin: targetOrigin, wsUpgraded: true, backend: wsProbeOrigin })
          }
          return
        }
        if (chunk.toString('utf8').includes('revision')) {
          clearTimeout(timer)
          socket.end()
          resolveWs({ origin: targetOrigin, wsUpgraded: true })
        }
      })
      socket.on('error', err => {
        clearTimeout(timer)
        rejectWs(err)
      })
    })
  })

  await runCheck('bots-and-pi-runtime', async () => {
    const [catalog, pi, preview] = await Promise.all([
      apiJson(session, '/api/bots'),
      apiJson(session, '/api/agent/runtime?host=pi', { timeoutMs: 20000 }),
      apiJson(session, '/api/runtime/pi/extensions/preview-turn'),
    ])
    return {
      assistants: Array.isArray(catalog?.assistants) ? catalog.assistants.length : 0,
      channels: Array.isArray(catalog?.channels) ? catalog.channels.length : 0,
      piAvailable: Boolean(pi?.available),
      piVersion: pi?.version ?? null,
      loadedExtensions: Array.isArray(preview?.loaded) ? preview.loaded.length : 0,
    }
  })

  const ok = checks.every(c => c.ok)
  out({
    ok,
    backendOrigin: session.origin,
    uiOrigin: uiOrigin ?? null,
    dataDir: session.dataDir,
    checks,
  })
  if (!ok) process.exitCode = 1
}

function summarizeTrace(trace) {
  if (!trace || typeof trace !== 'object') return null
  const steps = Array.isArray(trace.steps) ? trace.steps : []
  const toolSteps = steps.filter(s => s?.kind === 'tool' || s?.toolName)
  const policyDenials = steps
    .filter(s => s?.policyDenied || s?.redlineCode || s?.errorCode)
    .map(s => ({
      tool: s.toolName ?? s.title ?? null,
      code: s.redlineCode ?? s.errorCode ?? null,
      summary: s.errorSummary ?? s.summary ?? null,
    }))
    .filter(item => item.code || item.summary)
  return {
    status: trace.status ?? null,
    host: trace.host ?? trace.hostLabel ?? null,
    model: trace.model ?? null,
    durationMs: trace.durationMs ?? null,
    stepCount: steps.length,
    toolCallCount: toolSteps.length,
    usage: trace.usage ?? null,
    policyDenials,
    errorSummary: trace.errorSummary ?? null,
  }
}

async function readStdinText() {
  const chunks = []
  for await (const chunk of process.stdin) chunks.push(Buffer.from(chunk))
  return Buffer.concat(chunks).toString('utf8')
}

function out(value) {
  process.stdout.write(JSON.stringify(value, null, 2) + '\n')
}

function parsePositiveInt(raw, label) {
  const value = Number.parseInt(raw, 10)
  if (!Number.isInteger(value) || value <= 0) fail(`${label} 必须为正整数。`)
  return value
}

async function main() {
  const [command = '--help', ...rest] = process.argv.slice(2)
  if (command === '--help' || command === '-h' || command === 'help') {
    process.stdout.write(HELP + '\n')
    return
  }

  const { values } = parseArgs({
    args: rest,
    options: {
      'data-dir': { type: 'string' },
      'allow-default-data-dir': { type: 'boolean' },
      'ui-origin': { type: 'string' },
      route: { type: 'string' },
      refresh: { type: 'boolean' },
      host: { type: 'string' },
      kind: { type: 'string' },
      assistant: { type: 'string' },
      conversation: { type: 'string' },
      job: { type: 'string' },
      diagnosis: { type: 'boolean' },
      sandbox: { type: 'string' },
      policy: { type: 'string' },
      after: { type: 'string' },
      limit: { type: 'string' },
      'payload-file': { type: 'string' },
      stdin: { type: 'boolean' },
      follow: { type: 'boolean' },
      stream: { type: 'boolean' },
      timeout: { type: 'string' },
      'request-id': { type: 'string' },
      help: { type: 'boolean' },
    },
  })

  if (values.help) {
    process.stdout.write(HELP + '\n')
    return
  }

  const rawDir = values['data-dir']
  if (rawDir === undefined && !values['allow-default-data-dir']) {
    fail('为避免误连正式工作台，请显式传入 --data-dir <隔离数据目录绝对路径>（确需连接默认目录时请附加 --allow-default-data-dir）。')
  }
  if (rawDir !== undefined && !isAbsolute(rawDir)) {
    fail('--data-dir 必须为绝对路径。')
  }
  const dataDir = resolve(rawDir ?? defaultDataDir())
  const session = await connectSession(dataDir)
  const refreshQs = values.refresh ? '?refresh=1' : ''

  switch (command) {
    case 'smoke': {
      const uiOrigin = values['ui-origin'] ? validateLoopbackOrigin(values['ui-origin'], '--ui-origin') : undefined
      await runSmoke(session, uiOrigin)
      return
    }
    case 'url': {
      const uiOrigin = values['ui-origin'] ? validateLoopbackOrigin(values['ui-origin'], '--ui-origin') : undefined
      const { grant } = await apiJson(session, '/api/local-view/grant', {
        body: values.route ? { route: values.route } : {},
      })
      const baseOrigin = uiOrigin ?? session.origin
      out({
        backendOrigin: session.origin,
        uiOrigin: baseOrigin,
        url: `${baseOrigin}/#connect=${grant}`,
        instanceId: session.instanceId,
        pid: session.pid,
        dataDir: session.dataDir,
      })
      return
    }
    case 'health': {
      const [nodeSession, system, pi, dsh] = await Promise.all([
        apiJson(session, '/api/node-session'),
        apiJson(session, `/api/system${refreshQs}`, { timeoutMs: 25000 }).catch(err => ({ error: errorText(err) })),
        apiJson(session, `/api/agent/runtime?host=pi${values.refresh ? '&refresh=1' : ''}`, { timeoutMs: 25000 }).catch(err => ({ error: errorText(err) })),
        apiJson(session, `/api/agent/runtime?host=dsh${values.refresh ? '&refresh=1' : ''}`, { timeoutMs: 25000 }).catch(err => ({ error: errorText(err) })),
      ])
      out({
        nodeSession,
        runtimeHealth: system?.runtimeHealth ?? nodeSession?.runtimeHealth ?? null,
        tools: system?.tools ?? null,
        storage: system?.storage ?? null,
        runtimes: { pi, dsh },
      })
      return
    }
    case 'models': {
      const host = values.host ?? 'pi'
      const qs = new URLSearchParams({ host })
      if (values.refresh) qs.set('refresh', '1')
      out(await apiJson(session, `/api/agent/models?${qs}`, { timeoutMs: 25000 }))
      return
    }
    case 'jobs': {
      const limit = values.limit ? parsePositiveInt(values.limit, '--limit') : 15
      const rawJobs = await apiJson(session, '/api/jobs')
      const list = Array.isArray(rawJobs) ? rawJobs : (Array.isArray(rawJobs?.items) ? rawJobs.items : [])
      const filtered = values.kind ? list.filter(job => job?.kind === values.kind) : list
      const items = filtered.slice(0, limit).map(job => ({
        id: job?.id ?? null,
        kind: job?.kind ?? null,
        status: job?.status ?? null,
        title: job?.title ?? null,
        agentHost: job?.agentHost ?? null,
        piPhase: job?.piPhase ?? null,
        conversationId: job?.bot?.conversationId ?? null,
        updatedAt: job?.updatedAt ?? null,
        error: job?.error ? { code: job.error.code, message: job.error.message } : null,
      }))
      out({ total: filtered.length, shown: items.length, items })
      return
    }
    case 'bots': {
      const [catalog, overview] = await Promise.all([
        apiJson(session, '/api/bots'),
        apiJson(session, '/api/bots/overview'),
      ])
      out({ catalog, overview })
      return
    }
    case 'context': {
      if (!values.assistant) fail('context 子命令需要 --assistant <assistantId>。')
      const id = encodeURIComponent(values.assistant)
      const [configuration, effectiveContext] = await Promise.all([
        apiJson(session, `/api/bots/assistants/${id}/configuration`),
        apiJson(session, `/api/bots/assistants/${id}/effective-context`).catch(err => ({ error: errorText(err) })),
      ])
      out({ configuration, effectiveContext })
      return
    }
    case 'pi-preview': {
      const qs = new URLSearchParams()
      if (values.sandbox) qs.set('sandboxMode', values.sandbox)
      if (values.policy) qs.set('extensionPolicy', values.policy)
      const suffix = qs.toString() ? `?${qs}` : ''
      const [piRuntime, turnPlan] = await Promise.all([
        apiJson(session, '/api/runtime/pi'),
        apiJson(session, `/api/runtime/pi/extensions/preview-turn${suffix}`),
      ])
      out({ piRuntime, turnPlan })
      return
    }
    case 'trace': {
      if (!values.conversation || !values.job) {
        fail('trace 子命令需要 --conversation <conversationId> 与 --job <jobId>。')
      }
      const cid = encodeURIComponent(values.conversation)
      const jid = encodeURIComponent(values.job)
      const [trace, evidence, diagnosisFacts] = await Promise.all([
        apiJson(session, `/api/bots/${cid}/rounds/${jid}/trace`),
        apiJson(session, `/api/bots/${cid}/rounds/${jid}/evidence`).catch(err => ({ error: errorText(err) })),
        values.diagnosis
          ? apiJson(session, `/api/bots/${cid}/rounds/${jid}/trace/diagnosis`).catch(err => ({ error: errorText(err) }))
          : Promise.resolve(undefined),
      ])
      out({
        trace,
        evidence,
        ...(values.diagnosis ? { diagnosisFacts } : {}),
      })
      return
    }
    case 'messages': {
      if (!values.conversation || !values.job) {
        fail('messages 子命令需要 --conversation <conversationId> 与 --job <jobId>。')
      }
      const cid = encodeURIComponent(values.conversation)
      const jid = encodeURIComponent(values.job)
      out(await apiJson(session, `/api/bots/${cid}/rounds/${jid}/messages`, { timeoutMs: 25000 }))
      return
    }
    case 'cua': {
      out(await apiJson(session, `/api/runtime/cua${refreshQs}`, { timeoutMs: 15000 }))
      return
    }
    case 'tail-job': {
      if (!values.job) fail('tail-job 子命令需要 --job <jobId>。')
      const after = values.after ? `?after=${encodeURIComponent(values.after)}` : ''
      await streamNdjson(session, `/api/jobs/${encodeURIComponent(values.job)}/events${after}`)
      return
    }
    case 'tail-changes': {
      const limit = values.limit ? parsePositiveInt(values.limit, '--limit') : undefined
      await streamNdjson(session, '/api/changes', { limit })
      return
    }
    case 'bot-run': {
      if (!values['payload-file'] && !values.stdin) {
        fail('bot-run 子命令需要 --payload-file <json> 或 --stdin。')
      }
      const text = values['payload-file']
        ? readFileSync(resolve(values['payload-file']), 'utf8')
        : await readStdinText()
      let payload
      try {
        payload = JSON.parse(text)
      } catch {
        fail('bot-run 输入不是有效 JSON。')
      }
      const accepted = await apiJson(session, '/api/bot-cli/run', { body: payload, timeoutMs: 30000 })
      const wantStream = Boolean(values.stream)
      const wantFollow = Boolean(values.follow) || wantStream
      if (!wantFollow || !accepted?.requestId) {
        out(accepted)
        return
      }
      const timeoutSec = values.timeout ? parsePositiveInt(values.timeout, '--timeout') : 300
      const deadline = Date.now() + timeoutSec * 1000
      const reqId = encodeURIComponent(String(accepted.requestId))
      let interrupted = false
      const onSig = () => { interrupted = true }
      process.once('SIGINT', onSig)
      process.once('SIGTERM', onSig)
      let latest = accepted
      let followStoppedReason = null
      let streamedEvents = 0

      try {
        if (wantStream && accepted.jobId) {
          process.stderr.write(`[bot-run] 开始实时流式追踪 jobId=${accepted.jobId} conversationId=${accepted.conversationId ?? 'null'}\n`)
          streamedEvents = await streamNdjson(session, `/api/jobs/${encodeURIComponent(String(accepted.jobId))}/events`, {
            timeoutMs: Math.max(1000, deadline - Date.now()),
            writeStdout: false,
            onEvent: ev => {
              const summary = typeof ev?.payload === 'string'
                ? ev.payload.slice(0, 120)
                : (ev?.payload?.delta ?? ev?.payload?.message ?? ev?.payload?.toolName ?? ev?.payload?.phase ?? '')
              process.stderr.write(`[job:${ev?.id ?? '?'}] ${ev?.kind ?? 'event'}${summary ? ` ${String(summary).replace(/\s+/g, ' ').slice(0, 140)}` : ''}\n`)
            },
          })
          latest = await apiJson(session, `/api/bot-cli/requests/${reqId}`)
        } else {
          for (;;) {
            latest = await apiJson(session, `/api/bot-cli/requests/${reqId}`)
            process.stderr.write(
              `[bot-run] requestId=${accepted.requestId} receiptState=${latest?.receiptState ?? 'unknown'} jobStatus=${latest?.jobStatus ?? 'null'} terminal=${Boolean(latest?.terminal)}\n`,
            )
            if (latest?.terminal === true || latest?.receiptState === 'notAccepted' || latest?.receiptState === 'unknown') {
              break
            }
            if (latest?.jobStatus === 'waitingInput') {
              followStoppedReason = 'waitingInput'
              process.stderr.write(
                `[bot-run] 作业进入 waitingInput（${latest?.waitingKind ?? 'pending_input'}）：${latest?.waitingHint ?? '请在工作台界面完成答复或接管'}\n`,
              )
              break
            }
            if (interrupted) {
              followStoppedReason = 'interrupted'
              break
            }
            if (Date.now() >= deadline) {
              followStoppedReason = 'timeout'
              break
            }
            await new Promise(r => setTimeout(r, 1000))
          }
        }
      } finally {
        process.off('SIGINT', onSig)
        process.off('SIGTERM', onSig)
      }

      const result = latest?.terminal === true
        ? await apiJson(session, `/api/bot-cli/requests/${reqId}/result`).catch(err => ({ error: errorText(err) }))
        : null
      const traceSummary = (latest?.conversationId && latest?.jobId)
        ? await apiJson(session, `/api/bots/${encodeURIComponent(latest.conversationId)}/rounds/${encodeURIComponent(latest.jobId)}/trace`)
          .then(summarizeTrace)
          .catch(() => null)
        : null

      out({
        accepted,
        status: latest,
        ...(wantStream ? { streamedEvents } : {}),
        ...(followStoppedReason ? { followStoppedReason } : {}),
        traceSummary,
        result,
      })
      return
    }
    case 'bot-stop': {
      if (!values['request-id']) fail('bot-stop 子命令需要 --request-id <id>。')
      out(await apiJson(session, `/api/bot-cli/requests/${encodeURIComponent(values['request-id'])}/stop`, { body: {} }))
      return
    }
    default:
      fail(`未知子命令：${command}。运行 --help 查看可用子命令。`)
  }
}

void main().catch(err => {
  fail(errorText(err))
})
