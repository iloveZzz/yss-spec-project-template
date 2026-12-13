#!/usr/bin/env node
/**
 * YSS 可视化工作台三层热部署开发编排器（零第三方依赖）。
 * - 前端 ui/src/**：Vite HMR 秒级热更新（或 --mode static 走 vite build --watch）；
 * - 后端 workbench-node/src/**：监听 tsc --watch 零错误完成 → 优雅停止旧 serve 等锁释放 → 同端口重启并自动打印新登录链接；
 * - 桌面壳 desktop.ts / entrypoints/desktop/** / *-preload.cts：--electron 开启时仅热重启未打包 Electron；
 * - 全程仅绑定 127.0.0.1，数据目录强制位于 Git 工作树之外，不向状态文件写入任何会话令牌或授权码。
 */
import { spawn } from 'node:child_process'
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import {
  copyFileSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync,
  realpathSync, statSync, writeFileSync,
} from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { dirname, isAbsolute, join, relative, resolve } from 'node:path'
import { parseArgs } from 'node:util'

const SESSION_FILE = 'workbench-node.session.json'
const LOCK_FILES = new Set([SESSION_FILE, 'lock', 'workbench.lock'])
const HELP = [
  'YSS 可视化工作台一键热部署开发编排器（仅限本机 127.0.0.1）',
  '',
  '用法:',
  '  node workbench-dev-runner.mjs [选项]',
  '',
  '选项:',
  '  --repo <路径>             yss-cli 仓库根目录（默认优先当前目录，其次 ~/Projects/yss-cli）',
  '  --data-dir <绝对路径>     隔离工作台数据目录，必须位于 Git 工作树外（默认 <tmpdir>/yss-wb-dev/default/data）',
  '  --seed-from <绝对路径>    首次启动前从已停机的源数据目录安全复制隔离副本（自动剔除锁与会话文件）',
  '  --force-reseed            配合 --seed-from 覆盖已有开发数据目录（仅允许针对非默认正式目录）',
  '  --backend-port <端口>     工作台后端监听端口（默认 14510）',
  '  --ui-port <端口>          Vite HMR 监听端口（默认 5173）',
  '  --mode <hmr|static>       前端热更新模式：hmr（Vite 代理热更新，默认）或 static（vite build --watch）',
  '  --inspect-port <端口>     可选为后端 Node.js 启用 --inspect=127.0.0.1:<端口>',
  '  --electron                同时拉起未打包 Electron 桌面并按需热重启桌面壳',
  '  --devtools                配合 --electron 自动弹出 DevTools',
  '  --no-tsc-watch            仅调试前端页面时跳过后端 tsc --watch',
  '  --state-file <路径>       状态 JSON 输出路径（不含令牌，默认 <data-dir 上级>/dev-state.json）',
  '  --help                    显示帮助',
  '',
  '交互终端热键（TTY 模式）:',
  '  r  手动热重启后端 serve        u  立即铸造新登录链接',
  '  e  启动/重启 Electron 窗口     s  打印运行状态        q  优雅停止全部进程',
].join('\n')

function log(tag, message) {
  const ts = new Date().toTimeString().slice(0, 8)
  process.stdout.write(`[${ts}] [${tag}] ${message}\n`)
}

function fail(message, code = 1) {
  process.stderr.write(`[workbench-dev-runner] ${message}\n`)
  process.exit(code)
}

function parsePort(raw, label, fallback) {
  const text = raw ?? String(fallback)
  const port = Number(text)
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    fail(`${label} 必须为 1 到 65535 的整数，收到：${text}`)
  }
  return port
}

function defaultProductionDataDir() {
  if (process.platform === 'darwin') {
    return join(homedir(), 'Library', 'Application Support', 'com.ysstech.yss-workbench')
  }
  if (process.platform === 'win32' && process.env.LOCALAPPDATA) {
    return join(process.env.LOCALAPPDATA, 'ysstech', 'yss-workbench', 'data')
  }
  const xdg = process.env.XDG_DATA_HOME
  return join(xdg && isAbsolute(xdg) ? xdg : join(homedir(), '.local', 'share'), 'yss-workbench')
}

function isInsideGitWorktree(targetPath) {
  let cursor = resolve(targetPath)
  while (true) {
    if (existsSync(join(cursor, '.git')) || existsSync(join(cursor, '.gitmodules'))) {
      return cursor
    }
    const parent = dirname(cursor)
    if (parent === cursor) return null
    cursor = parent
  }
}

function resolveRepo(requested) {
  const candidates = requested
    ? [resolve(requested)]
    : [process.cwd(), join(homedir(), 'Projects', 'yss-cli')]
  for (const dir of candidates) {
    if (existsSync(join(dir, 'workbench-node', 'package.json')) && existsSync(join(dir, 'ui', 'package.json'))) {
      return realpathSync(dir)
    }
  }
  fail(`未找到有效的 yss-cli 仓库（需包含 workbench-node/package.json 与 ui/package.json），请用 --repo 指定。`)
}

function binPath(pkgDir, name) {
  const ext = process.platform === 'win32' ? '.cmd' : ''
  const local = join(pkgDir, 'node_modules', '.bin', name + ext)
  if (!existsSync(local)) {
    fail(`缺少依赖可执行文件 ${local}，请先在仓库执行 pnpm --dir ${pkgDir} install --frozen-lockfile。`)
  }
  return local
}

function sameSecret(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false
  const ba = Buffer.from(a)
  const bb = Buffer.from(b)
  return ba.length === bb.length && timingSafeEqual(ba, bb)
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

async function isSessionAlive(dir) {
  const file = join(dir, SESSION_FILE)
  if (!existsSync(file)) return false
  try {
    const session = JSON.parse(readFileSync(file, 'utf8'))
    if (typeof session?.origin !== 'string' || typeof session?.token !== 'string') return false
    const challenge = randomBytes(16).toString('hex')
    const res = await fetch(`${session.origin}/api/desktop-challenge?challenge=${challenge}`, {
      redirect: 'error',
      signal: AbortSignal.timeout(1200),
    })
    if (!res.ok) return false
    const proof = await res.json()
    return proof?.instanceId === session.instanceId && sameSecret(proof?.proof, proveSession(session, challenge))
  } catch {
    return false
  }
}

async function seedDataDir(sourceRaw, targetDir, forceReseed) {
  if (!isAbsolute(sourceRaw)) fail('--seed-from 必须为绝对路径。')
  if (!existsSync(sourceRaw) || !statSync(sourceRaw).isDirectory()) {
    fail(`--seed-from 目录不存在：${sourceRaw}`)
  }
  const sourceDir = realpathSync(sourceRaw)
  if (resolve(targetDir) === sourceDir) {
    fail('--seed-from 不能与 --data-dir 相同。')
  }
  const prodDir = resolve(defaultProductionDataDir())
  if (resolve(targetDir) === prodDir) {
    fail('禁止将 --data-dir 指向默认正式工作台目录。')
  }
  if (await isSessionAlive(sourceDir)) {
    fail(`源数据目录 ${sourceDir} 仍有运行中的工作台服务，请先停止原服务或使用「设置 → 创建备份」导出一致备份后再初始化开发副本。`)
  }
  const hasExistingDb = existsSync(join(targetDir, 'workbench.sqlite3'))
  if (hasExistingDb && !forceReseed) {
    log('seed', `开发目录已存在 workbench.sqlite3，沿用现有隔离数据（如需重新克隆请加 --force-reseed）。`)
    return
  }
  mkdirSync(targetDir, { recursive: true, mode: 0o700 })
  const copyTree = (src, dst) => {
    for (const entry of readdirSync(src, { withFileTypes: true })) {
      if (src === sourceDir && LOCK_FILES.has(entry.name)) continue
      const srcPath = join(src, entry.name)
      const dstPath = join(dst, entry.name)
      if (entry.isSymbolicLink()) continue
      if (entry.isDirectory()) {
        mkdirSync(dstPath, { recursive: true, mode: 0o700 })
        copyTree(srcPath, dstPath)
      } else if (entry.isFile()) {
        copyFileSync(srcPath, dstPath)
      }
    }
  }
  copyTree(sourceDir, targetDir)
  log('seed', `已从 ${sourceDir} 安全复制隔离副本到 ${targetDir}（已跳过锁与会话文件）。`)
}

function isDesktopDistRelative(relPath) {
  const normalized = relPath.replaceAll('\\', '/')
  return normalized === 'desktop.js'
    || normalized.startsWith('entrypoints/desktop/')
    || normalized.endsWith('-preload.cjs')
}

function fingerprintDist(distDir) {
  const backendHash = createHash('sha256')
  const desktopHash = createHash('sha256')
  if (!existsSync(distDir)) {
    return { backend: '', desktop: '' }
  }
  const files = []
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name)
      if (entry.isDirectory()) walk(full)
      else if (entry.isFile() && /\.(?:js|cjs|mjs)$/.test(entry.name)) files.push(full)
    }
  }
  walk(distDir)
  files.sort()
  for (const file of files) {
    const rel = relative(distDir, file)
    const target = isDesktopDistRelative(rel) ? desktopHash : backendHash
    target.update(rel)
    target.update('\0')
    target.update(readFileSync(file))
    target.update('\0')
  }
  return {
    backend: backendHash.digest('hex'),
    desktop: desktopHash.digest('hex'),
  }
}

async function mintConnectUrl(dataDir, uiOrigin) {
  const session = JSON.parse(readFileSync(join(dataDir, SESSION_FILE), 'utf8'))
  const res = await fetch(`${session.origin}/api/local-view/grant`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${session.token}`,
      'Content-Type': 'application/json',
    },
    body: '{}',
    redirect: 'error',
    signal: AbortSignal.timeout(5000),
  })
  if (!res.ok) throw new Error(`铸造链接失败 HTTP ${res.status}`)
  const { grant } = await res.json()
  return `${uiOrigin ?? session.origin}/#connect=${grant}`
}

async function stopChild(child, name, timeoutMs = 5000) {
  if (!child || child.exitCode !== null || child.signalCode !== null) return
  await new Promise(resolveStop => {
    let settled = false
    const done = () => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolveStop()
    }
    child.once('exit', done)
    const timer = setTimeout(() => {
      log(name, `进程 ${child.pid} 未在 ${timeoutMs}ms 内退出，发送 SIGKILL`)
      try { child.kill('SIGKILL') } catch {}
      done()
    }, timeoutMs)
    try { child.kill('SIGTERM') } catch { done() }
  })
}

async function waitForHttpReady(url, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(800) })
      if (r.status > 0) return true
    } catch {}
    await new Promise(r => setTimeout(r, 200))
  }
  return false
}

async function main() {
  const { values } = parseArgs({
    args: process.argv.slice(2),
    options: {
      repo: { type: 'string' },
      'data-dir': { type: 'string' },
      'seed-from': { type: 'string' },
      'force-reseed': { type: 'boolean' },
      'backend-port': { type: 'string' },
      'ui-port': { type: 'string' },
      mode: { type: 'string' },
      'inspect-port': { type: 'string' },
      electron: { type: 'boolean' },
      devtools: { type: 'boolean' },
      'no-tsc-watch': { type: 'boolean' },
      'state-file': { type: 'string' },
      help: { type: 'boolean' },
    },
  })

  if (values.help) {
    process.stdout.write(HELP + '\n')
    return
  }

  const repo = resolveRepo(values.repo)
  const mode = (values.mode ?? 'hmr').toLowerCase()
  if (mode !== 'hmr' && mode !== 'static') fail(`--mode 仅支持 hmr 或 static，收到：${mode}`)

  const backendPort = parsePort(values['backend-port'], '--backend-port', 14510)
  const uiPort = parsePort(values['ui-port'], '--ui-port', 5173)
  const inspectPort = values['inspect-port'] ? parsePort(values['inspect-port'], '--inspect-port', 9229) : undefined

  const rawDataDir = values['data-dir'] ?? join(tmpdir(), 'yss-wb-dev', 'default', 'data')
  if (!isAbsolute(rawDataDir)) fail('--data-dir 必须为绝对路径。')
  const dataDir = resolve(rawDataDir)
  const gitRoot = isInsideGitWorktree(dataDir)
  if (gitRoot) fail(`--data-dir 不能位于 Git 工作树内（命中 ${gitRoot}），请改用 /tmp/yss-wb-dev/... 等仓外路径。`)
  if (dataDir === resolve(defaultProductionDataDir())) {
    fail('开发编排器禁止直接使用默认正式工作台数据目录，请指定独立隔离路径（可用 --seed-from 克隆只读副本）。')
  }

  const wbDir = join(repo, 'workbench-node')
  const uiDir = join(repo, 'ui')
  const nativeLock = join(wbDir, 'build', 'Release', 'workbench_lock.node')
  if (!existsSync(nativeLock)) {
    fail(`缺少原生锁模块 ${nativeLock}，请先执行一次：MACOSX_DEPLOYMENT_TARGET=13.5 pnpm --dir "${wbDir}" build`)
  }
  const uiIndex = join(uiDir, 'dist', 'index.html')
  if (!existsSync(uiIndex)) {
    fail(`缺少初始前端静态入口 ${uiIndex}，请先执行一次：pnpm --dir "${uiDir}" build`)
  }

  if (values['seed-from']) {
    await seedDataDir(values['seed-from'], dataDir, Boolean(values['force-reseed']))
  } else {
    mkdirSync(dataDir, { recursive: true, mode: 0o700 })
  }

  const canonicalDataDir = realpathSync(dataDir)
  const stateFile = resolve(values['state-file'] ?? join(dirname(canonicalDataDir), 'dev-state.json'))
  const backendOrigin = `http://127.0.0.1:${backendPort}`
  const uiOrigin = mode === 'hmr' ? `http://127.0.0.1:${uiPort}` : backendOrigin
  const distDir = join(wbDir, 'dist')

  const state = {
    status: 'starting',
    mode,
    repo,
    dataDir: canonicalDataDir,
    backendOrigin,
    uiOrigin,
    inspectOrigin: inspectPort ? `127.0.0.1:${inspectPort}` : null,
    backendPid: null,
    uiPid: null,
    tscPid: null,
    electronPid: null,
    restartCount: 0,
    desktopRestartCount: 0,
    lastCompileOkAt: null,
    lastRestartAt: null,
    updatedAt: new Date().toISOString(),
  }

  const writeState = (patch = {}) => {
    Object.assign(state, patch, { updatedAt: new Date().toISOString() })
    try {
      mkdirSync(dirname(stateFile), { recursive: true, mode: 0o700 })
      writeFileSync(stateFile, JSON.stringify(state, null, 2) + '\n', { mode: 0o600 })
    } catch {}
  }

  let shuttingDown = false
  let serveProc = null
  let uiProc = null
  let tscProc = null
  let electronProc = null
  let distFp = fingerprintDist(distDir)
  let opChain = Promise.resolve()

  const enqueue = (fn) => {
    opChain = opChain.then(fn).catch(err => {
      log('error', err instanceof Error ? err.message : String(err))
    })
    return opChain
  }

  async function startServe(isRestart) {
    if (shuttingDown) return
    if (serveProc) {
      writeState({ status: 'restarting_backend' })
      await stopChild(serveProc, 'serve')
      serveProc = null
    }
    const args = []
    if (inspectPort) args.push(`--inspect=127.0.0.1:${inspectPort}`)
    args.push(
      join(wbDir, 'dist', 'cli.js'),
      'serve',
      '--data-dir', canonicalDataDir,
      '--assets', join(uiDir, 'dist'),
      '--port', String(backendPort),
    )
    if (!existsSync(join(canonicalDataDir, 'workbench.sqlite3'))) {
      args.push('--initialize')
    }
    const child = spawn(process.execPath, args, {
      cwd: repo,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: process.env,
    })
    serveProc = child
    writeState({ backendPid: child.pid })

    let stderrTail = ''
    child.stderr.setEncoding('utf8').on('data', chunk => {
      stderrTail = (stderrTail + chunk).slice(-4000)
      for (const line of chunk.split('\n')) {
        if (line.trim()) log('serve:err', line)
      }
    })

    await new Promise((resolveReady, rejectReady) => {
      let buf = ''
      let resolved = false
      const timer = setTimeout(() => {
        if (!resolved) rejectReady(new Error(`workbench-node serve 启动超时。${stderrTail}`))
      }, 15000)

      child.stdout.setEncoding('utf8').on('data', chunk => {
        buf += chunk
        const lines = buf.split('\n')
        buf = lines.pop() ?? ''
        for (const rawLine of lines) {
          const line = rawLine.trim()
          if (!line) continue
          if (!resolved && line.startsWith('{')) {
            try {
              const parsed = JSON.parse(line)
              if (parsed.command === 'workbench.serve' && parsed.status === 'ok') {
                resolved = true
                clearTimeout(timer)
                resolveReady()
                continue
              }
              if (parsed.command === 'workbench.serve' && parsed.status === 'error') {
                resolved = true
                clearTimeout(timer)
                rejectReady(new Error(parsed.error?.message ?? 'workbench.serve 启动失败'))
                continue
              }
            } catch {}
          }
          log('serve', line)
        }
      })

      child.once('exit', (code, signal) => {
        if (serveProc === child) {
          serveProc = null
          writeState({ backendPid: null })
        }
        if (!resolved) {
          resolved = true
          clearTimeout(timer)
          rejectReady(new Error(`workbench-node serve 异常退出（code=${code}, signal=${signal}）${stderrTail ? `\n${stderrTail}` : ''}`))
        } else if (!shuttingDown) {
          log('serve', `进程已退出（code=${code}, signal=${signal}）`)
        }
      })
    })

    if (isRestart) state.restartCount += 1
    writeState({
      status: 'running',
      lastRestartAt: new Date().toISOString(),
    })
    log('serve', `${isRestart ? '热重启完成' : '已就绪'} → ${backendOrigin} (pid=${child.pid}, restarts=${state.restartCount})`)
    try {
      const url = await mintConnectUrl(canonicalDataDir, uiOrigin)
      log('connect', `打开开发工作台 → ${url}`)
    } catch (err) {
      log('connect', `自动铸造链接失败：${err instanceof Error ? err.message : String(err)}`)
    }
  }

  async function startUi() {
    if (shuttingDown) return
    const viteBin = binPath(uiDir, 'vite')
    const args = mode === 'hmr'
      ? ['--host', '127.0.0.1', '--port', String(uiPort), '--strictPort']
      : ['build', '--watch']
    const child = spawn(viteBin, args, {
      cwd: uiDir,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: {
        ...process.env,
        ...(mode === 'hmr' ? { YSS_WORKBENCH_DEV_BACKEND: backendOrigin } : {}),
      },
    })
    uiProc = child
    writeState({ uiPid: child.pid })

    child.stdout.setEncoding('utf8').on('data', chunk => {
      for (const line of chunk.split('\n')) {
        const t = line.trim()
        if (t) log('ui', t)
      }
    })
    child.stderr.setEncoding('utf8').on('data', chunk => {
      for (const line of chunk.split('\n')) {
        const t = line.trim()
        if (t) log('ui:err', t)
      }
    })
    child.once('exit', (code, signal) => {
      if (uiProc === child) {
        uiProc = null
        writeState({ uiPid: null })
      }
      if (!shuttingDown) log('ui', `进程退出（code=${code}, signal=${signal}）`)
    })

    if (mode === 'hmr') {
      const ok = await waitForHttpReady(`${uiOrigin}/`, 15000)
      if (!ok) throw new Error(`Vite HMR 未在 15s 内就绪：${uiOrigin}`)
      log('ui', `Vite HMR 代理已就绪 → ${uiOrigin} (代理至 ${backendOrigin})`)
    } else {
      log('ui', `已启动静态增量构建监听（vite build --watch），构建完成后刷新 ${backendOrigin}`)
    }
  }

  async function startElectron(isRestart = false) {
    if (shuttingDown) return
    if (electronProc) {
      await stopChild(electronProc, 'electron')
      electronProc = null
    }
    const electronBin = binPath(wbDir, 'electron')
    const electronProfile = join(dirname(canonicalDataDir), 'electron-profile')
    mkdirSync(electronProfile, { recursive: true, mode: 0o700 })
    const args = ['.', '--data-dir', canonicalDataDir, '--user-data-dir', electronProfile]
    if (mode === 'hmr') args.push('--ui-origin', uiOrigin)
    if (values.devtools) args.push('--devtools')
    const child = spawn(electronBin, args, {
      cwd: wbDir,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: {
        ...process.env,
        YSS_ELECTRON_NODE: process.execPath,
        YSS_WORKBENCH_DEV_STDIO: '1',
      },
    })
    electronProc = child
    if (isRestart) state.desktopRestartCount += 1
    writeState({ electronPid: child.pid })
    child.stdout.setEncoding('utf8').on('data', chunk => {
      for (const line of chunk.split('\n')) {
        if (line.trim()) log('electron', line.trim())
      }
    })
    child.stderr.setEncoding('utf8').on('data', chunk => {
      for (const line of chunk.split('\n')) {
        if (line.trim()) log('electron:err', line.trim())
      }
    })
    child.once('exit', (code, signal) => {
      if (electronProc === child) {
        electronProc = null
        writeState({ electronPid: null })
      }
      if (!shuttingDown) log('electron', `桌面进程退出（code=${code}, signal=${signal}）`)
    })
    log('electron', `${isRestart ? '桌面壳热重启完成' : '未打包 Electron 已启动'} (pid=${child.pid})`)
  }

  async function startTscWatch() {
    if (values['no-tsc-watch']) return
    const tscBin = binPath(wbDir, 'tsc')
    const child = spawn(tscBin, ['--watch', '--preserveWatchOutput'], {
      cwd: wbDir,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: process.env,
    })
    tscProc = child
    writeState({ tscPid: child.pid })

    let initialDone = false
    let resolveInitial
    const initialReady = new Promise(r => { resolveInitial = r })
    let lineBuf = ''

    const handleLine = (rawLine) => {
      const line = rawLine.replace(/\x1b\[[0-9;]*m/g, '').trim()
      if (!line) return
      const zeroErr = /Found 0 errors\. Watching for file changes\./.test(line)
      const hasErr = /Found [1-9][0-9]* errors?\. Watching for file changes\./.test(line)
      if (zeroErr) {
        writeState({ lastCompileOkAt: new Date().toISOString() })
        if (!initialDone) {
          initialDone = true
          distFp = fingerprintDist(distDir)
          log('tsc', '初始编译通过（0 errors），开始监听变更。')
          resolveInitial()
          return
        }
        const nextFp = fingerprintDist(distDir)
        const backendChanged = nextFp.backend !== distFp.backend
        const desktopChanged = nextFp.desktop !== distFp.desktop
        distFp = nextFp
        if (!backendChanged && !desktopChanged) {
          log('tsc', '增量编译通过（0 errors），输出产物无变化，跳过重启。')
          return
        }
        if (backendChanged) {
          log('hot', '检测到工作台服务端产物变更 → 执行锁安全热重启...')
          void enqueue(() => startServe(true))
        }
        if (desktopChanged && (values.electron || electronProc)) {
          log('hot', '检测到 Electron 桌面壳产物变更 → 热重启未打包桌面...')
          void enqueue(() => startElectron(true))
        }
        return
      }
      if (hasErr) {
        log('tsc', `${line}（保留当前运行中的工作台服务）`)
        if (!initialDone) {
          initialDone = true
          resolveInitial()
        }
        return
      }
      if (/error TS\d+:/.test(line)) {
        log('tsc:err', line)
      }
    }

    child.stdout.setEncoding('utf8').on('data', chunk => {
      lineBuf += chunk
      const lines = lineBuf.split('\n')
      lineBuf = lines.pop() ?? ''
      for (const l of lines) handleLine(l)
    })
    child.stderr.setEncoding('utf8').on('data', chunk => {
      for (const l of chunk.split('\n')) {
        if (l.trim()) log('tsc:err', l.trim())
      }
    })
    child.once('exit', (code, signal) => {
      if (tscProc === child) {
        tscProc = null
        writeState({ tscPid: null })
      }
      if (!initialDone) {
        initialDone = true
        resolveInitial()
      }
      if (!shuttingDown) log('tsc', `tsc --watch 退出（code=${code}, signal=${signal}）`)
    })

    await Promise.race([initialReady, new Promise(r => setTimeout(r, 25000))])
  }

  async function shutdown(reason) {
    if (shuttingDown) return
    shuttingDown = true
    log('runner', `收到 ${reason}，正在优雅停止全部开发进程...`)
    writeState({ status: 'stopping' })
    if (process.stdin.isTTY) {
      try { process.stdin.setRawMode(false) } catch {}
      process.stdin.pause()
    }
    await stopChild(electronProc, 'electron')
    await stopChild(uiProc, 'ui')
    await stopChild(tscProc, 'tsc')
    await stopChild(serveProc, 'serve')
    writeState({ status: 'stopped', backendPid: null, uiPid: null, tscPid: null, electronPid: null })
    log('runner', '已停止全部进程并释放工作台锁。')
    process.exit(0)
  }

  process.once('SIGINT', () => { void shutdown('SIGINT') })
  process.once('SIGTERM', () => { void shutdown('SIGTERM') })

  log('runner', `启动 YSS 工作台热部署开发栈（mode=${mode}, repo=${repo}, dataDir=${canonicalDataDir}）`)
  await startTscWatch()
  await startServe(false)
  await startUi()
  if (mode === 'hmr') {
    try {
      const url = await mintConnectUrl(canonicalDataDir, uiOrigin)
      log('connect', `全栈就绪，打开热更新页面 → ${url}`)
    } catch {}
  }
  if (values.electron) {
    await startElectron(false)
  }
  log('runner', `状态文件：${stateFile}`)

  if (process.stdin.isTTY) {
    log('keys', '热键：[r] 热重启后端  [u] 铸造新链接  [e] 启动/重启 Electron  [s] 状态  [q] 退出')
    process.stdin.setRawMode(true)
    process.stdin.resume()
    process.stdin.setEncoding('utf8')
    process.stdin.on('data', key => {
      if (key === '\u0003' || key === 'q') {
        void shutdown('keypress')
      } else if (key === 'r') {
        log('hot', '手动触发后端热重启...')
        void enqueue(() => startServe(true))
      } else if (key === 'u') {
        void mintConnectUrl(canonicalDataDir, uiOrigin)
          .then(url => log('connect', `新开发链接 → ${url}`))
          .catch(err => log('connect', `铸造失败：${err instanceof Error ? err.message : String(err)}`))
      } else if (key === 'e') {
        void enqueue(() => startElectron(Boolean(electronProc)))
      } else if (key === 's') {
        log('state', JSON.stringify(state))
      }
    })
  }
}

void main().catch(err => {
  fail(err instanceof Error ? err.message : String(err))
})
