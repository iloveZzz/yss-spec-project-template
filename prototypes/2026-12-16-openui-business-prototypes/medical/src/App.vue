<script setup lang="ts">
import { computed, h, ref } from 'vue'
import {
  ClipboardList,
  ContactRound,
  HeartPulse,
  Menu,
  PanelLeftClose,
  SlidersHorizontal,
  Stethoscope,
  UsersRound,
} from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import BusinessList from './kit/BusinessList.vue'
import FilterBar from './kit/FilterBar.vue'
import RecordPanel from './kit/RecordPanel.vue'
import Surface from './kit/Surface.vue'
import { block, createScene } from './kit/scene'
import StageBoard from './StageBoard.vue'
import PatientCards from './PatientCards.vue'
import ClinicalDetail from './ClinicalDetail.vue'
import VisitInfo from './VisitInfo.vue'
import Related from './Related.vue'
import { contacts, people, visits, clinical, viewers, type Visit } from './records'
import page from './page.oui?raw'

const menus = [
  { key: 'contacts', name: '联系人管理', icon: ContactRound },
  { key: 'patients', name: '患者管理', icon: HeartPulse },
  { key: 'care-records', name: '就诊记录', icon: ClipboardList },
]
const current = () => menus.find((m) => m.key === location.hash.slice(1)) || menus[0]
const route = ref(current()),
  collapsed = ref(false),
  mobile = ref(false)
const role = ref(0),
  identity = ref(false),
  view = ref('list'),
  record = ref(''),
  term = ref(''),
  search = ref('')
const care = computed(() => route.value.key === 'care-records')
const isPatient = computed(() => route.value.key === 'patients')
const byPatient = computed(() => care.value && view.value === 'patients')
const inpatients = computed(() =>
  visits.filter(
    (v) => v.id !== 'JR0005' && [v.patient, v.id, v.name, v.title].some((s) => s.includes(search.value)),
  ),
)
const selected = computed(() => visits.find((v) => v.id === record.value))
const title = computed(() =>
  record.value === clinical.id
    ? '张建国 · 就诊详情'
    : selected.value
      ? selected.value.name + '　' + selected.value.title
      : [...people, ...contacts].find((x) => x.id === record.value)?.name || '详情',
)
function change() {
  route.value = current()
  term.value = search.value = record.value = ''
  view.value = 'list'
  mobile.value = false
  document.title = route.value.name + ' · 医疗 SCRM'
}
window.addEventListener('hashchange', change)
change()
function navigate(key: string) {
  mobile.value = false
  location.hash = key
}
function choose(i: number) {
  record.value = ''
  role.value = i
  identity.value = false
}
function open(row: { id: string }) {
  record.value = row.id
}
const fields = {
  name: '患者姓名',
  code: '记录编号',
  title: '基本名称',
  stage: '诊疗阶段',
  status: '记录状态',
  area: '住院科室',
}
const views: Record<string, string> = { list: '明细表', stages: '阶段看板', patients: '按患者看' }
const scene = createScene(page, {
  PatientQuery: block(
    () =>
      byPatient.value
        ? null
        : h('div', [
            care.value ? h('div', { class: 'type-name' }, '住院模板') : null,
            h(FilterBar, {
              label: care.value || isPatient.value ? '患者查询' : '搜索联系人',
              modelValue: term.value,
              placeholder: care.value ? '患者姓名 / 档案编号 / 基本名称' : '输入姓名或编号',
              'onUpdate:modelValue': (v) => (term.value = v),
              onSearch: () => (search.value = term.value.trim()),
              onReset: () => (search.value = ''),
            }),
          ]),
    ['search', 'reset'],
  ),
  VisitViews: block(
    (args) =>
      care.value
        ? h('div', { class: 'row' }, [
            h(
              Tabs,
              { modelValue: view.value, 'onUpdate:modelValue': (v) => (view.value = String(v)) },
              () =>
                h(TabsList, { 'aria-label': '就诊记录显示方式' }, () =>
                  args.map((v) => h(TabsTrigger, { value: v }, () => views[v])),
                ),
            ),
            byPatient.value ? null : h('small', '共 ' + inpatients.value.length + ' 条 · 结束记录持续保留'),
            h('span', { class: 'push' }),
            byPatient.value ? null : h('span', { class: 'count' }, '预览身份　员工甲'),
          ])
        : null,
    Object.keys(views),
  ),
  BusinessList: block(
    (args) => {
      const link = (name: string, id: string) =>
        h(Button, { variant: 'link', onClick: () => (record.value = id) }, () => name)
      if (care.value) {
        if (view.value !== 'list') return null
        return h(
          BusinessList<Visit>,
          {
            rows: inpatients.value,
            columns: Object.fromEntries(
              args.filter((k) => k !== 'open').map((k) => [k, fields[k as keyof typeof fields]]),
            ),
            openLabel: '查看',
            onOpen: open,
          },
          {
            name: ({ row }: { row: Visit }) =>
              h('div', [link(row.name, row.id), h('small', { style: 'display:block' }, row.patient)]),
            code: ({ row }: { row: Visit }) => row.id,
            status: ({ row }: { row: Visit }) =>
              h('span', { class: 'tag ' + (row.status === '已出院' ? 'green' : '') }, row.status),
          },
        )
      }
      const rows: { id: string; name: string }[] = isPatient.value ? people : contacts
      const cols: Record<string, string> = isPatient.value
        ? {
            name: '患者姓名',
            id: '档案编号',
            gender: '性别',
            contact: '归属联系人',
            owner: '主管医生',
            tag: '患者标签',
          }
        : { name: '联系人姓名', type: '联系人类型', owner: '跟进人', phone: '联系方式', state: '跟进状态' }
      return h(
        BusinessList,
        {
          rows: rows.filter((r) => r.name.includes(search.value) || r.id.includes(search.value)),
          columns: cols,
          openLabel: '查看',
          onOpen: open,
        },
        {
          name: ({ row }: { row: { id: string; name: string } }) =>
            h('div', { class: 'row' }, [
              h('span', { class: 'initial' }, row.name.slice(-1)),
              link(row.name, row.id),
            ]),
        },
      )
    },
    [...Object.keys(fields), 'open'],
  ),
  StageBoard: block(
    (args) =>
      care.value && view.value === 'stages'
        ? h(StageBoard, { steps: args, rows: inpatients.value, onOpen: open })
        : null,
    ['住院', '术前检查', '手术', '术后监护', '出院', '已结束'],
  ),
  PatientCards: block(
    () =>
      byPatient.value
        ? h(PatientCards, { doctor: role.value === 0, onOpen: () => (record.value = clinical.id) })
        : null,
    ['detail'],
  ),
  RecordDrawer: block(
    () =>
      record.value
        ? h(
            RecordPanel,
            {
              open: true,
              drawer: true,
              wide: true,
              title: title.value,
              onClose: () => (record.value = ''),
            },
            {
              default: () =>
                selected.value
                  ? h(VisitInfo, { record: selected.value })
                  : record.value === clinical.id
                    ? h(ClinicalDetail, { doctor: role.value === 0, key: role.value })
                    : h(Related, { id: record.value, key: record.value }),
            },
          )
        : null,
    ['overview', 'team', 'consult', 'materials'],
  ),
})
</script>
<template>
  <div class="shell" :class="{ collapsed }">
    <header class="row">
      <Button variant="ghost" class="mobile" aria-label="导航" @click="mobile = true"><Menu /></Button>
      <div class="brand row"><span>S</span>SCRM</div>
      <div class="module row"><UsersRound :size="17" /> CRM</div>
      <span class="push" />
      <Popover v-model:open="identity">
        <PopoverTrigger as-child
          ><Button variant="outline" aria-label="切换体验身份与业务模式"
            ><Stethoscope />{{ role ? '超级管理员' : '主管医生' }}</Button
          ></PopoverTrigger
        >
        <PopoverContent align="end"
          ><h3>切换体验身份</h3>
          <p class="count">用于就诊记录的“按患者看”视图</p>
          <Button
            v-for="(v, i) in viewers"
            :key="v"
            :variant="role === i ? 'secondary' : 'ghost'"
            @click="choose(i)"
            >{{ v }}</Button
          >
        </PopoverContent>
      </Popover>
      <Button variant="ghost" aria-label="修改组合" @click="scene.edit"><SlidersHorizontal /></Button
      ><span class="initial desktop">甲</span>
    </header>
    <aside>
      <div class="side-title row">客户关系<span class="push" />CRM</div>
      <nav>
        <template v-for="m in menus" :key="m.key">
          <small>{{ m.key === 'contacts' ? '客户' : m.key === 'care-records' ? '销售' : '' }}</small>
          <Button
            variant="ghost"
            :aria-label="m.name"
            :aria-current="route.key === m.key ? 'page' : undefined"
            @click="navigate(m.key)"
            ><component :is="m.icon" /><span>{{ m.name }}</span></Button
          >
        </template>
      </nav>
      <Button
        variant="ghost"
        @click="collapsed = !collapsed"
        :aria-label="collapsed ? '展开侧栏' : '折叠侧栏'"
        ><PanelLeftClose /><span>{{ collapsed ? '展开侧栏' : '折叠侧栏' }}</span></Button
      >
    </aside>
    <div class="content">
      <div class="rail row">
        <span>{{ route.name }}</span>
      </div>
      <main class="glass">
        <Surface :scene="scene" />
        <footer>
          本地演示 · 刷新恢复样例。{{ care ? '已出院及已结束记录持续保留在列表与患者资料中。' : '' }}
        </footer>
      </main>
    </div>
  </div>
  <Sheet v-model:open="mobile"
    ><SheetContent side="left"
      ><SheetTitle>客户关系</SheetTitle><SheetDescription>CRM</SheetDescription>
      <Button v-for="m in menus" :key="m.key" variant="ghost" @click="navigate(m.key)">{{ m.name }}</Button>
    </SheetContent></Sheet
  >
</template>
