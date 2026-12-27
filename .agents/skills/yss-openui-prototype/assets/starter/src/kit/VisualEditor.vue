<script setup lang="ts">
import { computed, ref, nextTick } from 'vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { readPage } from './document'
import type { Revision } from './revision'
import type { Field } from './fields'
const { scene } = defineProps<{ scene: Revision }>()
const doc = computed(() => (scene.candidate.value.design ? readPage(scene.draft.value.page) : null))
const current = ref('')
const slot = computed(() => current.value || doc.value?.order[0] || '')
const fields = computed<Record<string, Field>>(() =>
  doc.value && scene.draft.value.form ? JSON.parse(scene.draft.value.form).properties : {},
)
const names: Record<string, string> = {
  Layout: '布局',
  Records: '列表',
  Details: '详情',
  Editor: '编辑区',
  Schedule: '日程',
  Actions: '操作栏',
  add: '新增',
  copy: '复制末项',
  name: '名称',
  note: '备注',
  summary: '概览',
  cards: '卡片',
  filters: '筛选',
  navigation: '导航',
  list: '表格',
  date: '日期',
  open: '打开',
}
const label = (key: string) =>
  fields.value[key]?.['x-ui']?.label || fields.value[key]?.title || names[key] || key
const args = computed(() => doc.value?.nodes[slot.value] ?? [])
const optional = computed(() => [
  ...(scene.blocks[slot.value]?.optional ?? []),
  ...(['Records', 'Editor', 'Details'].includes(slot.value)
    ? Object.keys(fields.value).filter(
        (k) =>
          k.startsWith('x_') && !fields.value[k]['x-ui']?.views && !fields.value[k]['x-ui']?.after,
      )
    : []),
])
const drag = ref<{ group: string; index: number }>()
function move(group: string, from: number, to: number) {
  drag.value = undefined
  if (from === to || to < 0) return
  scene.change((d) => {
    const items = group ? d.nodes[group] : d.order
    if (to >= items.length || from >= items.length) return
    items.splice(to, 0, items.splice(from, 1)[0])
  })
  nextTick(() => document.getElementById('sort-' + group + '-' + to)?.focus())
}
function rename(key: string, event: Event) {
  const title = (event.target as HTMLInputElement).value.trim()
  scene.change((d, f) => {
    if (!key) {
      d.title = title || undefined
      return
    }
    const field = f.properties[key] as Field
    field['x-ui'] = { ...field['x-ui'], label: title || field.title }
  })
}
function toggle(key: string) {
  scene.change((d) => {
    const keys = d.nodes[slot.value]
    if (keys.includes(key)) keys.splice(keys.indexOf(key), 1)
    else keys.push(key)
  })
}
</script>
<template>
  <div v-if="doc" class="visual">
    <label
      >页面标题<Input
        aria-label="页面标题"
        maxlength="60"
        :placeholder="scene.options.name"
        :model-value="doc.title ?? ''"
        @change="rename('', $event)"
    /></label>
    <div class="groups">
      <section v-for="group in ['', slot]" :key="group">
        <strong>{{ group ? label(group) + ' · 参数与顺序' : '页面区块' }}</strong>
        <div
          v-for="(key, i) in group ? args : doc.order"
          :key="key"
          class="row sort"
          draggable="true"
          @dragstart="drag = { group, index: i }"
          @dragover.prevent
          @drop.prevent="drag?.group === group && move(group, drag.index, i)"
        >
          <button
            type="button"
            :id="'sort-' + group + '-' + i"
            :aria-pressed="group ? undefined : key === slot"
            :title="'拖动或按 Alt + 上下键调整顺序'"
            @keydown.alt.up.prevent="move(group, i, i - 1)"
            @keydown.alt.down.prevent="move(group, i, i + 1)"
            @click="!group && (current = key)"
          >
            ⠿ {{ label(key) }}
          </button>
          <Input
            v-if="group && key.startsWith('x_') && fields[key]"
            :aria-label="'显示名称 ' + key"
            :model-value="label(key)"
            @change="rename(key, $event)"
          />
          <Button
            variant="ghost"
            size="sm"
            :aria-label="'上移' + label(key)"
            :disabled="i === 0"
            @click="move(group, i, i - 1)"
            >↑</Button
          >
          <Button
            variant="ghost"
            size="sm"
            :aria-label="'下移' + label(key)"
            :disabled="i === (group ? args : doc.order).length - 1"
            @click="move(group, i, i + 1)"
            >↓</Button
          >
        </div>
      </section>
    </div>
    <div class="row">
      <Button v-for="key in optional" :key="key" variant="outline" size="sm" @click="toggle(key)"
        >{{ args.includes(key) ? '移除' : '加入' }}{{ label(key) }}</Button
      >
    </div>
  </div>
</template>
<style scoped>
.visual,
.groups,
section {
  display: grid;
  gap: 8px;
  min-width: 0;
}
.groups {
  grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
  align-items: start;
  gap: 16px;
}
.sort {
  border-bottom: 1px solid var(--yss-colors-border);
  padding: 3px 0;
}
.sort button:first-child {
  flex: 1;
  text-align: left;
  cursor: grab;
  font-size: 13px;
  padding: 5px;
}
.sort button[aria-pressed='true'] {
  background: var(--yss-colors-surface-subtle);
  color: var(--yss-color-primary-control);
}
.sort input {
  width: 38%;
}
@media (max-width: 580px) {
  .groups {
    grid-template-columns: 1fr;
  }
}
</style>
