<script setup lang="ts">
import { computed, h, ref } from 'vue'
import { Files, RotateCcw, SlidersHorizontal } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import ActionBar from './kit/ActionBar.vue'
import BusinessList from './kit/BusinessList.vue'
import Surface from './kit/Surface.vue'
import { block, createScene } from './kit/scene'
import page from './page.oui?raw'

document.title = '资料审批 · 资料中心'
const seed = [
  { id: 'M-001', title: '季度经营分析资料', owner: '张明', complete: true },
  { id: 'M-002', title: '跨部门业务协作与异常处理说明', owner: '李华', complete: false },
  { id: 'M-003', title: '归档清单', owner: '王宁', complete: true },
]
type Entry = (typeof seed)[number]
const pending = ref(seed.slice()),
  selected = ref<string[]>([]),
  history = ref<string[]>([])
const failed = ref(false),
  role = ref('reviewer'),
  message = ref('')
const reason = (row: Entry) =>
  role.value !== 'reviewer' ? '当前角色无审批权限' : !row.complete ? '关联资料尚未补齐' : ''
function choose(row: Entry, checked: boolean) {
  if (reason(row)) return
  selected.value = selected.value.filter((k) => k !== row.id)
  if (checked) selected.value.push(row.id)
}
const eligible = computed(() =>
  pending.value.filter((row) => selected.value.includes(row.id) && !reason(row)),
)
const selectionHint = computed(() => {
  if (role.value !== 'reviewer' || eligible.value.length) return ''
  if (!pending.value.some((row) => !reason(row))) return '暂无可审批资料'
  return failed.value ? '请勾选失败项后重试' : '请先勾选待审批资料'
})
function process(action: string) {
  const targets = eligible.value.filter((r) => action === 'approve' || (failed.value && r.id === 'M-003'))
  if (!targets.length) return
  const rejected = targets.filter((r) => r.id === 'M-003' && !failed.value)
  const passed = targets.filter((r) => !rejected.includes(r))
  history.value.push(targets.map((r) => r.id + (passed.includes(r) ? ' 通过' : ' 失败')).join('　'))
  pending.value = pending.value.filter((r) => !passed.includes(r))
  selected.value = selected.value.filter((id) => !passed.some((r) => r.id === id))
  failed.value = pending.value.some((r) => r.id === 'M-003') && (failed.value || !!rejected.length)
  message.value =
    '已通过 ' + passed.length + ' 项' + (rejected.length ? '，M-003 模拟处理失败，请重试。' : '。')
}
const columns = { id: '资料编号', title: '资料名称', owner: '负责人', state: '处理状态' }
const scene = createScene(page, {
  ActionBar: block(
    (args) =>
      h(
        ActionBar,
        {
          actions: args
            .map((key) => ({
              key,
              label: key === 'retry' ? '重试失败项' : '批量通过',
              secondary: key === 'retry',
              disabled:
                key === 'retry'
                  ? !failed.value || !eligible.value.some((r) => r.id === 'M-003')
                  : !eligible.value.length,
            }))
            .filter((a) =>
              a.key === 'retry'
                ? failed.value
                : !failed.value || eligible.value.some((r) => r.id !== 'M-003'),
            ),
          onAction: process,
        },
        {
          default: () =>
            h('div', { class: 'selection-summary' }, [
              h('strong', '待处理资料 · ' + pending.value.length + '　已选 ' + selected.value.length),
              h('span', { role: 'status' }, selectionHint.value),
            ]),
        },
      ),
    ['approve', 'retry'],
  ),
  BusinessList: block(
    (args) =>
      h(
        BusinessList<Entry>,
        {
          rows: pending.value,
          selection: selected.value,
          columns: Object.fromEntries(
            args.filter((k) => k !== 'select').map((k) => [k, columns[k as keyof typeof columns]]),
          ),
          disabledReason: reason,
          onSelect: choose,
        },
        {
          state: ({ row }: { row: Entry }) =>
            h(
              'span',
              { class: 'tag ' + (reason(row) || (failed.value && row.id === 'M-003') ? 'amber' : '') },
              reason(row) || (failed.value && row.id === 'M-003' ? '失败 · 可重试' : '待审批'),
            ),
        },
      ),
    ['id', 'title', 'state', 'select'],
    ['owner'],
  ),
  Results: block(
    () =>
      h('section', { class: 'trace' }, [
        h('h2', '处理记录'),
        ...(history.value.length ? history.value : ['暂无操作记录']).map((line, i) =>
          h('p', history.value.length ? i + 1 + '　' + line : line),
        ),
      ]),
    ['history'],
  ),
})
const examples = computed(() => {
  const src = scene.page.value || page
  return {
    调整列顺序: src.replace('"id", "title"', '"title", "id"'),
    移除重试绑定: src.replace(', "retry"', ''),
    还原布局: page,
  }
})
function reset() {
  location.reload()
}
</script>
<template>
  <header class="appbar row">
    <span class="logo"><Files :size="19" /></span><strong>资料中心</strong
    ><span class="count">/　资料审批</span><span class="push" />
    <Button variant="outline" @click="scene.edit"><SlidersHorizontal />修改组合</Button
    ><Button variant="ghost" aria-label="重置样例" @click="reset"><RotateCcw /></Button>
  </header>
  <main class="frame">
    <div class="row">
      <h1>资料审批</h1>
      <span class="push" /><Tabs v-model="role"
        ><TabsList aria-label="体验身份"
          ><TabsTrigger value="reviewer">审批人</TabsTrigger
          ><TabsTrigger value="viewer">只读成员</TabsTrigger></TabsList
        ></Tabs
      >
    </div>
    <p role="status" class="alert" v-if="role === 'viewer'">当前角色无审批权限，仅可查看待处理资料。</p>
    <p v-else-if="message" role="status" :class="failed ? 'alert' : 'feedback'">{{ message }}</p>
    <section class="surface"><Surface :scene="scene" :examples="examples" /></section>
  </main>
</template>
<style>
.selection-summary {
  display: flex;
  flex-wrap: wrap;
  gap: 0 14px;
  align-items: center;
}
.selection-summary span {
  color: var(--yss-colors-text-secondary);
  font-size: 13px;
}
@media (max-width: 520px) {
  .selection-summary {
    flex-direction: column;
    align-items: flex-start;
    min-height: 44px;
    justify-content: center;
  }
}
.trace {
  border-top: 1px solid #e5eaf0;
  padding-top: 18px;
}
.trace p {
  margin-top: 12px;
  color: #56647b;
  font-variant-numeric: tabular-nums;
}
.frame > p {
  margin-top: 16px;
}
</style>
