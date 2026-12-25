import { onScopeDispose, ref, watch } from 'vue'
import { z } from 'zod'
import type { Revision } from './revision'

declare const __OPENUI_PROJECT_ID__: string
declare const __OPENUI_PROJECT_HASH__: string
const files = z.object({ page: z.string(), form: z.string() })
const snapshot = z.object({
  history: z.array(files).min(1),
  index: z.number().int().nonnegative(),
  visual: z.boolean().optional(),
  formMode: z.boolean().optional(),
  draft: files,
  editing: z.boolean(),
  target: z.number().int().optional(),
  registry: z.record(z.string(), z.unknown()).optional(),
  data: z.unknown(),
})
export const recordFields = z.record(z.string(), z.string())
export const records = z
  .array(recordFields.and(z.object({ id: z.string().min(1), name: z.string() })))
  .refine((rows) => new Set(rows.map((r) => r.id)).size === rows.length)

function openStore() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('yss-openui-recovery', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('sessions')
    request.onerror = () => reject(request.error)
    request.onblocked = () => reject(Error('存储升级被占用'))
    request.onsuccess = () => resolve(request.result)
  })
}

// One compare-and-write transaction per snapshot. A tombstone keeps old tabs
// from accidentally resurrecting a session after reset.
function exchange(db: IDBDatabase, key: string, expected?: number, body?: string) {
  return new Promise<{ version: number; body?: string; conflict?: boolean }>((resolve, reject) => {
    const tx = db.transaction('sessions', expected === undefined ? 'readonly' : 'readwrite')
    const store = tx.objectStore('sessions')
    const read = store.get(key)
    let result: { version: number; body?: string; conflict?: boolean }
    read.onsuccess = () => {
      const current = read.result ?? { version: 0 }
      if (expected === undefined) result = current
      else if (current.version !== expected) result = { version: current.version, conflict: true }
      else {
        result = { version: expected + 1, body }
        // Some storage providers reject writes synchronously, before onabort.
        try {
          store.put(result, key)
        } catch (error) {
          reject(error)
        }
      }
    }
    tx.oncomplete = () => resolve(result)
    tx.onabort = () => reject(tx.error)
  })
}

export function useRecovery<T>(
  scene: Revision,
  identity: () => string,
  capture: () => T,
  restore: (value: unknown) => void,
) {
  const revoked = ref(false)
  const ready = ref(false),
    issue = ref(''),
    conflict = ref(false),
    saving = ref(false)
  const scope = () =>
    JSON.stringify([
      location.pathname,
      __OPENUI_PROJECT_ID__,
      scene.options.name,
      scene.options.version,
      __OPENUI_PROJECT_HASH__,
      identity(),
    ])
  const key = scope()
  const allowed = () => !!identity() && scope() === key && (scene.options.access?.() ?? true)
  let db: IDBDatabase | undefined,
    version = 0,
    stopped = false,
    queued: string | undefined
  const asFiles = ({ page, form }: { page: string; form: string }) => ({ page, form })
  const serialize = () =>
    JSON.stringify({
      history: scene.history.value.map(asFiles),
      index: scene.index.value,
      visual: scene.visual.value,
      formMode: scene.formMode.value,
      draft: asFiles(scene.draft.value),
      editing: scene.editing.value,
      target: scene.target.value,
      registry: scene.options.registry?.(),
      data: capture(),
    })
  const failed = () => {
    issue.value = '本机保存不可用，当前修改仅保留在此页面。'
  }
  async function flush() {
    if (saving.value || conflict.value || !db || stopped || !allowed()) return
    saving.value = true
    try {
      while (queued !== undefined && !stopped && allowed()) {
        const body = queued
        queued = undefined
        const result = await exchange(db, key, version, body)
        version = result.version
        if (result.conflict) {
          conflict.value = true
          return
        }
        issue.value = ''
      }
    } catch {
      failed()
    } finally {
      saving.value = false
    }
  }
  function keepLocal() {
    if (!allowed() || scene.busy.value) return
    conflict.value = false
    queued = serialize()
    void flush()
  }
  async function reset() {
    if (!allowed() || saving.value || conflict.value) return
    stopped = true
    try {
      if (db) {
        const result = await exchange(db, key, version)
        if (result.conflict) {
          version = result.version
          stopped = false
          conflict.value = true
          return
        }
      }
      history.replaceState(null, '', location.pathname + location.search)
      location.reload()
    } catch {
      stopped = false
      issue.value = '无法清除本机记录，请稍后重试。'
    }
  }
  watch(
    allowed,
    (ok) => {
      if (!ok) {
        stopped = true
        revoked.value = true
        ready.value = false
        db?.close()
      }
    },
    { flush: 'sync' },
  )
  const stop = watch(
    () => (ready.value && !stopped && !scene.busy.value && allowed() ? serialize() : undefined),
    (body, prev) => {
      if (body !== undefined && (prev !== undefined || body !== initial)) {
        queued = body
        void flush()
      }
    },
    { flush: 'post' },
  )
  let initial = ''
  async function start() {
    if (!allowed()) {
      revoked.value = true
      return
    }
    try {
      db = await openStore()
      if (stopped) {
        db.close()
        return
      }
      const item = await exchange(db, key)
      if (stopped || !allowed()) return
      version = item.version
      if (item.body) {
        const saved = snapshot.parse(JSON.parse(item.body))
        scene.restore(saved, () => restore(saved.data))
      }
    } catch {
      if (db) {
        conflict.value = true
        issue.value = '本机版本无法恢复，请检查数据或选择保留当前页面。'
      } else failed()
    } finally {
      if (!stopped && allowed()) {
        initial = serialize()
        ready.value = true
      }
    }
  }
  void start()
  onScopeDispose(() => {
    stopped = true
    stop()
    db?.close()
  })
  return {
    ready,
    revoked,
    issue,
    conflict,
    saving,
    keepLocal,
    reset,
    reload: () => location.reload(),
  }
}
