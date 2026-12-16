<script setup lang="ts">
import { computed, ref, h, nextTick } from 'vue'
import { createReusableTemplate } from '@vueuse/core'
import { SlidersHorizontal, RotateCcw, Plus, PanelsTopLeft } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { fieldBlock, createFields } from './kit/fields'
import { createRevision } from './kit/revision'
import Surface from './kit/RevisionSurface.vue'
import BusinessList from './kit/BusinessList.vue'
import FilterBar from './kit/FilterBar.vue'
import RecordPanel from './kit/RecordPanel.vue'
import RecordFields from './kit/RecordFields.vue'
import SchemaFields from './kit/SchemaFields.vue'
import { loans } from './equipment'
import contactPage from './contacts.oui?raw'
import equipmentPage from './equipment.oui?raw'
import contactForm from './contacts.form.schema.json?raw'
import equipmentForm from './equipment.form.schema.json?raw'
const device = new URLSearchParams(location.search).has('equipment')
const title = device ? '设备借用' : '联系人管理'
document.title = title + ' · 业务工作区'
const batch = loans()
const { paused, waiting, feedback, finish } = batch
const [DefineEditor, Editor] = createReusableTemplate()
const [DefineDetail, Detail] = createReusableTemplate()
type Row = Record<string, string> & { id: string }
const initial = device ? equipmentForm : contactForm
const page = device ? equipmentPage : contactPage
// The trusted core is independent of user-editable declarations.
const fixed = {
  type: 'object',
  required: device ? [] : ['name'],
  properties: {
    ...(device
      ? {
          id: { type: 'string', title: '资产编号', readOnly: true },
          name: { type: 'string', title: '设备名称', readOnly: true },
        }
      : {
          name: { type: 'string', title: '联系人姓名', maxLength: 100 },
          type: { type: 'string', title: '联系人类型', readOnly: true },
          owner: { type: 'string', title: '跟进人', readOnly: true },
        }),
    note: { type: 'string', title: '备注', 'x-widget': 'textarea' },
  },
}
const defaults = { owner: '员工甲', type: '默认类型' }
const rows = ref<Row[]>(
  device
    ? ['便携投影仪', '扫描仪', '录音笔', '笔记本电脑'].map((name, i) => ({
        id: 'E-0' + (i + 1),
        name,
        note: i === 0 ? '前台领取' : '',
      }))
    : [
        ['周晴', '已确认下周的沟通时间'],
        ['郑予安', '等待补充资料'],
        ['梁若琳', '优先通过电话联系'],
        ['沈浩', '已发送服务说明'],
        ['程明月', '下月回访'],
      ].map(([name, note], i) => ({ id: String(i + 1), name, note, ...defaults })),
)
const registered = ref(new Set(['E-01']))
const input = ref(''),
  term = ref(''),
  notice = ref(''),
  error = ref('')
const visible = computed(() => rows.value.filter((r) => r.name.includes(term.value)))
const active = ref<Row>(),
  editing = ref(false),
  draft = ref<Record<string, string>>({})
const allowed = ref(true)
const isNew = computed(() => !active.value || (device && !registered.value.has(active.value.id)))
const subject = computed(() => active.value?.name || '新联系人')
const editable = device ? ['note'] : ['name', 'note']
const fields = createFields(
  JSON.stringify(fixed),
  { edit: 'Editor', list: 'Records', detail: 'Details' },
  () => allowed.value,
)
const display = (k: string, v: string) => fields.display(definition.value, k, v)
const read = (row: Row, k: string) => display(k, row[k])
function revoke() {
  allowed.value = false
  editing.value = false
  active.value = undefined
  draft.value = {}
  notice.value = ''
}
function focus(key: string) {
  nextTick(() => requestAnimationFrame(() => document.getElementById(key)?.focus()))
}
function view(row: Row) {
  active.value = row
  error.value = ''
}
function edit() {
  draft.value = Object.fromEntries(layout.value.Editor.map((k) => [k, active.value?.[k] ?? '']))
  editing.value = true
  error.value = notice.value = ''
}
function close() {
  const back = active.value
  if (!editing.value) active.value = undefined
  editing.value = false
  error.value = ''
  focus(active.value ? 'edit' : back ? 'open-' + back.id : 'add')
}
function save() {
  if (!allowed.value || !editing.value) return
  const name = draft.value.name?.trim()
  if (!device && (!name || [...name].length > 100)) {
    error.value = name ? '姓名不能超过 100 个字符' : '请输入联系人姓名'
    focus('field-name')
    return
  }
  const row: Row = active.value
    ? { ...active.value }
    : { ...defaults, id: String(rows.value.length + 1) }
  Object.assign(row, fields.patch(definition.value, layout.value, draft.value, row))
  if (!device) row.name = name
  if (active.value) rows.value = rows.value.map((r) => (r.id === row.id ? row : r))
  else rows.value.unshift(row)
  registered.value.add(row.id)
  active.value = row
  notice.value = '已保存 · ' + row.name
  close()
}
const keys = Object.keys(fixed.properties)
const scene = createRevision(
  page,
  {
    ...(device ? batch.blocks : {}),
    Records: fieldBlock(
      (a) =>
        h('section', [
          h('div', { class: 'row summary' }, [
            h('h2', device ? '借用信息' : '联系人'),
            h('span', { class: 'count' }, visible.value.length + (device ? ' 台' : ' 人')),
            h('span', { class: 'push' }),
            !device
              ? h(Button, { id: 'add', onClick: edit }, { default: () => [h(Plus), '新增联系人'] })
              : null,
          ]),
          h(
            BusinessList<Row>,
            {
              rows: visible.value,
              columns: Object.fromEntries(a.map((k) => [k, definition.value.properties[k].title])),
            },
            Object.fromEntries(
              a.map((k) => [
                k,
                ({ row }: { row: Row }) =>
                  k === 'name'
                    ? h(
                        Button,
                        { variant: 'link', id: 'open-' + row.id, onClick: () => view(row) },
                        () => row.name,
                      )
                    : h('span', { class: 'excerpt' }, read(row, k) || '—'),
              ]),
            ),
          ),
        ]),
      keys,
    ),
    Details: fieldBlock(() => (active.value && !editing.value ? h(Detail) : null), keys),
    Editor: fieldBlock(() => (editing.value ? h(Editor) : null), editable),
  },
  {
    name: title,
    version: '1',
    form: initial,
    waiting: () => waiting.value,
    access: () => allowed.value,
    check: fields.check,
    losses: (prev, next, a, b) =>
      editing.value
        ? fields.losses(
            prev,
            next,
            a,
            b,
            subject.value + ' #' + (active.value?.id ?? '新增'),
            draft.value,
            active.value ?? {},
          )
        : [],
    applied: (prev, next, a, b) =>
      fields.reconcile(prev, next, a, b, draft.value, active.value ?? {}),
    focus() {
      // Do not schedule a later focus move over a user's next keystroke.
      if (editing.value)
        nextTick(() => {
          if (!document.activeElement?.closest('.record form')) {
            document.getElementById('field-' + layout.value.Editor[0])?.focus()
          }
        })
    },
  },
)
if (scene.live.value) fields.remember(scene.live.value.form)
const layout = scene.layout
const definition = computed(() => fields.parse(scene.live.value?.form || initial))
const details = computed(() =>
  Object.fromEntries(
    (layout.value.Details ?? []).map((k) => [
      definition.value.properties[k].title,
      read(active.value!, k),
    ]),
  ),
)
function reset() {
  location.reload()
}
</script>
<template>
  <header class="appbar row">
    <span class="logo"><PanelsTopLeft :size="19" /></span>
    <a href="./" :class="{ chosen: !device }">联系人</a>
    <a href="?equipment" :class="{ chosen: device }">设备借用</a>
    <span class="push" /><Button variant="outline" :disabled="!allowed" @click="scene.edit"
      ><SlidersHorizontal />修改组合</Button
    >
    <Button variant="ghost" aria-label="重置样例" @click="reset"><RotateCcw /></Button>
  </header>
  <main class="frame">
    <div class="heading row">
      <h1>{{ title }}</h1>
      <span class="push" /><span class="count">员工甲 · 本地模拟</span>
    </div>
    <p v-if="notice" role="status" class="feedback">{{ notice }}</p>
    <section class="surface">
      <template v-if="allowed"
        ><FilterBar
          v-if="!device"
          v-model="input"
          label="姓名"
          placeholder="搜索联系人"
          @search="term = input.trim()"
          @reset="input = term = ''"
        />
        <div v-else class="row summary">
          <h2>待借设备</h2>
          <span class="push" /><label class="row"
            ><Checkbox v-model="paused" :disabled="!!waiting" />暂停模拟返回</label
          >
        </div>
        <div v-if="waiting" class="feedback">
          {{ waiting }}<Button @click="finish">返回模拟结果</Button>
        </div>
        <p v-else-if="feedback" class="feedback">{{ feedback }}</p> </template
      ><DefineDetail>
        <RecordPanel
          v-if="active"
          open
          drawer
          :title="device ? '借用信息' : '联系人详情'"
          @close="close"
        >
          <RecordFields :items="details" />
          <div class="row end">
            <Button variant="outline" @click="close">关闭详情</Button
            ><Button id="edit" @click="edit">{{ isNew ? '新增借用信息' : '编辑' }}</Button>
          </div>
        </RecordPanel>
      </DefineDetail>
      <DefineEditor>
        <RecordPanel
          open
          :drawer="false"
          :locked="scene.editing.value"
          :title="(isNew ? '新增' : '编辑') + (device ? '借用信息' : '联系人')"
          @close="close"
        >
          <RecordFields
            :items="
              device
                ? { 设备名称: active!.name, 资产编号: active!.id }
                : {
                    联系人类型: active?.type ?? defaults.type,
                    跟进人: active?.owner ?? defaults.owner,
                  }
            "
          />
          <form @submit.prevent="save">
            <SchemaFields
              prefix="field-"
              :display="display"
              :schema="definition"
              :values="draft"
              :errors="{ name: error }"
              :groups="[layout.Editor]"
              :double="false"
              @change="
                (k, v) => {
                  draft[k] = v
                  if (k === 'name') error = ''
                }
              "
            />
            <div class="row foot">
              <Button type="button" variant="ghost" @click="scene.edit"
                ><SlidersHorizontal />修改组合</Button
              ><span class="push" /><Button type="button" variant="outline" @click="close"
                >取消</Button
              ><Button type="submit">保存</Button>
            </div>
          </form></RecordPanel
        >
      </DefineEditor>
      <Surface :scene="scene">
        <template #simulation
          ><Button variant="ghost" @click="revoke">模拟收回查看权限</Button></template
        >
        <template #pending><Button @click="finish">返回模拟结果</Button></template>
        <template #returned
          ><span v-if="feedback">{{ feedback }}</span></template
        >
      </Surface>
    </section>
  </main>
</template>
<style>
.summary {
  margin: 14px 0;
}
.summary h2 {
  font-size: 16px;
  font-weight: 600;
}
.appbar a {
  color: #626f86;
  font-weight: 500;
}
.appbar a.chosen {
  color: #234fbd;
}
.foot {
  margin-top: 22px;
}
.excerpt {
  display: block;
  max-width: 30ch;
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
}
.field-group {
  gap: 14px;
}
.record input {
  width: 100%;
}
@media (max-width: 600px) {
  .appbar .logo {
    display: none;
  }
  .appbar a {
    font-size: 13px;
  }
  .heading h1 {
    font-size: 20px;
  }
}
</style>
