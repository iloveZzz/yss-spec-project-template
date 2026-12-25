<script setup lang="ts">
import { computed, watch } from 'vue'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import ClearField from './kit/ClearField.vue'
import { Input } from '@/components/ui/input'
import TablePagination from './kit/TablePagination.vue'
import BatchPrecheckSummary from './kit/BatchPrecheckSummary.vue'
import SingleSelect from './kit/SingleSelect.vue'
import { useSnapshot } from './kit/useSnapshot'
import type { Project } from './projects'
const props = defineProps<{ projects: Project[]; stages: { const: string; title: string }[] }>()
const state = defineModel<{
  open: boolean
  query: string
  stage: string
  page: number
  selected: string[]
  collapsed: string[]
  failed: string[]
  passed: string[]
}>({ required: true })
const size = 4
const source = useSnapshot(() =>
  props.projects.filter(
    (p) =>
      (!state.value.stage || p.x_phase === state.value.stage) &&
      p.name.toLowerCase().includes(state.value.query.trim().toLowerCase()),
  ),
)
const pages = computed(() => Math.max(1, Math.ceil((source.data.value?.length ?? 0) / size)))
watch([() => state.value.query, () => state.value.stage], () => {
  state.value.page = 1
  source.load(true)
})
watch(
  () => props.projects,
  () => source.load(true),
  { deep: true, immediate: true },
)
watch(source.data, (data) => {
  if (data) state.value.page = Math.min(state.value.page, pages.value)
})
const groups = computed(() => {
  const start = (state.value.page - 1) * size
  const rows = source.data.value?.slice(start, start + size) ?? []
  return [...new Set(rows.map((p) => p.x_phase))].map((stage) => ({
    stage,
    label: props.stages.find((o) => o.const === stage && stage)?.title ?? '其他',
    rows: rows.filter((p) => p.x_phase === stage),
  }))
})
const chosen = computed(() => props.projects.filter((p) => state.value.selected.includes(p.id)))
const eligible = computed(() => chosen.value.filter((p) => p.x_phase === 'review'))
const done = computed(() => chosen.value.filter((p) => p.x_phase === 'done').length)
function toggle(key: 'selected' | 'collapsed', id: string) {
  const list = state.value[key]
  state.value[key] = list.includes(id) ? list.filter((k) => k !== id) : [...list, id]
  if (key === 'selected') {
    state.value.failed = []
    state.value.passed = []
  }
}
// Simulate one recoverable failure in a mixed result. No write to the project store.
function preview() {
  const ids = eligible.value.map((p) => p.id)
  state.value.failed = ids.length > 1 ? ids.splice(-1) : []
  state.value.passed = ids
}
function clearSelection() {
  state.value.selected = []
  state.value.failed = []
  state.value.passed = []
}
function retry() {
  const retryable = eligible.value.filter((p) => state.value.failed.includes(p.id))
  state.value.passed = [...new Set([...state.value.passed, ...retryable.map((p) => p.id)])]
  state.value.failed = []
}
const names = (ids: string[]) =>
  eligible.value
    .filter((p) => ids.includes(p.id))
    .map((p) => p.name)
    .join('、')
</script>
<template>
  <Dialog v-model:open="state.open">
    <DialogContent class="review-panel">
      <DialogTitle>审批预览</DialogTitle>
      <DialogDescription
        >按阶段分组，跨页保留勾选。模拟待评审 → 已完成，不修改项目。</DialogDescription
      >
      <div class="row">
        <ClearField label="搜索项目" v-model="state.query"
          ><Input v-model="state.query" placeholder="搜索项目" aria-label="搜索项目"
        /></ClearField>
        <SingleSelect
          id="review-stage"
          label="项目阶段"
          placeholder="全部阶段"
          v-model="state.stage"
          :options="stages.filter((o) => o.const).map((o) => ({ label: o.title, value: o.const }))"
        />
      </div>
      <p v-if="source.loading.value" role="status">正在加载项目…</p>
      <p v-else-if="!groups.length">没有匹配的项目</p>
      <table v-else aria-label="按阶段选择项目">
        <thead>
          <tr>
            <th>阶段与项目</th>
            <th>交付日期</th>
          </tr>
        </thead>
        <tbody v-for="g in groups" :key="g.stage">
          <tr>
            <th colspan="2">
              <Button
                variant="ghost"
                :aria-expanded="!state.collapsed.includes(g.stage)"
                @click="toggle('collapsed', g.stage)"
                >{{ state.collapsed.includes(g.stage) ? '▸' : '▾' }} {{ g.label }}（{{
                  g.rows.length
                }}）</Button
              >
            </th>
          </tr>
          <tr v-for="r in g.rows" v-show="!state.collapsed.includes(g.stage)" :key="r.id">
            <td>
              <label
                ><Checkbox
                  :aria-label="r.name"
                  :model-value="state.selected.includes(r.id)"
                  @update:model-value="toggle('selected', r.id)"
                />{{ r.name }}</label
              >
            </td>
            <td>{{ r.x_due || '—' }}</td>
          </tr>
        </tbody>
      </table>
      <TablePagination v-if="source.data.value" v-model="state.page" :size="size" :pages="pages" />
      <BatchPrecheckSummary
        :total="chosen.length"
        :eligible-count="eligible.length"
        unit="项"
        :split="{ 已完成: done, 不可审批: chosen.length - eligible.length - done }"
        :hint="chosen.map((p) => p.name).join('、')"
      />
      <p v-if="names(state.passed)" role="status">预览通过 · {{ names(state.passed) }}</p>
      <p v-if="names(state.failed)" role="alert">模拟加载失败 · {{ names(state.failed) }}</p>
      <div class="row end">
        <Button
          variant="outline"
          @click="clearSelection"
          >清空选择</Button
        >
        <Button v-if="names(state.failed)" @click="retry">仅重试失败项</Button>
        <Button v-else :disabled="!eligible.length || source.loading.value" @click="preview"
          >预览流转</Button
        >
      </div>
    </DialogContent>
  </Dialog>
</template>
<style scoped>
:global(.review-panel[data-slot]) {
  max-height: 90dvh;
  overflow: auto;
  width: min(94vw, 620px);
  gap: 12px;
}
table {
  width: 100%;
  text-align: left;
  font-size: 14px;
}
td {
  padding: 5px 0;
  overflow-wrap: anywhere;
}
td:last-child {
  white-space: nowrap;
}
label {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-left: 20px;
}
</style>
