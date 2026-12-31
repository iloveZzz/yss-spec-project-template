// Convert measured records and a local operation list. No network, task or verdict writes.
import { createHash } from 'node:crypto'
import { constants, closeSync, fstatSync, lstatSync, openSync, readFileSync, realpathSync } from 'node:fs'
import { join, posix } from 'node:path'

const root = realpathSync('.')
const directory = '.yss/spec-evidence/'
const digest = bytes => createHash('sha256').update(bytes).digest('hex')
const id = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/
const hash = /^[a-f0-9]{64}$/
const text = v => typeof v === 'string' && v.trim().length > 0 && v.length <= 1024
const unobserved = text => /^(?:未开始|待(?:验|执行|测试|实测|复验)|未(?:实际)?(?:验证|执行|运行|实测|测试|核实)|未测(?!出)|尚未|没有执行|无需执行|计划|预计|预期|应当|应该|应(?:显示|提示|返回|阻止|允许|保留|能|为|可)|待定|进行中$)/.test(text)
const resultText = (value) => value.normalize('NFKC').replace(/[`*_]/g, '').trim()
  .replace(/\s+/g, ' ').replace(/[。.!！,，;；]+$/, '').trim()

// Only explicit test outcomes are terminal here. A failed business operation
// or a visible "待确认" message can be the expected observation.
function executionGap(value) {
  const text = value.normalize('NFKC').trim()
  const status = /^(?:实际[ ·:]*)?(?:未通过|失败|(?:已|被)?跳过|(?:暂未|尚未|未能|未|没有|待)(?:实际)?(?:执行|运行|实测|测试|验证|核验)(?:本条|此项|该项|该场景|本场景|本用例|此场景|过)?|skipped|failed|pending|todo|not run)(?:$|[,:。;!.\s])/i
  if (status.test(text)) return true
  return text.split(/[。;,\n]/).some(sentence => {
    const prefix = /^\s*(?:本次|此次|本条|本项|原|该)?(?:运行器|测试用例|测试|用例|断言|实测|验收|核对|验证|复验|检查|执行|test|case)(?:结果|状态)?[ ·:]*|^\s*(?:结果|此次|本次|本条|本项|实际)[ ·:]*/i.exec(sentence)
    return !!prefix && status.test(sentence.slice(prefix[0].length))
  })
}

// A verdict alone is not an observation. A visible business state such as
// “待确认提醒保留” describes the screen, not a pending test.
function measured(value) {
  const text = resultText(value)
  if (!/[\p{L}\p{N}]/u.test(text) || '通过'.includes(text) || executionGap(text)) return false
  if (/^(?:本次|本条|本项)?(?:测试|验证|核对|检查|实测|执行|验收|复验|用例|断言)?(?:结果)?[: ]*(?:均已|全部|均|已)?(?:通过|完成|成功|正常|符合预期|OK|PASSED?)$/i.test(text)) return false
  if (/(?:^|[。;,\s])(?:仅做静态检查|仅静态检查|(?:未|没有)(?:实际)?(?:执行|验证|实测|测试)(?:本条|此项|该项|该场景|本场景|本用例|此场景|本次|过)?(?:$|[。;,\s]))/.test(text)) return false
  if (/^(?:待确认|待复核|待核实|失败|未通过)(?:提醒|提示|按钮|状态|标签|消息|通知|弹窗|记录|原因|文案|标识)/.test(text)) return true
  return !unobserved(text) && !/^(?:(?:执行|测试|实测|核对|验证|复验)?失败|未通过|待复核|待核实|待确认)/.test(text)
}

// Negative configuration statements are common in genuine service runs.
function substitute(value) {
  const text = value.normalize('NFKC')
    .replace(/(?:未(?:使用|启用|开启)|不使用|没有使用|已关闭|关闭了|禁用|停用)\s*(?:MSW|mock(?:ed)?|模拟接口|模拟服务|测试替身)/gi, '')
    .replace(/(?:\bMSW\b|\bmock(?:ed)?\b|模拟接口|模拟服务|测试替身)\s*(?:已(?:禁用|关闭|停用)|未启用|[:=]?\s*(?:off|false|disabled)\b)/gi, '')
  return /模拟服务|模拟接口|纯组件|测试替身|替换为测试响应|\b(?:msw|mock(?:ed)?)\b|(?:未|没有)(?:接入|连接|调用|请求|使用)(?:真实|实际)?(?:后端|服务|接口)/i.test(text)
}

const observed = value => typeof value === 'string' && /^通过[ ·，。]/.test(value) &&
  measured(value.replace(/^通过[ ·，。]+/, ''))
const scopes = ['本地交互', '真实服务', '跨端联调']
function requireThat(ok, reason) { if (!ok) throw new Error(reason) }
function unique(list, min, max, key = v => v, reason = '请核对缺项、重复项或超限项。') {
  requireThat(Array.isArray(list) && list.length >= min && list.length <= max &&
    new Set(list.map(key)).size === list.length, reason)
  return list
}

function read(path, prefix = '') {
  requireThat(typeof path === 'string' && path.length <= 256 &&
    !/[\x00-\x1f\x7f\\:\u202a-\u202e\u2066-\u2069]/.test(path) &&
    path.split('/').every(s => s && s.trim() === s && !s.startsWith('.') && !s.endsWith('.') &&
      !/^(node_modules|vendor|target|dist|build|coverage|logs?|private|backups?|secrets?|credentials?)(\.|$)/i.test(s)) &&
    !/(password|credential|private[-_]?key|secret|access[-_]?token|id_(?:rsa|dsa|ecdsa|ed25519)|\.(pem|key|db|sqlite3?|log|bak|crt|cer|p12|jks|keystore|p8|der|kdbx)$)/i.test(path),
  '请用工程内的普通源码或脱敏原件，禁止隐藏文件、敏感路径或绝对路径。')
  const full = join(root, prefix, path)
  requireThat(realpathSync(full) === full, '文件路径存在链接。')
  const before = lstatSync(full)
  requireThat(before.isFile() && before.nlink === 1 && before.size > 0 && before.size <= 2 * 1024 * 1024, '文件为空、超限或不是独立文件。')
  const fd = openSync(full, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0) | constants.O_NONBLOCK)
  try {
    const stat = fstatSync(fd)
    requireThat(stat.dev === before.dev && stat.ino === before.ino && stat.isFile() && stat.nlink === 1, '文件已变化。')
    const data = readFileSync(fd)
    const after = fstatSync(fd)
    requireThat(data.length === stat.size && stat.ctimeMs === after.ctimeMs, '读取时文件已变化。')
    return data
  } finally { closeSync(fd) }
}

// Reject duplicate keys (including Unicode escapes) before combining evidence.
function parse(bytes) {
  const raw = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  const doc = JSON.parse(raw)
  const fields = s => s.replace(/"(?:[^"\\]|\\.)*"/g, '').split(':').length
  requireThat(fields(raw) === fields(JSON.stringify(doc)), '原件或清单中存在重复字段。')
  return doc
}

// The optional report is the runner's JSON with project-relative suite names.
// Check named cases, not the file-level success flag alone.
function readArtifact(path, bytes) {
  const body = bytes.toString('utf8').trim()
  const reason = '运行报告不完整或未通过，请核对原件和失败记录。'
  requireThat(body && (body.length > 1024 || body.includes('\n') || !executionGap(body)), reason)
  if (!/\.json$/i.test(path)) return {}
  const doc = parse(bytes)
  if (doc && typeof doc === 'object' && Object.keys(doc).length === 1 &&
      Object.entries(doc).some(([k,v]) => /^(?:status|result|outcome)$/.test(k) &&
        typeof v === 'string' && executionGap(v))) throw new Error(reason)
  if (!/\.vitest\.json$/i.test(path) && !(doc && typeof doc === 'object' && Object.hasOwn(doc, 'testResults')))
    return { doc }
  requireThat(doc.success === true && doc.numFailedTests === 0 && doc.numFailedTestSuites === 0 &&
    (doc.numPendingTestSuites === undefined || doc.numPendingTestSuites === 0) &&
    (doc.snapshot === undefined || doc.snapshot && typeof doc.snapshot === 'object' && !Array.isArray(doc.snapshot) &&
      (doc.snapshot.failure === undefined || doc.snapshot.failure === false)) && Array.isArray(doc.testResults), reason)
  const cases = new Map()
  let total = 0, passed = 0, todo = 0
  for (const suite of doc.testResults) {
    requireThat(suite.status === 'passed' && text(suite.name) && suite.name.length <= 256 &&
      Array.isArray(suite.assertionResults), reason)
    for (const row of suite.assertionResults) {
      total++
      requireThat(typeof row.title === 'string' && row.title && Array.isArray(row.failureMessages) &&
        !row.failureMessages.length && ['passed', 'pending', 'skipped', 'todo', 'disabled'].includes(row.status), reason)
      requireThat(row.fullName === undefined || row.fullName === row.title ||
        typeof row.fullName === 'string' && row.fullName.endsWith(' ' + row.title), reason)
      if (row.status === 'passed') passed++
      if (row.status === 'todo') todo++
      for (const id of new Set(row.title.toUpperCase().match(/\b(?:AV-AC\d|AC-[A-Z0-9])[A-Z0-9_-]*/g))) {
        const list = cases.get(id) ?? []
        list.push(row.status === 'passed' ? suite.name : '')
        cases.set(id, list)
      }
    }
  }
  requireThat(total === doc.numTotalTests && passed && passed === doc.numPassedTests &&
    (doc.numPendingTests === undefined || doc.numPendingTests === total - passed - todo) &&
    (doc.numTodoTests === undefined || doc.numTodoTests === todo), reason)
  return { doc, cases }
}

function compareReadings(readings, docs) {
  if (readings === undefined) return
  const reason = '请核对原件的 JSON 路径和读回值。'
  return unique(readings, 1, 64, r => JSON.stringify([r.path, r.pointer])).map(({ path, pointer, value }) => {
    requireThat(typeof pointer === 'string' && pointer.length <= 256 && /^(?:\/[\p{L}\p{N}_.-]+){1,16}$/u.test(pointer) &&
      (typeof value === 'boolean' || Number.isSafeInteger(value) || typeof value === 'string' && value.length > 0 && value.length <= 256), reason)
    let current = docs.get(path)
    for (const part of pointer.slice(1).split('/')) {
      requireThat(current && typeof current === 'object' && Object.hasOwn(current, part) &&
        (!Array.isArray(current) || /^(?:0|[1-9]\d*)$/.test(part)), reason)
      current = current[part]
    }
    requireThat(current === value, reason)
    return { path, pointer, value }
  })
}

function projectProof(filename, input) {
  requireThat(typeof filename === 'string' && id.test(filename) && filename.endsWith('.json'), '请指定原始记录文件名。')
  const raw = read(filename, directory)
  requireThat(raw.length <= 512 * 1024, '原始记录文件过大。')
  const records = [parse(raw)].flat()
  const names = new Set()
  let specId, version
  const stamps = new Map()
  const originals = new Map()
  let bytes = 0
  const fileKey = s => (s.path ?? s).normalize('NFC').toLowerCase()
  function files(list, artifact = false) {
    return unique(list, 0, artifact ? 16 : 128, fileKey).map(s => {
      const path = typeof s === 'string' ? s : s.path
      requireThat(!artifact || path.startsWith('proofs/'), '请将获准的脱敏原件放在证据目录的 proofs/ 下。')
      const prefix = artifact ? directory : ''
      if (!stamps.has(prefix + path)) {
        const data = read(path, prefix)
        bytes += data.length
        requireThat(bytes <= 32 * 1024 * 1024 && stamps.size < 256, '受测文件或原件超限。')
        if (artifact) originals.set(path, readArtifact(path, data))
        stamps.set(prefix + path, digest(data))
      }
      const sha256 = stamps.get(prefix + path)
      requireThat(typeof s === 'string' || s.sha256 === sha256, '文件与实测时的摘要不符。请保留原件，核对受影响的条件。')
      return { path, sha256 }
    })
  }
  const measuredFiles = files(input.files === undefined ? [] : input.files)
  const operations = unique(input.operations, 1, 100, op => op.id).map(op => {
    requireThat(typeof op.id === 'string' && id.test(op.id) && scopes.includes(op.scope), '缺少唯一操作编号或验证范围。')
    const peers = op.peers === undefined ? undefined : unique(op.peers, 1, 12)
    requireThat(!peers || peers.every(entry => typeof entry === 'string' && id.test(entry)), '请核对参与实测的 Home 成员。')
    const operationFiles = op.files === undefined ? undefined : files(op.files)
    const artifacts = files(op.artifacts === undefined ? [] : op.artifacts, true)
    let environment
    const checks = unique(op.records, 1, 500, r => r.recordId ?? r).map(ref => {
      const recordId = typeof ref === 'string' ? ref : ref.recordId
      const found = records.filter(row => row?.recordId === recordId)
      requireThat(text(recordId) && recordId.trim() === recordId && recordId.length <= 256 && found.length === 1, '原记录缺失或同名。')
      const row = found[0]
      specId ??= row.specId
      version ??= row.version
      environment ??= row.environment
      requireThat(typeof specId === 'string' && id.test(specId) && specId === row.specId &&
        typeof version === 'string' && hash.test(version) && version === row.version &&
        text(environment) && row.environment === environment && (op.target === undefined ||
          (text(op.target) && environment.includes(op.target))),
      '仅归集同一规格版本、同次操作和相同环境的实测。')
      const clause = row.clauses?.[0]
      requireThat(validTime(row.at) && Date.parse(row.at) <= Date.now(),
        '请核对实测记录 at，使用含秒和时区的实际 ISO 日期时间，不能晚于当前时间。')
      requireThat(Array.isArray(row.clauses) && row.clauses.length === 1 && identifier(clause) && /^(AC-|AV-AC)/.test(clause) &&
        Array.isArray(row.stages) && row.stages.includes('verification') && observed(row.observation) &&
        [row.actor, row.scenario, row.action, row.limits].every(v => typeof v === 'string' && v.trim()),
      '每条条件需要一份完整实测，原失败和未实测项留在原记录。')
      requireThat(op.scope === '本地交互' || ![environment, row.action, row.observation, row.limits].some(substitute),
        '请核对服务实测的来源及范围，保留替代响应记录作为线索。')
      requireThat(!names.has(clause) && names.size < 500, '同一条件请选定唯一有效复验。')
      names.add(clause)
      const points = ref.points === undefined ? undefined :
        unique(ref.points, 1, 100, point => point.expected).map(({ expected, observed }) => {
          requireThat(text(expected) && text(observed) && measured(observed) && resultText(expected) !== resultText(observed) &&
            row.observation.replace(/^通过[ ·，。]+/, '').includes(observed), '请逐点引用原实测中的实际观察。')
          return { expected, observed }
        })
      const inputs = ref.files === undefined ? undefined : files(ref.files)
      const outputs = ref.artifacts === undefined ? undefined : files(ref.artifacts, true)
      const sources = unique([...measuredFiles, ...operationFiles ?? [], ...inputs ?? []], 1, 128, fileKey)
      const docs = new Map()
      for (const { path } of unique([...artifacts, ...outputs ?? []], 1, 16, fileKey)) {
        const { doc, cases } = originals.get(path)
        if (cases) {
          const matches = cases.get(clause.toUpperCase())
          requireThat(op.scope === '本地交互' && matches?.length && matches.every(p => sources.some(f => f.path === p)),
            '运行报告未证明本条本地用例通过，请核对编号、受测文件和跳过项。')
        }
        docs.set(path, doc)
      }
      const readings = compareReadings(ref.readings, docs)
      preflight(op, environment, docs, readings, sources, path => stamps.get(directory + path))
      return { clause, recordId, sha256: digest(JSON.stringify(row)), points, files: inputs, artifacts: outputs, readings }
    })
    return { id: op.id, scope: op.scope, environment, target: op.target, peers, artifacts, files: operationFiles, checks }
  })
  return { format: 'yss-evidence/1', version, specId, files: measuredFiles, operations }
}

// Mirror the workbench's strict version-1 records without loading project code.
// Business readbacks can have application-specific fields, request metadata cannot.
const shape = (value, keys) => !!value && typeof value === 'object' && !Array.isArray(value) &&
  Object.keys(value).every(key => keys.includes(key))
const identifier = value => typeof value === 'string' && id.test(value)
const fingerprint = value => typeof value === 'string' && hash.test(value)
const filePath = value => text(value) && value.length <= 256
const typed = name => filePath(name) && /^[\w$]+(?:\.[\w$]+)+$/.test(name)
function validTime(value) {
  if (typeof value !== 'string' ||
      !/^\d{4}-\d\d-\d\dT(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/.test(value)) return false
  // Date.parse alone also accepts RFC dates and silently normalizes February 30.
  const day = value.slice(0, 10)
  return Number.isFinite(Date.parse(value)) && new Date(day).toISOString().slice(0, 10) === day
}
function stampShape(item, output = false) {
  return shape(item, output ? ['path', 'sha256', 'output'] : ['path', 'sha256']) &&
    filePath(item.path) && fingerprint(item.sha256) && (item.output === undefined || fingerprint(item.output))
}
function checkBuild(doc) {
  const reason = '请核对 yss-build/1 的字段、文件和产物摘要。'
  requireThat(shape(doc, ['format', 'entry', 'head', 'branch', 'contract', 'files', 'libraries', 'artifact']) &&
    identifier(doc.entry) && typeof doc.head === 'string' && /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(doc.head) &&
    filePath(doc.branch) && stampShape(doc.contract) && (doc.artifact === undefined || fingerprint(doc.artifact)) &&
    Array.isArray(doc.files) && doc.files.length > 0 && doc.files.length <= 256 && doc.files.every(f => stampShape(f, true)), reason)
  if (doc.libraries !== undefined) {
    for (const lib of unique(doc.libraries, 0, 32, l => l?.type)) {
      requireThat(shape(lib, ['pom', 'group', 'artifact', 'type', 'sha256']) && identifier(lib.group) && identifier(lib.artifact) &&
        typed(lib.type) && lib.type.startsWith(lib.group + '.') && fingerprint(lib.sha256) &&
        filePath(lib.pom) && /(?:^|\/)pom\.xml$/.test(lib.pom) && doc.files.some(f => f.path === lib.pom), reason)
    }
  }
}
function checkRun(doc) {
  const reason = '请核对 yss-runtime/1 的字段、加载产物和处理入口。'
  requireThat(shape(doc, ['format', 'entry', 'artifact', 'head', 'run', 'request', 'build', 'contract', 'loaded',
    'deployment', 'instance', 'observedAt', 'databaseId', 'handler', 'bindings']) &&
    identifier(doc.entry) && Array.isArray(doc.loaded) && doc.loaded.length > 0 && doc.loaded.length <= 256 &&
    doc.loaded.every(f => stampShape(f)) && (doc.databaseId === undefined ||
      typeof doc.databaseId === 'string' && /^[\w-]{1,64}$/.test(doc.databaseId)) &&
    (doc.handler === undefined || shape(doc.handler, ['path', 'method']) && filePath(doc.handler.path) && identifier(doc.handler.method)), reason)
  if (doc.observedAt !== undefined) requireThat(validTime(doc.observedAt), '运行记录 observedAt 需要含秒和时区的 ISO 日期时间。')
}

// Optional conversion of originals from one joint run. Use only their recorded
// values, never today's Git checkout or a newly computed replacement version.
function pair(paths, stored) {
  const reason = '请核对各端原构建、加载记录与同次业务读回。'
  const builds = new Map(), runs = new Map(), observations = []
  let bytes = 0, deployment, deploymentDigest
  const evidence = unique(paths, 5, 15, path => path.normalize('NFC').toLowerCase()).map(path => {
    requireThat(path.startsWith('proofs/') && path.endsWith('.json'), reason)
    let sha256, doc
    if (stored) ({ sha256, doc } = stored(path))
    else {
      const data = read(path, directory)
      bytes += data.length
      requireThat(bytes <= 32 * 1024 * 1024, reason)
      sha256 = digest(data)
      doc = readArtifact(path, data).doc
    }
    const kind = path.match(/\.yss-(build|runtime|deployment|contract)\.json$/i)?.[1]
    requireThat(!kind || doc?.format === 'yss-' + kind.toLowerCase() + '/1', reason)
    if (doc?.format === 'yss-deployment/1') {
      requireThat(!deployment, reason)
      deployment = doc
      deploymentDigest = sha256
      return { path, sha256 }
    }
    if (doc?.format === 'yss-build/1') {
      checkBuild(doc)
      requireThat(!builds.has(doc.entry), reason)
      builds.set(doc.entry, { doc, sha256 })
    } else if (doc?.format === 'yss-runtime/1') {
      checkRun(doc)
      requireThat(!runs.has(doc.entry), reason)
      runs.set(doc.entry, doc)
    } else {
      requireThat(!doc?.format?.startsWith('yss-') && !/\.yss-(?:build|runtime|contract)\.json$/i.test(path), reason)
      observations.push(doc)
    }
    return { path, sha256 }
  })
  const first = observations[0]
  requireThat(builds.size >= 2 && builds.size === runs.size && identifier(first?.run) &&
    ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD'].includes(first.request?.method) &&
    filePath(first.request.path) && /^\/[\w{}./-]*$/.test(first.request.path) &&
    [...runs.values(), ...observations].every(d => d?.run === first.run && shape(d.request, ['method', 'path']) && d.request.method === first.request.method &&
      d.request.path === first.request.path), reason)
  const revisions = [...builds].map(([entry, { doc, sha256 }]) => {
    const run = runs.get(entry)
    requireThat(run, reason)
    unique(doc.files, 1, 256, f => f.path.normalize('NFC').toLowerCase())
    unique(run?.loaded, 1, 256, f => f.path.normalize('NFC').toLowerCase())
    if (run.bindings !== undefined) {
      for (const binding of unique(run.bindings, 0, 32, b => b.type)) {
        requireThat(shape(binding, ['type', 'implementations']) && typed(binding.type) &&
          unique(binding.implementations, 1, 64).every(typed), reason)
        for (const type of [binding.type, ...binding.implementations]) {
          const suffix = type.replaceAll('.', '/') + '.java'
          requireThat(doc.files.some(f => (f.path === suffix || f.path.endsWith('/' + suffix)) && hash.test(f.output)),
            '缺少实际装配类型的源码和加载产物，请核对服务实现。')
        }
      }
    }
    const outputs = doc.files.filter(f => f.output !== undefined)
    requireThat(outputs.some(f => /\.(?:java|[cm]?[tj]sx?|vue)$/i.test(f.path) && !/(?:^|\/)(?:tests?|__tests__|__mocks__)\/|\.(?:test|spec|mock)\.[^/]+$/i.test(f.path)) &&
      doc.files.every(f => f.output || !/\.(?:java|xml)$/i.test(f.path) || /(?:^|\/)pom\.xml$/.test(f.path)), reason)
    if (outputs.some(f => /\.java$/i.test(f.path))) requireThat(text(run?.handler?.method) &&
      outputs.some(f => f.path === run.handler.path && /\.java$/i.test(f.path)), '请核对同次请求的 Java 控制器和实际方法。')
    for (const lib of doc.libraries ?? []) outputs.push({ path: lib.type.replaceAll('.', '/') + '.class', output: lib.sha256 })
    requireThat(run?.build === sha256 && run.head === doc.head && run.contract === doc.contract.sha256 &&
      outputs.length === run.loaded.length && new Set(outputs.map(f => f.path)).size === outputs.length &&
      outputs.every(f => hash.test(f.output) && run.loaded.some(v => v.path === f.path && v.sha256 === f.output)), reason)
    return { entry, head: doc.head, branch: doc.branch, path: doc.contract.path, sha256: doc.contract.sha256 }
  })
  const declared = [...builds.values()].some(b => b.doc.artifact !== undefined) ||
    [...runs.values()].some(r => r.deployment !== undefined || r.instance !== undefined || r.artifact !== undefined || r.observedAt !== undefined)
  if (declared || deployment) {
    requireThat(deployment && [...runs.values()].every(r => r.deployment === deploymentDigest),
      '运行记录缺少对应的原部署清单。')
    checkDeployment(deployment, runs, builds, first.request)
  }
  return { format: 'yss-contract/1', revisions, evidence }
}

// Check the captured release. The workbench reopens the current inventory,
// verifies actual checkouts, and follows Java calls and SQL references.
function checkDeployment(doc, runs, builds, request) {
  requireThat(shape(doc, ['format', 'target', 'observedAt', 'validUntil', 'releases']) && identifier(doc.target) &&
    runs.size <= 13, '请核对 yss-deployment/1 的字段、环境标识和参与端数量。')
  requireThat(validTime(doc.observedAt) && validTime(doc.validUntil) &&
    Date.parse(doc.observedAt) < Date.parse(doc.validUntil) && Date.parse(doc.observedAt) <= Date.now(),
  '请核对部署清单 observedAt、validUntil 的先后关系和含秒、时区的 ISO 日期时间。')
  const route = request.method + ' ' + request.path
  const identity = ['revision', 'artifact', 'contract', 'config']
  const releases = unique(doc.releases, runs.size, runs.size, s => s?.entry, '请核对 releases 数量和重复的参与端。')
  for (const [index, r] of releases.entries()) {
    const field = 'releases[' + index + ']'
    requireThat(shape(r, [...identity, 'entry', 'head', 'replicas', 'instances', 'routes']) && identifier(r.entry),
      '请核对部署清单 ' + field + ' 的字段和参与端标识。')
    requireThat(Array.isArray(r.routes) && r.routes.length > 0 && r.routes.length <= 512,
      '请核对 ' + field + '.routes 的数量。')
    for (const [i, f] of r.routes.entries()) {
      requireThat(shape(f, ['route', 'sha256']) && text(f.route) && f.route.length <= 266 && fingerprint(f.sha256),
        '请核对 ' + field + '.routes[' + i + '] 的字段和范围摘要。')
    }
    const run = runs.get(r.entry)
    requireThat(run && Number.isSafeInteger(r.revision) && r.revision > 0 && fingerprint(r.config) &&
      fingerprint(r.artifact) && r.artifact === builds.get(r.entry)?.doc.artifact && run.artifact === r.artifact &&
      run.head === r.head && run.contract === r.contract && Date.parse(run.observedAt) <= Date.parse(doc.observedAt),
    '请核对 ' + field + ' 与原构建、运行记录的版本、产物和观测时间。')
    const instances = unique(r.instances, 1, 256, i => i?.id, '请核对 ' + field + '.instances 的数量和重复标识。')
    for (const [i, instance] of instances.entries()) {
      requireThat(shape(instance, [...identity, 'id']) && identifier(instance.id) && identity.every(k => instance[k] === r[k]),
        '请核对 ' + field + '.instances[' + i + '] 的字段、发布版本、配置和产物。')
    }
    requireThat(r.replicas === instances.length && instances.some(i => i.id === run.instance),
      '请核对 ' + field + ' 的副本数与实测命中实例。')
    const matches = r.routes.filter(f => f.route === route)
    const scope = digest(JSON.stringify([route, run.handler?.path, run.handler?.method, run.databaseId,
      run.loaded.map(f => [f.path, f.sha256]).sort(),
      (run.bindings ?? []).map(b => [b.type, [...b.implementations].sort()]).sort()]))
    requireThat(matches.length === 1 && matches[0].sha256 === scope, '请核对 ' + field + '.routes 的请求和实际调用范围。')
  }
}

function preflight(op, environment, docs, readings, sources, stamp) {
  const keys = [...docs.keys()]
  const has = (path, kinds) => new RegExp('\\.yss-(' + kinds + ')\\.json$', 'i').test(path) ||
    new RegExp('^yss-(' + kinds + ')/', 'i').test(docs.get(path)?.format)
  const contracts = keys.filter(p => has(p, 'contract'))
  const runtime = keys.filter(p => has(p, 'build|runtime|deployment'))
  if (!runtime.length && !contracts.length) return
  const reason = '本条缺少同次联调的契约、参加工程或业务读回。'
  const original = docs.get(contracts[0])
  requireThat(op.scope === '跨端联调' && op.peers?.length && contracts.length === 1 &&
    original?.format === 'yss-contract/1' && readings?.length && readings.every(r => !contracts.includes(r.path) &&
      !runtime.includes(r.path)), reason)
  const evidence = keys.filter(p => p !== contracts[0])
  requireThat(unique(original.evidence, evidence.length, evidence.length, f => f.path)
    .every(f => evidence.includes(f.path) && f.sha256 === stamp(f.path)), reason)
  const revisions = unique(original.revisions, op.peers.length + 1, op.peers.length + 1, r => r.entry)
  requireThat(op.peers.every(entry => revisions.some(r => r.entry === entry)), reason)
  if (!runtime.length) return
  const checked = pair(evidence, path => ({ doc: docs.get(path), sha256: stamp(path) }))
  const own = revisions.find(r => !op.peers.includes(r.entry))
  const inputs = runtime.map(p => docs.get(p)).find(b => b.format === 'yss-build/1' && b.entry === own.entry)?.files
  requireThat(checked.revisions.length === revisions.length && checked.revisions.every(r =>
    revisions.some(v => Object.keys(r).every(k => r[k] === v[k]))) && inputs?.length === sources.length &&
    inputs.every(f => sources.some(g => g.path === f.path && g.sha256 === f.sha256)), reason)
  const deployment = runtime.find(p => has(p, 'deployment'))
  requireThat(!deployment || docs.get(deployment).target === (op.target ?? environment), reason)
  const meta = /^(?:\/(?:response|http|transport|meta|result|\d+))*\/(?:status|statusCode|success|ok|passed|elapsed|httpStatus|duration|at|timestamp|receivedAt|port|payloads?|headers?|request|run|instance|artifact|method|path|traceId|requestId|observedAt)(?:\/|$)/i
  requireThat(!readings.some(r => /^\/(?:run|request)(?:\/|$)/.test(r.pointer)) &&
    readings.some(r => !meta.test(r.pointer)), '仅有请求或 HTTP 状态不能证明本条业务结果。')
}

// Use a dependency graph already produced for the tested entry. Never run
// project code, guess missing inputs or rewrite an earlier run's fingerprints.
function measuredInputs({ inputs }, entries) {
  const reason = '构建依赖不完整或超限，请核对原构建记录和入口。'
  requireThat(inputs && typeof inputs === 'object' && !Array.isArray(inputs), reason)
  const pending = new Set(unique(entries, 1, 128))
  const stamps = []
  const keys = Object.keys(inputs)
  let total = 0, budget = 250_000
  for (const path of pending) {
    requireThat(Object.hasOwn(inputs, path), reason)
    const node = inputs[path]
    requireThat(node && Array.isArray(node.imports), reason)
    const data = read(path)
    total += data.length
    requireThat(total <= 32 * 1024 * 1024 && (node.bytes === undefined || node.bytes === data.length), reason)
    stamps.push({ path, sha256: digest(data) })
    for (const edge of node.imports) {
      requireThat(edge && typeof edge.path === 'string' && edge.path && (edge.external === undefined ||
        typeof edge.external === 'boolean'), reason)
      if (edge.external) {
        // esbuild represents a template import as an external glob and
        // lists its actual candidates separately. Use this graph only.
        if (edge.kind === 'import-statement' && /^\.{1,2}\/.*\*/.test(edge.path)) {
          const pattern = posix.join(posix.dirname(path), edge.path)
          budget -= keys.length
          requireThat(budget >= 0 && pattern.length <= 256 &&
            /^(?:[\p{L}\p{N}_@-][\p{L}\p{N}_@.-]*\/)+(?:\*\*\/)?\*\.[\w.-]+$/u.test(pattern), reason)
          const matched = keys.filter(key => posix.matchesGlob(key, pattern))
          requireThat(matched.length > 0 && matched.length <= 128, reason)
          for (const input of matched) pending.add(input)
          requireThat(pending.size <= 128, reason)
          continue
        }
        requireThat(!Object.hasOwn(inputs, edge.path) && !/^(?:src|tests?|packages|apps)\//.test(edge.path), reason)
        requireThat(/^(?:node:|(?:[a-zA-Z0-9_][\w.-]*|@[\w.-]+\/[\w.-]+)(?:\/|$))/.test(edge.path), reason)
        continue
      }
      pending.add(edge.path)
      requireThat(pending.size <= 128, reason)
    }
  }
  return unique(stamps, 1, 128, f => f.path.normalize('NFC').toLowerCase()).sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0)
}

try {
  const stdin = readFileSync(0)
  const graph = process.argv[2] === '--inputs'
  requireThat(stdin.length <= (graph ? 8 * 1024 * 1024 : 512 * 1024), '输入清单过大。')
  const input = parse(stdin)
  const result = graph ? measuredInputs(input, process.argv.slice(3))
    : process.argv[2] === '--pair' ? pair(input) : projectProof(process.argv[2], input)
  const output = JSON.stringify(result, null, 2)
  requireThat(Buffer.byteLength(output) + 1 <= 512 * 1024, '清单过大，请缩小本次操作范围。')
  process.stdout.write(output + '\n')
} catch (error) {
  // Do not print paths, excerpts from malformed input or the contents of a record.
  console.error(error.code || error instanceof SyntaxError || error instanceof TypeError ?
    '无法读取清单或原件，请核对工程路径及 JSON 格式。' : error.message)
  process.exitCode = 1
}
