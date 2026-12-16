<script setup lang="ts">
import { computed } from 'vue'
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import ProjectMark from './ProjectMark.vue'
import type { Project } from './projects'
const props = defineProps<{
  rows: Project[]
  mobile: boolean
  phase?: (row: Project) => string
}>()
const emit = defineEmits<{ open: [id: string] }>()
const month = defineModel<string>('month', { required: true })
const selected = defineModel<string>('selected', { required: true })
const weekdays = ['一', '二', '三', '四', '五', '六', '日']
const monthTitle = (key: string) =>
  key ? key.slice(0, 4) + ' 年 ' + Number(key.slice(5)) + ' 月' : '待安排'
const weekday = (date: string) =>
  '周' + weekdays[(new Date(date + 'T00:00:00Z').getUTCDay() + 6) % 7]
const groups = computed(() => {
  const result = new Map<string, Project[]>()
  for (const r of props.rows) {
    const key = r.x_due?.slice(0, 7) || ''
    if (!result.has(key)) result.set(key, [])
    result.get(key)!.push(r)
  }
  return [...result].map(([key, rows]) => ({ key, rows }))
})
const months = computed(() => groups.value.map((g) => g.key).filter(Boolean))
const index = computed(() => Math.max(0, months.value.indexOf(month.value)))
const current = computed(() => months.value[index.value])
const dates = computed(() => {
  const key = current.value
  if (!key) return []
  const first = new Date(key + '-01T00:00:00Z')
  const offset = (first.getUTCDay() + 6) % 7
  first.setUTCMonth(first.getUTCMonth() + 1, 0)
  const count = first.getUTCDate()
  const occupied = new Set(props.rows.map((r) => r.x_due))
  return Array.from({ length: 42 }, (_, i) => {
    const day = i - offset + 1
    const date = key + '-' + String(day).padStart(2, '0')
    return { date, day: day > 0 && day <= count ? day : null, active: occupied.has(date) }
  })
})
function jump(date: string) {
  selected.value = date
  const target = props.rows.find((r) => r.x_due === date)
  if (!target) return
  const el = document.querySelector<HTMLElement>(
    '.agenda [data-record="' + CSS.escape(target.id) + '"]',
  )
  el?.focus({ preventScroll: true })
  el?.scrollIntoView({ block: 'nearest' })
}
</script>
<template>
  <section class="schedule" :class="{ handheld: mobile }">
    <aside v-if="!mobile && current" class="month-panel" aria-label="按交付日期定位">
      <header>
        <strong aria-live="polite">{{ monthTitle(current) }}</strong>
        <Button
          variant="ghost"
          aria-label="上一个有交付的月份"
          :disabled="!index"
          @click="month = months[index - 1]"
          ><ChevronLeft
        /></Button>
        <Button
          variant="ghost"
          aria-label="下一个有交付的月份"
          :disabled="index === months.length - 1"
          @click="month = months[index + 1]"
          ><ChevronRight
        /></Button>
      </header>
      <div class="month-grid">
        <span v-for="d in weekdays" :key="d" class="weekday">{{ d }}</span>
        <template v-for="d in dates" :key="d.date">
          <Button
            v-if="d.active"
            variant="ghost"
            :aria-label="'定位 ' + d.date + ' 的交付项目'"
            :aria-pressed="selected === d.date"
            @click="jump(d.date)"
            >{{ d.day }}</Button
          >
          <span v-else>{{ d.day }}</span>
        </template>
      </div>
      <p><i aria-hidden="true" />点选标记日期，定位交付项目</p>
    </aside>
    <div class="agenda">
      <section v-for="group in groups" :key="group.key" class="month-block">
        <h2>
          {{ monthTitle(group.key) }}<small>{{ group.rows.length }} 个项目</small>
        </h2>
        <div
          v-for="row in group.rows"
          :key="row.id"
          class="row"
          :class="{ located: selected && selected === row.x_due }"
        >
          <time :datetime="row.x_due || undefined"
            >{{ row.x_due ? row.x_due.slice(-2) + ' 日' : '—'
            }}<small v-if="row.x_due">{{ weekday(row.x_due) }}</small></time
          >
          <ProjectMark v-if="!mobile" :id="row.id" />
          <Button :data-record="row.id" variant="link" @click="emit('open', row.id)">{{
            row.name
          }}</Button>
          <span v-if="phase" class="phase" :data-phase="row.x_phase">{{ phase(row) }}</span>
          <ChevronRight class="chevron" :size="16" aria-hidden="true" />
        </div>
      </section>
    </div>
  </section>
</template>
<style scoped>
.schedule {
  display: grid;
  grid-template-columns: 294px minmax(0, 1fr);
  align-items: start;
  gap: 18px;
}
.schedule.handheld,
.schedule:not(:has(.month-panel)) {
  display: block;
}
.month-panel,
.month-block {
  background: var(--yss-colors-surface);
  border: 1px solid var(--yss-colors-border);
  border-radius: var(--oui-panel-radius);
  box-shadow: var(--oui-shadow);
}
.month-panel {
  position: sticky;
  top: calc(var(--bar) + 18px);
  padding: 16px;
}
.month-panel header,
.month-panel p,
.month-block h2 {
  display: flex;
  align-items: center;
  gap: 6px;
}
.month-panel header strong {
  font-size: 16px;
  flex: 1;
}
.month-panel header button {
  width: 28px;
  padding: 0;
}
.month-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  grid-auto-rows: 36px;
  margin: 14px 0 4px;
  place-items: center;
  font-variant-numeric: tabular-nums;
}
.month-grid span {
  line-height: 36px;
  color: var(--brand-color-text-secondary);
}
.month-grid .weekday {
  font-size: 12px;
}
.month-grid button {
  position: relative;
  padding: 0;
  width: 32px;
  height: 32px;
  color: var(--yss-color-primary-control);
  font-weight: 600;
  border-radius: 50%;
  background: var(--yss-colors-primary-bg);
}
.month-grid button:hover {
  box-shadow: inset 0 0 0 1px var(--yss-color-primary-control);
}
.month-grid button[aria-pressed='true'] {
  background: var(--yss-color-primary-control);
  color: white;
}
.month-panel p {
  border-top: 1px solid var(--oui-divider);
  padding-top: 14px;
  font-size: 12px;
  color: var(--brand-color-text-secondary);
}
.month-panel i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--yss-color-primary-control);
}
.month-block {
  padding: 0 8px 8px;
}
.month-block + .month-block {
  margin-top: 16px;
}
.month-block h2 {
  margin: 0;
  padding: 15px 12px;
  font-size: 16px;
  gap: 12px;
}
.month-block small {
  font-weight: 400;
  font-size: 12px;
  color: var(--brand-color-text-secondary);
}
.month-block .row {
  gap: 14px;
  flex-wrap: nowrap;
  border-radius: 8px;
  padding: 10px 12px;
  min-height: 58px;
}
.month-block .row + .row::before {
  content: '';
  position: absolute;
  inset: 0 8px auto;
  height: 1px;
  background: var(--oui-divider);
  pointer-events: none;
}
.month-block .row.located {
  background: var(--yss-colors-primary-bg);
}
.month-block time {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 82px;
  font-size: 14px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.month-block .mark {
  width: 32px;
  height: 32px;
  border-radius: 9px;
}
.month-block .mark :deep(svg) {
  width: 18px;
  height: 18px;
}
.month-block .row button[data-slot] {
  font-size: 14px;
  line-height: 1.5;
  font-weight: 550;
  scroll-margin-block: calc(var(--bar) + 16px) 16px;
  flex: 1;
  min-width: 0;
}
.chevron {
  color: var(--brand-color-text-secondary);
  flex: none;
}
.handheld .row {
  gap: 10px;
  padding: 4px 6px;
  min-height: 54px;
}
.handheld .row button[data-slot] {
  font-size: 15px;
}
.handheld time {
  display: grid;
  min-width: 38px;
  gap: 1px;
}
.handheld h2 {
  padding: 14px 7px 8px;
}
.handheld .month-block {
  border: 0;
}
.month-block .phase {
  max-width: 30%;
  overflow-wrap: anywhere;
}
@media (width<950px), (pointer: coarse) {
  .month-panel {
    display: none;
  }
  .schedule {
    display: block;
  }
}
@media (width<360px) {
  .chevron {
    display: none;
  }
}
</style>
