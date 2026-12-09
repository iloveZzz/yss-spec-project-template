import { watch } from 'vue'
import { catalog, DemoProblem, execute, inspect, jobs, prepare, processVersion, samples, bundleDigest, stateVersion } from './engineeringDemo'
import type { EngineeringRequest } from '@/services/workbench-engineering'
import { botResponse } from './botDemo'

const start = new Date().toISOString()
const records = samples.map(({ id, name, rootPath }) => ({ id, name, rootPath, active: true, createdAt: start, updatedAt: start }))
const projectViews = records.map(record => ({ record, available: true, message: null, sourceDirectories: [] }))
const emptyGroup = { items: [], total: 0 }
function sourceState() {
  return { readAt: new Date().toISOString(), revision: stateVersion.value + 1, changeSequence: stateVersion.value + 1,
    sourceVersions: {}, projectionVersion: 'demo', verification: 'current', projectionObservationId: 1,
    jobsVersion: String(jobs.size), readBasis: 'recorded' }
}
function jobRecord(id: string) {
  const job = jobs.get(id)
  if (!job) throw new DemoProblem('这份执行记录不在当前演示中。', '返回工程维护，在当前页面执行一次示例操作。', 404)
  return { ...job, kind: 'engineering', status: 'succeeded', error: null, updatedAt: job.createdAt, requestId: 'demo-' + id }
}
function activityRows(id: string) {
  const job = jobRecord(id)
  return ['已受理工程操作。', job.result.message].map((text, i) => ({
    id: i + 1, updatedEventId: i + 1, createdAt: job.createdAt, kind: 'status', status: 'completed', exitCode: null, text,
  }))
}
function readProject(id: string) {
  const project = projectViews.find(row => row.record.id === id)
  if (!project) throw new DemoProblem('找不到该示例工程。', '从「产品工程」打开一个当前示例。', 404)
  return project
}
function respond(url: URL, body: Record<string, unknown>) {
  const path = url.pathname
  const state = sourceState()
  const [id, resource, item] = path.split('/').slice(3)
  if (path === '/api/bots' || path.startsWith('/api/bots/')) return botResponse(url, body, records)
  switch (path) {
    case '/api/agent/models': return { models: [] }
    case '/api/agent/runtime': return { available: true, model: null, message: '离线示例宿主' }
    case '/api/engineering/catalog': return catalog()
    case '/api/engineering/inspect': return inspect(String(body.root ?? ''))
    case '/api/engineering/preview': return prepare(body as unknown as EngineeringRequest)
    case '/api/engineering/execute': return jobRecord(execute(String(body.previewId)).id)
    case '/api/source-state': return state
    case '/api/node-session': return { version: processVersion, dataDir: '/demo/workbench', isDefaultDataDir: true, capabilities: [] }
    case '/api/system': return { version: { version: processVersion, target: '本地原型', bundleDigest },
      dataDir: '/demo/workbench', executable: '/demo/bin/yss', tools: [], storage: {}, databaseBytes: 0 }
    case '/api/snapshot': return { ...state, projects: projectViews, specs: [], tasks: [], stageRecords: [], history: [], savedViews: [], progress: {} }
    case '/api/workbench/catalog': return { ...state, projects: records, specs: [], savedViews: [] }
    case '/api/workbench/overview': return { ...state, projectCount: records.length, activeSpecCount: 0, reminders: {}, recent: [], activity: [],
      groups: { attention: emptyGroup, blocked: emptyGroup, doing: emptyGroup, source: emptyGroup } }
    case '/api/workbench/jobs': {
      const items = [...jobs.keys()].reverse().map(jobRecord)
      return { items, total: items.length, version: String(items.length) }
    }
    case '/api/workbench/refresh': return { requested: true, minimumObservationId: 1 }
    case '/api/work-items': return { ...state, ...emptyGroup, coverage: { total: 0, inactive: 0, closed: 0 } }
    case '/api/homes': return { homes: [] }
    case '/api/external': return []
    case '/api/jobs': return [...jobs.keys()].reverse().map(jobRecord)
    case '/api/requests': return emptyGroup
    case '/api/queue': return { items: [], settings: { version: 1, maxConcurrentProjects: 2, limit: 2 }, legacyPiQueues: [] }
  }
  if (path.startsWith('/api/projects/') && resource === 'summary') return { ...state, project: readProject(id) }
  if (path.startsWith('/api/projects/') && resource === 'directory-status') return { rootPath: readProject(id).record.rootPath, available: true, message: null }
  if (path.startsWith('/api/jobs/')) {
    if (!resource) return jobRecord(id)
    const rows = activityRows(id)
    if (resource === 'activities' && !item) return { items: rows, total: rows.length, hasOlder: false, cursor: rows.length,
      terminal: true, host: null, runId: null, latestMessage: null, pendingInputs: [] }
    if (resource === 'activities' && item && rows.some(row => row.id === Number(item))) return rows[Number(item) - 1]
    if (resource === 'event-page') {
      const after = Number(url.searchParams.get('after') ?? 0)
      const items = rows.filter(row => row.id > after).map(row => ({
        id: row.id, jobId: id, kind: row.id === 1 ? 'status' : 'finished', payload: { message: row.text }, createdAt: row.createdAt,
      }))
      return { items, hasMore: false, nextAfter: items.at(-1)?.id ?? after }
    }
  }
  if (path.startsWith('/api/receipts/') && resource === 'ack') return {}
  throw new DemoProblem('此功能超出 Profile 原型范围。', '可在工程维护中查看状态、预览和执行示例操作。', 422)
}
function updates(signal?: AbortSignal | null) {
  const encoder = new TextEncoder()
  let stop: (() => void) | undefined
  const body = new ReadableStream({
    start(controller) {
      const publish = () => controller.enqueue(encoder.encode(JSON.stringify(sourceState()) + '\n'))
      publish()
      stop = watch(stateVersion, publish)
      const close = () => { stop?.(); controller.close() }
      if (signal?.aborted) close()
      else signal?.addEventListener('abort', close, { once: true })
    },
    cancel() { stop?.() },
  })
  return new Response(body, { headers: { 'content-type': 'application/x-ndjson' } })
}
// The production pages use fetch. Every request in this document terminates in memory.
export function installDemoTransport() {
  window.fetch = async (input, init = {}) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'https://workbench.invalid')
    if (init.signal?.aborted) throw init.signal.reason
    if (url.pathname === '/api/changes') return updates(init.signal)
    try {
      const value = respond(url, typeof init.body === 'string' ? JSON.parse(init.body) : {})
      return Response.json(value)
    } catch (error) {
      if (!(error instanceof DemoProblem)) throw error
      return Response.json({ error: { message: error.message, context: { hint: error.hint } } }, { status: error.status })
    }
  }
}
