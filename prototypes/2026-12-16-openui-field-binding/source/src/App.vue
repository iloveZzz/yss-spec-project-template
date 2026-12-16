<script setup lang="ts">
import { computed, h, reactive, ref, nextTick, watch } from 'vue'
import { createReusableTemplate, useMediaQuery } from '@vueuse/core'
import {
  Layers,
  FolderKanban,
  Star,
  CalendarDays,
  NotebookPen,
  ChevronRight,
  ArrowLeft,
  Search,
  Plus,
  SlidersHorizontal,
  RotateCcw,
  Monitor,
  Smartphone,
  Pencil,
  ArrowUpRight,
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
const { route, navigate, warning } = useWorkspacePages(
  () => pages.value.map((p) => p.key),
  (id, view) => (id === 'new' ? view === 'edit' : !!lookup(id)),
)
const current = computed(() => pages.value.find((item) => item.key === route.value.page)!)
const narrow = useMediaQuery('(max-width: 760px)')
const phone = ref(new URLSearchParams(location.search).get('mode') === 'mobile')
const mobile = computed(() => narrow.value || phone.value)
const compact = ref(false)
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
)
const listFirst = (slots: string[]) => slots.indexOf('list') < slots.indexOf('cards')
const stages = [
  { text: '项目总数', key: '' },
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
        !stages
          .slice(1)
          .every(({ key, text }) => phase.oneOf?.some((o) => o.const === key && o.title === text))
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
const visible = computed(() =>
  items.value.filter((r) =>
    r.name.toLocaleLowerCase().includes(query.value.trim().toLocaleLowerCase()),
  ),
)
const timeline = computed(() =>
  [...projects.value].sort((a, b) =>
    (a.x_due || '待安排').localeCompare(b.x_due || '待安排', 'en'),
  ),
)
function change(key: string, v: string) {
  drafts.set(editingId.value, { ...draft.value, [key]: v })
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
  if (active.value) Object.assign(active.value, row)
  else projects.value.unshift(row)
  drafts.delete(editingId.value)
  navigate(current.value.key === 'drafts' ? 'all' : current.value.key, 'detail', row.id, true)
  message.value = '已保存项目'
}
function star(id: string) {
  if (favorites.has(id)) favorites.delete(id)
  else favorites.add(id)
}
function reset() {
  history.replaceState(null, '', location.pathname + location.search)
  location.reload()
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
    message.value = ''
    document.title = heading.value + ' · 项目空间'
  },
  { immediate: true, flush: 'sync' },
)
</script>
<template>
  <WorkspaceShell
    v-model:compact="compact"
    :class="{ preview: phone && !narrow }"
    :mode="mobile ? 'mobile' : 'desktop'"
    title="项目空间"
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
      <span v-if="!mobile" class="crumb">交付中心 <ChevronRight :size="14" /></span>
      <strong>{{ current.label }}</strong>
      <span class="push" />
      <Button
        v-if="!narrow"
        variant="ghost"
        :aria-label="phone ? '桌面模式' : '移动模式'"
        @click="phone = !phone"
        ><Monitor v-if="phone" /><Smartphone v-else />{{ phone ? '桌面' : '移动' }}模式</Button
      >
      <Button variant="outline" aria-label="修改组合" @click="scene.edit"
        ><SlidersHorizontal /><span v-if="!mobile">修改组合</span></Button
      >
      <Button variant="ghost" aria-label="重置样例" title="重置样例" @click="reset"
        ><RotateCcw
      /></Button>
    </template>
    <div class="project-page">
      <div class="row page-heading">
        <Button v-if="route.view !== 'index'" variant="ghost" aria-label="返回列表" @click="back"
          ><ArrowLeft
        /></Button>
        <h1 data-page-heading tabindex="-1">{{ heading }}</h1>
        <span v-if="current.count !== undefined && route.view === 'index'" class="qty">{{
          current.count
        }}</span>
        <span class="push" />
        <Button v-if="route.view === 'index' && current.key === 'all'" @click="go('new', true)"
          ><Plus />新增项目</Button
        >
        <Button v-if="route.view === 'detail' && active" @click="go(active.id, true)"
          ><Pencil />{{ drafts.has(active.id) ? '继续编辑' : '编辑' }}</Button
        >
      </div>
      <p v-if="warning" role="alert" class="alert">{{ warning }}</p>
      <p v-if="message" role="status" class="feedback">{{ message }}</p>
      <DefineProjects>
        <div
          v-if="layout.Layout.includes('summary') && current.key === 'all' && !mobile"
          class="overview"
        >
          <div v-for="item in stages" :key="item.key">
            <span>{{ item.text }}</span><b>{{
              projects.filter((r) => !item.key || r.x_phase === item.key).length
            }}</b>
          </div>
        </div>
        <ViewDeck v-model="view" :mobile="mobile" :rows="visible" empty="没有匹配的项目">
          <template #filters>
            <div class="find">
              <Search :size="16" /><ClearField label="搜索项目" v-model="query"
                ><Input v-model="query" aria-label="搜索项目" placeholder="搜索项目名称"
              /></ClearField>
            </div>
            <span v-if="current.key === 'drafts'" class="count">仅在本次会话保留</span>
          </template>
          <template #empty
            ><Button v-if="query" variant="link" @click="query = ''">清空搜索</Button></template
          >
          <template #card="{ row }">
            <article class="project-card">
              <div class="row">
                <ProjectMark :id="row.id" />
                <div class="subject">
                  <Button variant="link" @click="go(row.id)">{{ row.name }}</Button><small>{{
                    row.id === 'new' ? '新建草稿' : row.id
                  }}</small>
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
            <article class="project-card phone-card">
              <div class="row">
                <ProjectMark :id="row.id" /><Button
                  class="subject"
                  variant="link"
                  @click="go(row.id)"
                  >{{ row.name }}</Button
                >
                <Button
                  v-if="row.id !== 'new'"
                  variant="ghost"
                  class="pin"
                  :aria-pressed="favorites.has(row.id)"
                  :aria-label="'收藏 ' + row.name"
                  @click="star(row.id)"
                  ><Star
                /></Button>
              </div>
              <dl>
                <template v-for="k in columns.filter((k) => k !== 'name')" :key="k"
                  ><dt>{{ title(k) }}</dt>
                  <dd>{{ value(row, k) }}</dd></template
                >
              </dl>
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
                    ><Button v-if="k === 'name'" variant="link" @click="go(row.id)">{{
                      row.name
                    }}</Button
                    ><span v-else>{{ value(row, k) }}</span></TableCell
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
        <section class="paper agenda">
          <div v-for="row in timeline" :key="row.id" class="row">
            <time>{{ row.x_due || '待安排' }}</time><Button variant="link" @click="go(row.id)">{{
              row.name
            }}</Button
            ><span class="push" /><ArrowUpRight :size="16" />
          </div>
        </section>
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
        <form class="paper" @submit.prevent="save">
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
            <Button type="button" variant="outline" @click="cancel">放弃编辑</Button
            ><Button type="submit">保存项目</Button>
          </div>
        </form>
      </DefineEditor>
      <RevisionSurface :scene="scene" />
    </div>
  </WorkspaceShell>
</template>
