<script setup lang="ts">
import { z } from 'zod'
import RecoveryNotice from './kit/RecoveryNotice.vue'
import { useRecovery, records, recordFields } from './kit/recovery'
import ThemePicker from '@/appearance/ThemePicker.vue'
import { computed, h, reactive, ref, nextTick, watch } from 'vue'
import { createReusableTemplate, useMediaQuery, useTimeoutFn } from '@vueuse/core'
import {
  Layers,
  FolderKanban,
  Star,
  CalendarDays,
  NotebookPen,
  ChevronRight,
  ArrowLeft,
  ChevronLeft,
  CircleCheck,
  Search,
  Plus,
  SlidersHorizontal,
  RotateCcw,
  Monitor,
  Smartphone,
  Pencil,
  SearchX,
} from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableRow,
  TableHead,
  TableHeader,
  TableCell,
} from '@/components/ui/table'
import WorkspaceShell from './kit/WorkspaceShell.vue'
import ConfirmAction from './kit/ConfirmAction.vue'
import ViewDeck from './kit/ViewDeck.vue'
import RevisionSurface from './kit/RevisionSurface.vue'
import SchemaFields from './kit/SchemaFields.vue'
import RecordFields from './kit/RecordFields.vue'
import ClearField from './kit/ClearField.vue'
import { createFields, fieldBlock } from './kit/fields'
import { block } from './kit/scene'
import { createRevision } from './kit/revision'
import { move } from './kit/document'
import { useWorkspacePages } from './kit/useWorkspacePages'
import { sampleProjects, type Project } from './projects'
import { defineAsyncComponent } from 'vue'
const ReviewTree = defineAsyncComponent(() => import('./ReviewTree.vue'))
const reviewState = z.object({
  open: z.boolean(),
  query: z.string(),
  stage: z.string(),
  page: z.number().int().positive(),
  selected: z.array(z.string()),
  collapsed: z.array(z.string()),
  failed: z.array(z.string()),
  passed: z.array(z.string()),
})
const review = ref<z.infer<typeof reviewState>>({
  open: false,
  query: '',
  stage: '',
  page: 1,
  selected: [],
  collapsed: [],
  failed: [],
  passed: [],
})
const DeliverySchedule = defineAsyncComponent(() => import('./DeliverySchedule.vue'))
import ProjectMark from './ProjectMark.vue'
import fieldHistory from './field-history.json?raw'
import page from './page.oui?raw'
import initial from './project.form.schema.json?raw'
import './workspace.css'

type Values = Record<string, string>
const projects = ref(sampleProjects())
const favorites = reactive(new Set(['P101', 'P104', 'P106']))
const drafts = reactive(new Map<string, Values>())
const errors = ref<Values>({})
const pages = computed(() => [
  { key: 'all', label: '全部项目', icon: FolderKanban, count: projects.value.length },
  { key: 'stars', label: '我的收藏', icon: Star, count: favorites.size },
  { key: 'calendar', label: '交付日程', icon: CalendarDays },
  { key: 'drafts', label: '草稿箱', icon: NotebookPen, count: drafts.size },
])
const lookup = (id: string) => projects.value.find((r) => r.id === id)
const requestedHash = location.hash
const { route, navigate, warning, recheck } = useWorkspacePages(
  () => pages.value.map((p) => p.key),
  (id, view) => (id === 'new' ? view === 'edit' : !!lookup(id)),
)
const current = computed(() => pages.value.find((item) => item.key === route.value.page)!)
const narrow = useMediaQuery('(width < 720px)')
const phone = ref(new URLSearchParams(location.search).get('mode') === 'mobile')
const mobile = computed(() => narrow.value || phone.value)
const compact = ref(true)
const discardOpen = ref(false)
const resetOpen = ref(false)
const filters = reactive<Record<string, string>>({})
const query = computed({
  get: () => filters[current.value.key] ?? '',
  set: (v) => (filters[current.value.key] = v),
})
const viewOverride = ref<'cards' | 'list'>()
const editingId = computed(() => route.value.id)
const active = computed(() => lookup(editingId.value))
const draft = computed(() => drafts.get(editingId.value) ?? active.value ?? {})
const message = ref('')
const { start: dismiss } = useTimeoutFn(() => (message.value = ''), 2400, { immediate: false })
function announce(text: string) {
  message.value = text
  dismiss()
}
const [DefineProjects, Projects] = createReusableTemplate()
const [DefineDetails, Details] = createReusableTemplate()
const [DefineSchedule, Schedule] = createReusableTemplate()
const [DefineEditor, Editor] = createReusableTemplate()
const core = {
  type: 'object',
  required: ['name'],
  properties: {
    name: { type: 'string', title: '项目名称' },
    note: { type: 'string', title: '备注', 'x-widget': 'textarea' },
  },
}
const access = () => true
const fields = createFields(
  JSON.stringify(core),
  { list: 'Records', detail: 'Details', edit: 'Editor' },
  access,
  JSON.parse(fieldHistory),
  {
    teamsByStage: (stage) =>
      stage === 'research' ? ['product', 'design'] : ['design', 'ops', 'product', 'dev'],
  },
)
const listFirst = (slots: string[]) => slots.indexOf('list') < slots.indexOf('cards')
const requiredStages = [
  { text: '进行中', key: 'active' },
  { text: '待评审', key: 'review' },
  { text: '已完成', key: 'done' },
]
const scene = createRevision(
  page,
  {
    Layout: block(() => null, ['navigation', 'filters', 'cards', 'list'], ['summary']),
    Records: fieldBlock(
      () => (route.value.view === 'index' && route.value.page !== 'calendar' ? h(Projects) : null),
      ['name'],
      ['note'],
    ),
    Schedule: block(
      () => (route.value.view === 'index' && route.value.page === 'calendar' ? h(Schedule) : null),
      ['date', 'open'],
    ),
    Details: fieldBlock(
      () => (route.value.view === 'detail' && active.value ? h(Details) : null),
      ['name'],
      ['note'],
    ),
    Editor: fieldBlock(() => (route.value.view === 'edit' ? h(Editor) : null), ['name'], ['note']),
  },
  {
    name: '项目空间',
    version: '1',
    form: initial,
    access,
    ...fields.bindings(() => projects.value),
    check(nodes, form) {
      fields.check(nodes, form)
      const phase = (
        form.properties as Record<string, { oneOf?: { const: string; title: string }[] }>
      ).x_phase
      if (
        !phase?.oneOf ||
        !requiredStages.every(({ key, text }) =>
          phase.oneOf?.some((o) => o.const === key && o.title === text),
        )
      )
        throw Error('项目概览依赖进行中、待评审和已完成阶段')
      if (
        (form.properties as Record<string, { 'x-widget'?: string }>).x_due?.['x-widget'] !== 'date'
      )
        throw Error('交付日程依赖 x_due 日期定义')
    },
    changes: {
      列表优先: ({ nodes }) => move(nodes.Layout, 'list'),
      卡片优先: ({ nodes }) => move(nodes.Layout, 'cards'),
      隐藏概览: ({ nodes }) => {
        nodes.Layout = nodes.Layout.filter((k) => k !== 'summary')
      },
      显示概览: ({ nodes }) => {
        if (!nodes.Layout.includes('summary')) nodes.Layout.push('summary')
      },
      交付日期前移: ({ nodes }) => move(nodes.Records, 'x_due', 'name'),
    },
    losses: (prev, next, a, b) =>
      Array.from(drafts).flatMap(([id, data]) =>
        fields.losses(
          prev,
          next,
          a,
          b,
          (lookup(id)?.name ?? '新项目') + ' · ' + id,
          data,
          lookup(id) ?? {},
        ),
      ),
    applied(prev, next, a, b) {
      for (const [id, data] of drafts) fields.reconcile(prev, next, a, b, data, lookup(id) ?? {})
      if (listFirst(prev.Layout) !== listFirst(next.Layout)) viewOverride.value = undefined
      errors.value = {}
    },
  },
)
const layout = scene.layout
const schema = computed(() => fields.parse(scene.live.value?.form ?? initial))
const columns = computed(() => layout.value.Records ?? [])
const title = (key: string) => schema.value.properties[key].title
const value = (r: Project, k: string) => fields.display(schema.value, k, r[k]) || '—'
const defaultView = computed(() => (listFirst(layout.value.Layout ?? []) ? 'list' : 'cards'))
const view = computed({
  get: () => viewOverride.value ?? defaultView.value,
  set: (v: 'list' | 'cards') => (viewOverride.value = v),
})
const items = computed<Project[]>(() => {
  if (current.value.key === 'stars') return projects.value.filter((r) => favorites.has(r.id))
  if (current.value.key === 'drafts')
    return Array.from(drafts, ([id, data]) => ({
      ...data,
      id,
      name: data.name?.trim() || '未命名项目',
    }))
  return projects.value
})
const phase = ref('')
const summary = computed(
  () => current.value.key === 'all' && layout.value.Layout?.includes('summary'),
)
const phaseOptions = computed(() => [
  { const: '', title: '全部' },
  ...(schema.value.properties.x_phase.oneOf ?? []),
])
watch([phaseOptions, () => layout.value.Layout], () => {
  if (
    !layout.value.Layout?.includes('summary') ||
    !phaseOptions.value.some((o) => o.const === phase.value)
  )
    phase.value = ''
})
const matches = computed(() =>
  items.value.filter((r) =>
    r.name.toLocaleLowerCase().includes(query.value.trim().toLocaleLowerCase()),
  ),
)
const visible = computed(() =>
  summary.value && phase.value
    ? matches.value.filter((r) => r.x_phase === phase.value)
    : matches.value,
)
function clearFilters() {
  query.value = ''
  if (summary.value) phase.value = ''
  document.getElementById('project-search')?.focus()
}
const month = ref('')
const selectedDate = ref('')
const filtered = computed(() => Boolean(query.value.trim() || (summary.value && phase.value)))
const pageCount = computed(() =>
  current.value.key === 'calendar' ? projects.value.length : visible.value.length,
)
const emptyTitle = computed(() =>
  filtered.value
    ? '没有匹配的项目'
    : current.value.key === 'drafts'
      ? '暂无草稿'
      : current.value.key === 'stars'
        ? '还没有收藏项目'
        : '暂无项目',
)
const timeline = computed(() =>
  [...projects.value].sort((a, b) =>
    (a.x_due || '待安排').localeCompare(b.x_due || '待安排', 'en'),
  ),
)
function change(key: string, v: string) {
  const next = { ...draft.value, [key]: v }
  if (layout.value.Editor.some((k) => (next[k] ?? '') !== (active.value?.[k] ?? '')))
    drafts.set(editingId.value, next)
  else drafts.delete(editingId.value)
  delete errors.value[key]
}
function go(id: string, editing = false) {
  navigate(
    current.value.key,
    editing || id === 'new' || current.value.key === 'drafts' ? 'edit' : 'detail',
    id,
  )
}
function back() {
  navigate(current.value.key)
}
function requestCancel() {
  if (drafts.has(editingId.value)) discardOpen.value = true
  else back()
}
function cancel() {
  drafts.delete(editingId.value)
  back()
}
function save() {
  const data = draft.value
  const name = data.name?.trim()
  errors.value = fields.validate(schema.value, layout.value, data, active.value ?? {})
  if (!name) errors.value.name = '请输入项目名称'
  const first = layout.value.Editor.find((k) => errors.value[k])
  if (first) {
    nextTick(() => document.getElementById('project-' + first)?.focus())
    return
  }
  const row: Project = {
    id: 'P' + (101 + projects.value.length),
    ...active.value,
    ...fields.patch(schema.value, layout.value, data, active.value ?? {}),
    name,
  }
  if (active.value?.x_due === selectedDate.value && row.x_due !== selectedDate.value)
    selectedDate.value = ''
  if (active.value) Object.assign(active.value, row)
  else projects.value.unshift(row)
  drafts.delete(editingId.value)
  navigate(current.value.key === 'drafts' ? 'all' : current.value.key, 'detail', row.id, true)
  announce('已保存项目')
}
function star(id: string) {
  const removing = favorites.has(id) && current.value.key === 'stars'
  const index = visible.value.findIndex((row) => row.id === id)
  if (favorites.has(id)) favorites.delete(id)
  else favorites.add(id)
  announce(favorites.has(id) ? '已加入收藏' : '已取消收藏')
  if (removing)
    nextTick(() => {
      const buttons = document.querySelectorAll<HTMLElement>('.project-page .pin')
      const next =
        buttons[Math.min(index, buttons.length - 1)] ?? document.getElementById('project-search')
      next?.focus({ preventScroll: true })
    })
}
function reset() {
  void recovery.reset()
}
const heading = computed(() =>
  route.value.view === 'index'
    ? current.value.label
    : route.value.view === 'edit'
      ? active.value
        ? '编辑项目'
        : '新增项目'
      : active.value?.name,
)
watch(
  route,
  () => {
    errors.value = {}
    discardOpen.value = resetOpen.value = false
    message.value = ''
    document.title = heading.value + ' · 项目空间'
  },
  { immediate: true, flush: 'sync' },
)
const recovery = useRecovery(
  scene,
  () => 'local',
  () => ({
    review: review.value,
    projects: projects.value,
    stars: [...favorites],
    drafts: [...drafts],
    filters,
    route: route.value,
    phase: phase.value,
    month: month.value,
    date: selectedDate.value,
    view: viewOverride.value,
    phone: phone.value,
    compact: compact.value,
  }),
  (raw) => {
    const value = z
      .object({
        review: reviewState.optional(),
        projects: records,
        stars: z.array(z.string()),
        drafts: z.array(z.tuple([z.string(), recordFields])),
        filters: recordFields,
        route: z.object({
          page: z.string(),
          view: z.enum(['index', 'detail', 'edit']),
          id: z.string(),
        }),
        phase: z.string(),
        month: z.string(),
        date: z.string(),
        view: z.enum(['list', 'cards']).optional(),
        phone: z.boolean().optional(),
        compact: z.boolean(),
      })
      .parse(raw)
    fields.verifyValues([...value.projects, ...value.drafts.map(([, row]) => row)])
    projects.value = value.projects
    if (value.review) {
      const restored = value.review
      restored.selected = [...new Set(restored.selected.filter((id) => lookup(id)))]
      if (!phaseOptions.value.some((o) => o.const === restored.stage)) restored.stage = ''
      review.value = restored
    }
    favorites.clear()
    for (const id of value.stars) if (lookup(id)) favorites.add(id)
    for (const [id, row] of value.drafts) {
      const saved = lookup(id)
      if (saved || id === 'new')
        drafts.set(
          id,
          Object.fromEntries(layout.value.Editor.map((k) => [k, row[k] ?? saved?.[k] ?? ''])),
        )
    }
    for (const { key } of pages.value) filters[key] = value.filters[key] ?? ''
    phase.value = phaseOptions.value.some((o) => o.const === value.phase) ? value.phase : ''
    month.value = value.month
    selectedDate.value = value.date
    if (!new URLSearchParams(location.search).has('mode')) phone.value = value.phone ?? false
    compact.value = value.compact
    viewOverride.value = value.view
    const target = value.route
    if (requestedHash) {
      history.replaceState(null, '', requestedHash)
      recheck()
    } else navigate(target.page, target.view, target.id, true)
  },
)
const showAppearance = import.meta.env.VITE_YSS_APPEARANCE === 'true'
</script>
<template>
  <template v-if="recovery.ready.value">
    <RecoveryNotice
      v-if="!scene.editing.value && (recovery.issue.value || recovery.conflict.value)"
      :state="recovery"
    />
    <WorkspaceShell
      v-model:compact="compact"
      :class="{ preview: phone && !narrow }"
      :mode="mobile ? 'mobile' : 'desktop'"
      :title="scene.live.value?.title || '项目空间'"
      :items="pages"
      :page="current.key"
      @navigate="(page) => navigate(page)"
    >
      <template #logo
        ><span class="logo"><Layers :size="19" /></span
      ></template>
      <template #aside
        ><div class="who">
          <b>林</b>
          <div>林遥<small>设计协作组</small></div>
        </div></template
      >
      <template #top>
        <span v-if="!mobile" class="crumb"><ChevronRight :size="14" /></span>
        <template v-if="mobile && route.view !== 'index'">
          <Button variant="ghost" aria-label="返回列表" class="back" @click="back"
            ><ChevronLeft />返回</Button
          >
          <strong class="nav-title">{{ route.view === 'edit' ? heading : '项目详情' }}</strong>
        </template>
        <span v-else-if="mobile" class="phone-brand"
          ><Layers />{{ scene.live.value?.title || '项目空间' }}</span
        >
        <strong v-else>{{ current.label }}</strong>
        <ThemePicker v-if="showAppearance" compact />
        <span class="push" />
        <Button
          v-if="!narrow"
          variant="ghost"
          :aria-label="phone ? '桌面模式' : '移动模式'"
          @click="phone = !phone"
          ><Monitor v-if="phone" /><Smartphone v-else /><span v-if="!mobile">移动模式</span></Button
        >
        <Button variant="outline" aria-label="修改组合" @click="scene.edit"
          ><SlidersHorizontal /><span v-if="!mobile">修改组合</span></Button
        >
        <Button
          v-if="!mobile || route.view === 'index'"
          variant="ghost"
          aria-label="重置样例"
          title="重置样例"
          @click="resetOpen = true"
          ><RotateCcw
        /></Button>
      </template>
      <ConfirmAction
        v-model:open="discardOpen"
        title="放弃本次编辑？"
        description="将删除当前草稿。返回列表可保留草稿。"
        action="确认放弃"
        @confirm="cancel"
      />
      <ConfirmAction
        v-model:open="resetOpen"
        title="重置样例？"
        description="当前版本的本机记录、项目修改、收藏、草稿和未导出的设计都会清空。"
        action="确认重置"
        @confirm="reset"
      />
      <div role="status" class="notice-host">
        <span v-if="message" class="saved"><CircleCheck />{{ message }}</span>
      </div>
      <div class="project-page">
        <div class="row page-heading" :class="{ 'edit-heading': route.view === 'edit' }">
          <Button
            v-if="!mobile && route.view !== 'index'"
            variant="ghost"
            aria-label="返回列表"
            @click="back"
            ><ArrowLeft
          /></Button>
          <h1
            :class="{ 'sr-only': mobile && route.view === 'edit' }"
            data-page-heading
            tabindex="-1"
          >
            {{ heading }}
          </h1>
          <span v-if="route.view === 'index'" class="qty" role="status"
            ><span class="sr-only">{{
              filtered && current.key !== 'calendar' ? '筛选结果' : '项目数'
            }}</span
            >{{ pageCount }}</span
          >
          <span class="push" />
          <Button
            variant="outline"
            v-if="route.view === 'index' && current.key === 'all'"
            @click="review.open = true"
            >审批预览</Button
          >
          <ReviewTree
            v-if="review.open"
            v-model="review"
            :projects="projects"
            :stages="phaseOptions"
          />
          <Button
            class="add-project"
            aria-label="新增项目"
            v-if="route.view === 'index' && current.key === 'all'"
            @click="go('new', true)"
            ><Plus /><span v-if="!mobile">新增项目</span></Button
          >
          <Button v-if="route.view === 'detail' && active" @click="go(active.id, true)"
            ><Pencil />{{ drafts.has(active.id) ? '继续编辑' : '编辑' }}</Button
          >
        </div>
        <p v-if="warning" role="alert" class="alert">{{ warning }}</p>
        <DefineProjects>
          <div
            v-if="summary"
            class="overview"
            :class="{
              'slide-filter':
                mobile &&
                phaseOptions.length <= 5 &&
                phaseOptions.every((o) => o.title.length <= 3),
            }"
            :style="{
              '--n': phaseOptions.length,
              '--at': Math.max(
                0,
                phaseOptions.findIndex((o) => o.const === phase),
              ),
            }"
            role="group"
            aria-label="按项目阶段筛选"
          >
            <Button
              v-for="item in phaseOptions"
              :key="item.const"
              variant="ghost"
              :aria-label="item.title"
              :aria-pressed="phase === item.const"
              @click="phase = item.const"
            >
              {{ item.title
              }}<b>{{ matches.filter((r) => !item.const || r.x_phase === item.const).length }}</b>
            </Button>
          </div>
          <ViewDeck v-model="view" :mobile="mobile" :rows="visible" :empty="emptyTitle">
            <template #filters>
              <div class="find">
                <Search :size="16" /><ClearField label="搜索项目" v-model="query"
                  ><Input
                    id="project-search"
                    v-model="query"
                    aria-label="搜索项目"
                    placeholder="搜索项目名称"
                /></ClearField>
              </div>
              <span v-if="current.key === 'drafts' && !mobile" class="count">保存在本机</span>
            </template>
            <template #empty>
              <component :is="filtered ? SearchX : current.icon" :size="28" aria-hidden="true" />
              <p v-if="filtered">试试其他名称，或清空当前筛选条件。</p>
              <p v-else-if="current.key === 'drafts'">
                编辑项目后返回列表，未保存的内容会留在这里。刷新后清空。
              </p>
              <p v-else>点击项目旁的星标，即可在这里快速找到它。</p>
              <Button v-if="filtered" variant="link" @click="clearFilters">清空筛选</Button>
              <Button v-else variant="outline" @click="navigate('all')">查看全部项目</Button>
            </template>
            <template #card="{ row }">
              <article class="project-card">
                <div class="row">
                  <ProjectMark :id="row.id" />
                  <div class="subject">
                    <Button :data-record="row.id" variant="link" @click="go(row.id)">{{
                      row.name
                    }}</Button><small>{{ row.id === 'new' ? '新建草稿' : row.id }}</small>
                  </div>
                  <Button
                    v-if="row.id !== 'new'"
                    :aria-pressed="favorites.has(row.id)"
                    :aria-label="'收藏 ' + row.name"
                    variant="ghost"
                    class="pin"
                    @click="star(row.id)"
                    ><Star
                  /></Button>
                </div>
                <dl>
                  <template v-for="k in columns.filter((k) => k !== 'name')" :key="k"
                    ><dt>{{ title(k) }}</dt>
                    <dd :class="{ phase: k === 'x_phase' }" :data-phase="row[k]">
                      {{ value(row, k) }}
                    </dd></template
                  >
                </dl>
              </article>
            </template>
            <template #mobile="{ row }">
              <article class="phone-card">
                <ProjectMark :id="row.id" />
                <div class="phone-copy">
                  <Button
                    :data-record="row.id"
                    class="subject"
                    variant="link"
                    @click="go(row.id)"
                    >{{ row.name }}</Button
                  >
                  <dl>
                    <div
                      v-for="k in columns.filter((k) => k !== 'name')"
                      :key="k"
                      :class="{ phase: k === 'x_phase' }"
                      :data-phase="row[k]"
                    >
                      <dt
                        :class="{
                          'sr-only':
                            ['x_phase', 'x_due', 'x_team'].includes(k) &&
                            !schema.properties[k]['x-ui']?.label,
                        }"
                      >
                        {{ title(k) }}
                      </dt>
                      <dd>{{ value(row, k) }}</dd>
                    </div>
                  </dl>
                </div>
                <Button
                  v-if="row.id !== 'new'"
                  variant="ghost"
                  class="pin"
                  :aria-pressed="favorites.has(row.id)"
                  :aria-label="'收藏 ' + row.name"
                  @click="star(row.id)"
                  ><Star
                /></Button>
                <ChevronRight v-else />
              </article>
            </template>
            <template #list>
              <Table class="project-table"
                ><TableHeader
                  ><TableRow
                    ><TableHead v-for="k in columns" :key="k">{{ title(k) }}</TableHead
                    ><TableHead>收藏</TableHead></TableRow
                  ></TableHeader
                >
                <TableBody
                  ><TableRow v-for="row in visible" :key="row.id">
                    <TableCell v-for="k in columns" :key="k"
                      ><Button
                        v-if="k === 'name'"
                        :data-record="row.id"
                        variant="link"
                        @click="go(row.id)"
                        >{{ row.name }}</Button
                      ><span v-else :class="{ phase: k === 'x_phase' }" :data-phase="row[k]">{{
                        value(row, k)
                      }}</span></TableCell
                    >
                    <TableCell
                      ><Button
                        v-if="row.id !== 'new'"
                        class="pin"
                        :aria-pressed="favorites.has(row.id)"
                        :aria-label="'收藏 ' + row.name"
                        variant="ghost"
                        @click="star(row.id)"
                        ><Star /></Button
                    ></TableCell> </TableRow></TableBody
              ></Table>
            </template>
          </ViewDeck>
        </DefineProjects>
        <DefineSchedule>
          <DeliverySchedule
            v-model:month="month"
            v-model:selected="selectedDate"
            :mobile="mobile"
            :rows="timeline"
            :phase="columns.includes('x_phase') ? (row) => value(row, 'x_phase') : undefined"
            @open="go"
          />
        </DefineSchedule>
        <DefineDetails>
          <section v-if="active" class="paper">
            <div class="row banner">
              <ProjectMark :id="active.id" /><span>{{ active.id }}</span
              ><span class="push" /><span v-if="drafts.has(active.id)" class="tag amber"
                >有未保存的草稿</span
              >
            </div>
            <RecordFields
              :items="Object.fromEntries(layout.Details.map((k) => [title(k), value(active!, k)]))"
            />
          </section>
        </DefineDetails>
        <DefineEditor>
          <form class="paper edit-paper" @submit.prevent="save">
            <p class="count">切换页面保留输入，刷新会清空本次会话。</p>
            <SchemaFields
              :prefix="'project-'"
              :schema="schema"
              :groups="[layout.Editor]"
              :double="!mobile"
              :values="draft"
              :errors="errors"
              :display="(k, v) => fields.display(schema, k, v)"
              @change="change"
            />
            <div class="row end form-actions">
              <Button type="button" variant="outline" @click="requestCancel">放弃编辑</Button
              ><Button type="submit">保存项目</Button>
            </div>
          </form>
        </DefineEditor>
        <RevisionSurface :scene="scene"
          ><template #storage><RecoveryNotice :state="recovery" /></template
        ></RevisionSurface>
      </div>
    </WorkspaceShell>
  </template>
  <p v-else-if="recovery.revoked.value" role="alert">当前身份或权限已变化，请重新打开。</p>
  <p v-else role="status">正在核对本机记录与访问权限…</p>
</template>
