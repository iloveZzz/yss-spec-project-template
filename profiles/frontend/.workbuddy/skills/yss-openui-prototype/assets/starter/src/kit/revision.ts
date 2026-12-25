import { computed, nextTick, ref, shallowRef } from 'vue'
import { widget, options as fieldOptions, type Field } from './fieldValues'
import { createRuntime, type Block, type Layout } from './scene'
import { readPage, printPage, type Document } from './document'

declare const __OPENUI_PROJECT_HASH__: string
type Files = { page: string; form: string }
type Design = Files & Document & { rendered: string }
export type Change = (draft: Document, form: { properties: Record<string, unknown> }) => void
type Options = {
  name: string
  version: string
  form?: string
  resolve?: (nodes: Layout, form: Record<string, unknown>) => Layout
  impact?: (prev: Layout, next: Layout, previousForm: string, nextForm: string) => string[]
  restoreRegistry?: (registry: Record<string, unknown>) => () => void
  registry?: () => Record<string, Field>
  remember?: (form: string) => void
  check?: (nodes: Layout, form: Record<string, unknown>) => void
  losses?: (
    prev: Layout,
    next: Layout,
    previousForm: string,
    nextForm: string,
  ) => { object: string; field: string; value: string }[]
  applied?: (prev: Layout, next: Layout, previousForm: string, nextForm: string) => void
  waiting?: () => string
  changes?: Record<string, Change>
  access?: () => boolean
  focus?: () => void
}
const pretty = (value: unknown) => JSON.stringify(value, null, 2)
// JSON.parse normally drops earlier duplicate keys. Inspect member tokens only after syntax validation.
function parseForm(text: string) {
  const parsed = JSON.parse(text)
  const stack: Set<string>[] = []
  for (const match of text.matchAll(/"(?:[^"\\]|\\.)*"\s*:?|[{}]/g)) {
    const token = match[0]
    if (token === '{') stack.push(new Set())
    else if (token === '}') stack.pop()
    else if (token.endsWith(':')) {
      const key = JSON.parse(token.slice(0, -1)),
        keys = stack.at(-1)!
      if (key === '__proto__') throw Error('请勿使用保留标识 ' + key)
      if (keys.has(key)) throw Error('表单定义重复 · ' + key + '，请只保留一项')
      keys.add(key)
    }
  }
  return parsed
}
function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical)
  if (value && typeof value === 'object')
    return Object.fromEntries(
      Object.entries(value)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, v]) => [k, canonical(v)]),
    )
  return value
}
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
function compare(before: Design | undefined, after: Design) {
  if (!before) return ['首次组合 · ' + after.order.join('、')]
  const changes: string[] = []
  const previous = JSON.parse(before.form || '{}'),
    current = JSON.parse(after.form || '{}')
  const title = (k: string) =>
    current.properties?.[k]?.['x-ui']?.label ??
    current.properties?.[k]?.title ??
    previous.properties?.[k]?.['x-ui']?.label ??
    previous.properties?.[k]?.title ??
    k
  function diff(label: string, a: string[], b: string[]) {
    if (same(a, b)) return
    const added = b.filter((k) => !a.includes(k)).map(title)
    const removed = a
      .filter((k) => !b.includes(k))
      .map((k) => previous.properties?.[k]?.['x-ui']?.label ?? previous.properties?.[k]?.title ?? k)
    const reordered = !same(
      a.filter((k) => b.includes(k)),
      b.filter((k) => a.includes(k)),
    )
    const verb = [
      added.length ? '新增 ' + added.join('、') : '',
      removed.length ? '移除 ' + removed.join('、') : '',
      reordered ? '调序' : '',
    ]
      .filter(Boolean)
      .join('，')
    changes.push(label + ' · ' + verb + (b.length ? '　' + b.map(title).join(' / ') : ''))
  }
  if (before.title !== after.title)
    changes.push('标题 · ' + (before.title || '默认') + ' → ' + (after.title || '默认'))
  diff('工作区', before.order, after.order)
  for (const k of after.order) {
    diff(
      ({ Records: '列表', Details: '详情', Editor: '新增与编辑' } as Record<string, string>)[k] ??
        k,
      before.nodes[k],
      after.nodes[k],
    )
    if (before.ids[k] !== after.ids[k])
      changes.push(k + ' 引用 · ' + before.ids[k] + ' → ' + after.ids[k])
  }
  if (before.form !== after.form) {
    const { properties: a = {}, ...oldRules } = previous,
      { properties: b = {}, ...newRules } = current
    for (const k of new Set([...Object.keys(oldRules), ...Object.keys(newRules)])) {
      if (!same(oldRules[k], newRules[k]))
        changes.push(
          '表单规则 · ' +
            k +
            '　' +
            JSON.stringify(oldRules[k]) +
            ' → ' +
            JSON.stringify(newRules[k]),
        )
    }
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if (same(a[k], b[k])) continue
      const f = b[k] ?? a[k]
      const type = widget(f)
      if (a[k] && b[k]) {
        const from = a[k]['x-ui']?.label ?? a[k].title,
          to = b[k]['x-ui']?.label ?? b[k].title
        if (from !== to)
          changes.push('显示改名 · ' + from + ' → ' + to + '，保留标识 ' + k + ' 和已存值')
      }
      function summary(v: Field) {
        const items = fieldOptions(v),
          ui = v['x-ui']
        const labels = { list: '列表', detail: '详情', editor: '新增与编辑' }
        const details = [
          items ? items.map((o) => o.title + ' (' + o.const + ')').join('、') || '无可选项' : '',
          ui?.after ? '排在「' + title(ui.after) + '」后' : '',
          ui?.views ? ui.views.map((v) => labels[v]).join('、') || '全部隐藏' : '',
          ui?.placeholder ? '提示「' + ui.placeholder + '」' : '',
          v.readOnly ? '只读' : '',
        ]
        return details.filter(Boolean).join('，')
      }
      const left = a[k] ? summary(a[k]) : '',
        right = b[k] ? summary(b[k]) : ''
      const change = (!b[k] ? '移除' : !a[k] ? '新增' : '修改') + ' · ' + title(k) + ' · ' + type
      if (!a[k] || !b[k]) changes.push([change, left || right].filter(Boolean).join('　'))
      else if (left !== right)
        changes.push(change + '　' + (left || '默认') + ' → ' + (right || '默认'))
      else if ((a[k]['x-ui']?.label ?? a[k].title) === (b[k]['x-ui']?.label ?? b[k].title))
        changes.push(change + '　' + JSON.stringify(a[k]) + ' → ' + JSON.stringify(b[k]))
    }
  }
  if (before.page !== after.page && before.rendered === after.rendered)
    changes.push('页面声明已调整，实际布局由字段展示范围和位置决定')
  return changes
}

// Only digests of local sources travel with the design. No user state in the history or bundle.
const sources = import.meta.glob(
  [
    '../**/*.vue',
    '../**/*.ts',
    '../**/*.css',
    '../**/*.js',
    '../field-history.json',
    '../../package.json',
  ],
  {
    query: '?raw&designHash',
    import: 'default',
    eager: true,
  },
)
async function digest(text: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(bytes), (n) => n.toString(16).padStart(2, '0')).join('')
}
export const canTransfer = !!globalThis.crypto?.subtle
let fingerprint: Promise<string> | undefined
const capability = () =>
  (fingerprint ??= digest(
    JSON.stringify(Object.entries(sources).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))),
  ))
type Packet = {
  source: string
  version: string
  base: Record<string, string>
  changes: Partial<Files>
}
export function createRevision(initial: string, blocks: Record<string, Block>, opts: Options) {
  let fault = ''
  const generation = ref(0),
    editorKey = ref(0)
  const display = Object.fromEntries(
    Object.entries(blocks).map(([name, spec]) => [
      name,
      {
        ...spec,
        render(args: string[]) {
          if (fault === name) {
            fault = ''
            throw Error(name + ' 模拟组件接替失败')
          }
          return spec.render(args)
        },
      },
    ]),
  )
  const { library, parse } = createRuntime(display)
  const origin = { page: initial, form: opts.form ?? '' }
  const live = shallowRef<Design>(),
    history = shallowRef<Design[]>([]),
    index = ref(-1)
  const visual = ref(false),
    formMode = ref(false)
  const editing = ref(false),
    busy = ref(false),
    error = ref(''),
    notice = ref(''),
    simulate = ref(false)
  const draft = ref({ ...origin }),
    waiting = computed(() => opts.waiting?.() || '')
  const imported = shallowRef<Packet>(),
    preview = shallowRef<Packet>()
  const pending = shallowRef<() => void>(),
    target = ref<number>(),
    consent = ref('')
  const page = computed(() => live.value?.rendered || '')
  const layout = computed(() => live.value?.nodes || {})
  const dirty = computed(
    () =>
      draft.value.page !== (live.value?.page ?? initial) ||
      draft.value.form !== (live.value?.form ?? origin.form),
  )
  function compile(files: Files): Design {
    if (opts.access && !opts.access()) throw Error('权限已收回')
    const doc = readPage(files.page)
    const page = printPage(doc)
    parse(printPage({ ...doc, title: undefined }))
    let form
    try {
      form = parseForm(files.form || '{}')
    } catch (e) {
      if (e instanceof SyntaxError) throw Error('表单 JSON 格式错误，请检查引号和逗号')
      throw e
    }
    if (!!files.form !== !!opts.form) throw Error('表单定义缺失或不适用于此页')
    opts.check?.(doc.nodes, form)
    const nodes = opts.resolve?.(doc.nodes, form) ?? doc.nodes
    const rendered = printPage({ ...doc, nodes, title: undefined })
    if (rendered !== page) parse(rendered)
    return { ...doc, nodes, page, rendered, form: files.form ? pretty(canonical(form)) : '' }
  }
  const candidate = computed(() => {
    try {
      const design = compile(draft.value)
      const losses = live.value
        ? (opts.losses?.(live.value.nodes, design.nodes, live.value.form, design.form) ?? [])
        : []
      const impact =
        live.value && opts.impact
          ? opts.impact(live.value.nodes, design.nodes, live.value.form, design.form)
          : []
      return { design, losses, impact, changes: compare(live.value, design), issue: '' }
    } catch (e) {
      return { issue: String(e), changes: [], losses: [], impact: [] }
    }
  })
  function resetDraft(source: Files = live.value ?? origin) {
    draft.value = { page: source.page, form: source.form }
    target.value = undefined
    imported.value = undefined
    pending.value = undefined
    error.value = notice.value = consent.value = ''
  }
  function edit() {
    editing.value = true
  }
  function cancel() {
    if (busy.value) return
    simulate.value = false
    resetDraft()
    editing.value = false
    if (!live.value) error.value = candidate.value.issue
    else opts.focus?.()
  }
  function update(key: keyof Files, value: string) {
    if (busy.value || imported.value || target.value !== undefined) return
    draft.value[key] = value
    error.value = notice.value = consent.value = ''
    pending.value = undefined
  }
  function change(fn: Change) {
    if (busy.value || pending.value || target.value !== undefined || imported.value) return
    if (!candidate.value.design) {
      error.value = candidate.value.issue
      return
    }
    try {
      const doc = readPage(draft.value.page),
        form = JSON.parse(draft.value.form || '{}')
      fn(doc, form)
      const next = { page: printPage(doc), form: opts.form ? pretty(form) : '' }
      const checked = compile(next)
      if (!compare(candidate.value.design, checked).length) {
        notice.value = '已符合目标，无需重复修改'
        error.value = ''
        return
      }
      resetDraft(next)
    } catch (e) {
      error.value = String(e)
    }
  }
  function guard(fn: () => void, allowPreview = false) {
    if ((waiting.value && (!allowPreview || dirty.value)) || busy.value) {
      error.value = waiting.value
      return
    }
    if (dirty.value) pending.value = fn
    else fn()
  }
  function step(delta: number) {
    const i = index.value + delta,
      previous = history.value[i]
    if (!previous) return
    guard(() => {
      resetDraft(previous)
      target.value = i
    })
  }
  async function baseline(d: Files) {
    return {
      页面: await digest(d.page),
      表单: await digest(d.form),
      组件及绑定: await capability(),
    }
  }
  async function download() {
    if (!canTransfer) return
    const start = history.value[0],
      current = live.value
    if (!start || !current || (opts.access && !opts.access())) return
    const changes: Partial<Files> = {}
    for (const key of ['page', 'form'] as const)
      if (start[key] !== current[key]) changes[key] = current[key]
    const data: Packet = {
      source: opts.name,
      version: opts.version,
      base: await baseline(start),
      changes,
    }
    if (live.value !== current || (opts.access && !opts.access())) return
    saveFile(data, '设计变化')
  }
  async function freeze() {
    if (!canTransfer) return
    const current = live.value
    if (!current || busy.value || waiting.value || (opts.access && !opts.access())) return
    const entries = []
    for (const key of ['page', 'form'] as const) {
      if (origin[key])
        entries.push({
          origin: await digest(origin[key].replaceAll('\r\n', '\n')),
          text: current[key],
        })
    }
    const payload = {
      format: 'openui-project/2',
      base: __OPENUI_PROJECT_HASH__,
      entries,
      registry: opts.registry?.(),
    }
    const checksum = await digest(JSON.stringify(payload))
    if (live.value !== current || waiting.value || busy.value || (opts.access && !opts.access()))
      return
    saveFile({ payload, checksum }, '工程副本')
    notice.value = '已导出生效设计。请在原工程运行 node project.mjs 导出文件 新目录。'
  }
  function saveFile(data: unknown, suffix: string) {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([pretty(data)], { type: 'application/json' }))
    link.download = opts.name + '-' + suffix + '.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }
  async function verify(packet: Packet) {
    const before = live.value
    if (!before || packet?.source !== opts.name || packet.version !== opts.version)
      throw Error(opts.name + ' 页面来源或能力版本不符')
    const base = await baseline(before)
    for (const [key, value] of Object.entries(base))
      if (packet.base?.[key] !== value) throw Error(key + '基线缺失或冲突，请使用相符的工程副本')
    if (
      Object.keys(packet).some((k) => !['base', 'changes', 'source', 'version'].includes(k)) ||
      !packet.changes ||
      Array.isArray(packet.changes) ||
      typeof packet.changes !== 'object' ||
      Object.entries(packet.changes).some(
        ([k, v]) => !['page', 'form'].includes(k) || typeof v !== 'string',
      )
    )
      throw Error('设计变化无法识别，请重新导出')
    if (live.value !== before) throw Error('预览期间页面已改变，请重新核对')
    return compile({ page: before.page, form: before.form, ...packet.changes })
  }
  async function load(file: File) {
    if (!canTransfer) return
    try {
      const packet = JSON.parse(await file.text())
      const design = await verify(packet)
      preview.value = packet
      guard(() => {
        resetDraft(design)
        imported.value = packet
      }, true)
    } catch (e) {
      error.value = '导入失败 · ' + String(e)
    }
  }
  async function inspect(packet: Packet) {
    try {
      const design = await verify(packet)
      guard(() => {
        resetDraft(design)
        imported.value = packet
      }, true)
    } catch (e) {
      error.value = String(e)
    }
  }
  function fail(message: string) {
    error.value = message + '。请修正组合后重试'
    consent.value = ''
    editing.value = true
  }
  async function apply() {
    if (busy.value || waiting.value || pending.value) return
    const before = live.value
    const proposal = candidate.value
    if (!proposal.design) {
      error.value = proposal.issue
      return
    }
    if (!proposal.changes.length) {
      notice.value = '已符合当前设计，未增加历史'
      return
    }
    busy.value = true
    error.value = ''
    try {
      const next = imported.value ? await verify(imported.value) : compile(draft.value)
      if (waiting.value) throw Error(waiting.value)
      const losses = before
        ? (opts.losses?.(before.nodes, next.nodes, before.form, next.form) ?? [])
        : []
      const token = JSON.stringify([next.page, next.form, losses])
      if (losses.length && consent.value !== token) {
        consent.value = token
        notice.value = '请核对以下最新输入，再确认放弃'
        return
      }
      if (simulate.value) {
        fault = next.order[0]
        simulate.value = false
      }
      live.value = next
      await nextTick()
      // Vue Lang emits renderer errors after the post-flush commit.
      await new Promise<void>((resolve) => setTimeout(resolve, 0))
      if (fault) throw Error(fault + ' 模拟组件接替失败')
      if (error.value) throw Error(error.value)

      if (
        waiting.value ||
        (before &&
          !same(losses, opts.losses?.(before.nodes, next.nodes, before.form, next.form) ?? []))
      )
        throw Error('业务现场已更新，请重新核对')
      if (opts.access && !opts.access()) throw Error('权限已收回')
      if (before) opts.applied?.(before.nodes, next.nodes, before.form, next.form)
      opts.remember?.(next.form)
      if (target.value === undefined) {
        history.value = [...history.value.slice(0, index.value + 1), next]
        index.value++
      } else index.value = target.value
      resetDraft()
      editing.value = false
      opts.focus?.()
    } catch (e) {
      fault = ''
      if (live.value !== before) {
        live.value = before
        generation.value++
        // Let any restored panel mount its focus scope before returning to the editor.
        await nextTick()
        await new Promise<void>((resolve) => setTimeout(resolve, 0))
        editorKey.value++
      }
      if (!error.value) fail(String(e))
    } finally {
      busy.value = false
    }
  }
  try {
    live.value = compile(origin)
    opts.remember?.(live.value.form)
    history.value = [live.value]
    index.value = 0
    resetDraft()
  } catch (e) {
    error.value = String(e)
  }
  function restore(
    saved: {
      visual?: boolean
      formMode?: boolean
      history: Files[]
      index: number
      draft: Files
      editing: boolean
      target?: number
      registry?: Record<string, unknown>
    },
    restoreData: () => void,
  ) {
    const designs = saved.history.map(compile)
    const current = designs[saved.index]
    if (!current || !same([designs[0].page, designs[0].form], [live.value?.page, live.value?.form]))
      throw Error('设计基线已变化')
    if (saved.target !== undefined && !designs[saved.target]) throw Error('无效历史位置')
    const rollback = opts.restoreRegistry?.(saved.registry ?? {})
    const before = live.value
    try {
      for (const d of designs) opts.remember?.(d.form)
      live.value = current
      restoreData()
    } catch (e) {
      live.value = before
      rollback?.()
      throw e
    }
    history.value = designs
    index.value = saved.index
    resetDraft(saved.target === undefined ? saved.draft : designs[saved.target])
    target.value = saved.target
    visual.value = saved.visual ?? false
    formMode.value = saved.formMode ?? false
    editing.value = saved.editing
  }
  return {
    blocks,
    visual,
    formMode,
    restore,
    generation,
    editorKey,
    library,
    page,
    layout,
    editing,
    edit,
    cancel,
    live,
    draft,
    dirty,
    update,
    change,
    options: opts,
    candidate,
    error,
    notice,
    busy,
    waiting,
    step,
    index,
    history,
    target,
    pending,
    apply,
    consent,
    fail,
    simulate,
    download,
    freeze,
    load,
    preview,
    inspect,
    imported,
    resetDraft,
  }
}
export type Revision = ReturnType<typeof createRevision>
