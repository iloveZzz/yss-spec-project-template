import { computed, h, ref, shallowRef } from 'vue'
import { block } from './scene'
import BusinessList from './BusinessList.vue'
import ActionBar from './ActionBar.vue'
import BatchPrecheckSummary from './BatchPrecheckSummary.vue'
import BatchResultTable from './BatchResultTable.vue'

type Item = { id: string; title: string }
type Decision = { status: '成功' | '失败' | '冲突'; message: string; retryable: boolean }
export type Result = Item & Decision & { batch: number }
type Config<T> = {
  rows: T[]
  columns: Record<string, string>
  subject: string
  unit: string
  action: string
  pending: string
  selectionHint?: string
  retry: string
  forbid: () => string
  blocked: (row: T) => string
  decide: (row: T, retry: boolean) => Decision
}

// Local only. Keep immutable attempts separate from the latest result per object.
export function useBatch<T extends Item>(cfg: Config<T>) {
  const { unit, subject } = cfg
  let batches = 0
  const history = ref<{ action: string; items: Result[] }[]>([])
  const latest = computed(() => {
    const map = new Map<string, Result>()
    for (const attempt of history.value) for (const r of attempt.items) map.set(r.id, r)
    return map
  })
  const selected = ref<string[]>([])
  const onlyIssues = ref(false)
  const request = shallowRef<{ targets: T[]; retry: boolean; batch: number }>()
  const paused = ref(false)
  const pending = computed(() => cfg.rows.filter((row) => latest.value.get(row.id)?.status !== '成功'))
  const disabledReason = (row: T) => {
    const last = latest.value.get(row.id)
    return (
      cfg.blocked(row) ||
      (last && !last.retryable ? last.message : '') ||
      cfg.forbid() ||
      (request.value ? '处理中' : '')
    )
  }
  function choose(row: T, checked: boolean) {
    if (!pending.value.includes(row) || disabledReason(row)) return
    selected.value = selected.value.filter((id) => id !== row.id)
    if (checked) selected.value.push(row.id)
  }
  function eligible(retry: boolean) {
    return pending.value.filter(
      (row) =>
        selected.value.includes(row.id) && !disabledReason(row) && latest.value.has(row.id) === retry,
    )
  }
  const fresh = computed(() => eligible(false))
  const retries = computed(() => eligible(true))
  const waiting = computed(() =>
    request.value
      ? '处理中 · ' + request.value.targets.map((r) => r.id).join('、') + '，请等待结果返回。'
      : '',
  )
  const hint = computed(
    () =>
      cfg.forbid() ||
      (request.value ? '请等待本次处理完成' : '') ||
      (!pending.value.some((r) => !disabledReason(r))
        ? '暂无可处理' + subject
        : !selected.value.length
          ? pending.value.some((r) => !disabledReason(r) && !latest.value.has(r.id))
            ? (cfg.selectionHint ?? '请先勾选' + subject)
            : '请勾选失败项后重试'
          : ''),
  )
  const feedback = ref('')
  function finish(ticket = request.value) {
    if (!ticket || ticket !== request.value) return
    const items = ticket.targets.map((row) => ({
      id: row.id,
      title: row.title,
      batch: latest.value.get(row.id)?.batch ?? ticket.batch,
      ...cfg.decide(row, ticket.retry),
    }))
    history.value.push({ action: ticket.retry ? cfg.retry : cfg.action, items })
    selected.value = selected.value.filter(
      (id) => !items.some((r) => r.id === id && (r.status === '成功' || !r.retryable)),
    )
    feedback.value =
      items.length +
      ' ' +
      unit +
      ' · ' +
      items.map((r) => r.id + ' ' + r.status + '（' + r.message + '）').join('，')
    request.value = undefined
  }
  function submit(key: string) {
    if (request.value || !['submit', 'retry'].includes(key)) return
    const retry = key === 'retry'
    const targets = eligible(retry).map((row) => ({ ...row }))
    if (!targets.length) return
    const ticket = {
      targets,
      retry,
      batch: retry ? batches : ++batches,
    }
    feedback.value = ''
    request.value = ticket
    if (!paused.value) window.setTimeout(() => finish(ticket), 900)
  }
  const blocks = {
    ActionBar: block(
      (args) =>
        h(
          ActionBar,
          {
            actions: args
              .filter((k) => k !== 'precheck')
              .map((key) => {
                const retry = key === 'retry'
                const busy = request.value?.retry === retry
                return {
                  key,
                  busy,
                  label: busy ? '处理中…' : retry ? cfg.retry : cfg.action,
                  secondary: retry,
                  disabled: !(retry ? retries : fresh).value.length,
                }
              }),
            onAction: submit,
          },
          {
            default: () =>
              h(BatchPrecheckSummary, {
                total: selected.value.length,
                eligibleCount: fresh.value.length + retries.value.length,
                unit,
                split: { [cfg.pending]: fresh.value.length, 可重试: retries.value.length },
                hint: hint.value,
              }),
          },
        ),
      ['precheck', 'submit', 'retry'],
    ),
    BusinessList: block(
      (args) =>
        h(
          BusinessList<T>,
          {
            rows: pending.value,
            selection: selected.value,
            disabledReason,
            onSelect: choose,
            columns: Object.fromEntries(
              args.filter((k) => k !== 'select').map((k) => [k, cfg.columns[k]]),
            ),
          },
          {
            state: ({ row }: { row: T }) => {
              const last = latest.value.get(row.id)
              const reason = cfg.blocked(row)
              const busy = request.value?.targets.some((item) => item.id === row.id)
              return h(
                'span',
                { class: 'tag ' + (busy ? '' : reason || last ? 'amber' : '') },
                busy
                  ? '处理中'
                  : reason || (last?.retryable ? '失败 · 可重试' : last?.message || cfg.pending),
              )
            },
          },
        ),
      ['id', 'title', 'state', 'select'],
      Object.keys(cfg.columns).filter((k) => !['id', 'title', 'state'].includes(k)),
    ),
    Results: block(
      () =>
        h(
          BatchResultTable,
          {
            subject,
            unit,
            details: [...latest.value.values()],
            onlyIssues: onlyIssues.value,
            'onUpdate:onlyIssues': (v: boolean) => (onlyIssues.value = v),
          },
          {
            action: ({ row }: { row: Result }) =>
              !row.retryable
                ? '—'
                : cfg.forbid() ||
                  waiting.value ||
                  (selected.value.includes(row.id) ? cfg.retry : '勾选后重试'),
          },
        ),
      ['issues'],
    ),
    History: block(
      () =>
        h('section', { class: 'ledger', tabindex: -1 }, [
          h('h2', '处理记录'),
          !history.value.length ? h('p', '暂无操作记录') : null,
          ...history.value.map(({ action, items }, i) =>
            h('p', [
              h('b', i + 1 + '　' + action + ' · ' + items.length + ' ' + unit + '　'),
              items
                .map(
                  (r) =>
                    '批次 ' +
                    r.batch +
                    ' / ' +
                    r.id +
                    ' ' +
                    r.title +
                    ' · ' +
                    r.status +
                    '（' +
                    r.message +
                    '）',
                )
                .join('　'),
            ]),
          ),
        ]),
      ['history'],
    ),
  }
  return { blocks, waiting, paused, feedback, pending, finish: () => finish() }
}
