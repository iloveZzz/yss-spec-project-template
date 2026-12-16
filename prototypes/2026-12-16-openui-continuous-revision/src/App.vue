<script setup lang="ts">
import { computed, ref, h, nextTick } from 'vue'
import { ContactRound, RotateCcw, SlidersHorizontal } from '@lucide/vue'
import { createReusableTemplate } from '@vueuse/core'
import { Button } from '@/components/ui/button'
import ActionBar from './kit/ActionBar.vue'
import BusinessList from './kit/BusinessList.vue'
import RecordPanel from './kit/RecordPanel.vue'
import RecordFields from './kit/RecordFields.vue'
import FilterBar from './kit/FilterBar.vue'
import SchemaFields from './kit/SchemaFields.vue'
import RevisionSurface from './kit/RevisionSurface.vue'
import { block } from './kit/scene'
import { createRevision } from './kit/revision'
import { changes, check, fields, groups } from './contacts'
import schema from './contact.form.schema.json?raw'
import page from './page.oui?raw'
const [DefineBody, PanelBody] = createReusableTemplate()
document.title = '联系人管理 · 客户关系'
type Contact = { id: string; name: string; owner: string; type: string; note: string; phone?: string }
const defaults = { owner: '员工甲', type: '默认类型' }
const contacts = ref<Contact[]>(
  [
    ['周晴', '已确认下周的沟通时间'],
    ['郑予安', '等待补充资料'],
    ['梁若琳', '优先通过电话联系'],
    ['沈浩', '已发送服务说明'],
    ['程明月', '下月回访'],
  ].map(([name, note], i) => ({ id: String(i + 1), name, note, ...defaults })),
)
const input = ref(''),
  term = ref(''),
  message = ref(''),
  error = ref('')
const rows = computed(() => contacts.value.filter((c) => c.name.includes(term.value)))
const active = ref<Contact>(),
  form = ref<Record<string, string>>({}),
  editing = ref(false)
const base = (k: string) => active.value?.[k as keyof Contact] ?? ''
function edit() {
  form.value = Object.fromEntries(fields.map((k) => [k, base(k)]))
  editing.value = true
  message.value = error.value = ''
}
function focus(selector: string) {
  nextTick(() => requestAnimationFrame(() => document.querySelector<HTMLElement>(selector)?.focus()))
}
function cancel() {
  const wasEditing = editing.value
  if (!wasEditing) active.value = undefined
  editing.value = false
  error.value = ''
  focus(
    wasEditing && active.value
      ? '.edit-contact'
      : activeId && rows.value.some((r) => r.id === activeId)
        ? '#person-' + activeId
        : '.toolbar button',
  )
}
let activeId = ''
function detail(row: Contact) {
  activeId = row.id
  active.value = row
}
function save() {
  const name = form.value.name.trim()
  if (!name || [...name].length > definition.value.properties.name.maxLength) {
    error.value = name ? '姓名不能超过 100 个字符' : '请输入联系人姓名'
    focus('#contact-name')
    return
  }
  const current = active.value
  const saved: Contact = {
    ...defaults,
    id: String(contacts.value.length + 1),
    note: '',
    ...current,
    name,
  }
  for (const k of ['phone', 'note'] as const) if (args.value.includes(k)) saved[k] = form.value[k]
  if (current) {
    contacts.value = contacts.value.map((c) => (c.id === current.id ? saved : c))
    active.value = saved
  } else contacts.value.unshift(saved)
  message.value = current ? '修改已保存' : '已新增联系人'
  cancel()
}
const titles: Record<string, string> = {
  name: '联系人姓名',
  type: '联系人类型',
  owner: '跟进人',
  note: '备注',
  phone: '联系电话',
}
const scene = createRevision(
  page,
  {
    FilterBar: block(
      () =>
        h(FilterBar, {
          label: titles.name,
          placeholder: '输入姓名搜索',
          modelValue: input.value,
          'onUpdate:modelValue': (v) => (input.value = v),
          onSearch: () => (term.value = input.value.trim()),
          onReset: () => (term.value = ''),
        }),
      ['name', 'search', 'reset'],
    ),
    ActionBar: block(
      () =>
        h(
          ActionBar,
          {
            actions: [{ key: 'create', label: '新增联系人' }],
            onAction: () => {
              activeId = ''
              edit()
            },
          },
          { default: () => h('strong', '联系人列表 · ' + rows.value.length) },
        ),
      ['create'],
    ),
    BusinessList: block(
      (a) =>
        h(
          BusinessList<Contact>,
          {
            rows: rows.value,
            columns: Object.fromEntries(a.filter((k) => k !== 'detail').map((k) => [k, titles[k]])),
            empty: '未找到匹配的联系人，请重置筛选',
            openLabel: '查看',
            onOpen: detail,
          },
          {
            name: ({ row }: { row: Contact }) =>
              h(
                Button,
                { variant: 'link', id: 'person-' + row.id, class: 'person', onClick: () => detail(row) },
                () => row.name,
              ),
            note: ({ row }: { row: Contact }) => h('span', { class: 'excerpt' }, row.note || '—'),
          },
        ),
      ['name', 'type', 'owner', 'note', 'detail'],
      ['phone'],
    ),
    ContactForm: block(
      (a) =>
        h(
          RecordPanel,
          {
            open: !!active.value || editing.value,
            drawer: !editing.value || a.includes('drawer'),
            title: editing.value ? (active.value ? '编辑联系人' : '新增联系人') : '联系人详情',
            onClose: cancel,
          },
          { default: () => h(PanelBody) },
        ),
      ['name', 'save', 'cancel'],
      ['dialog', 'drawer', 'single', 'double', 'group', 'phone', 'note'],
    ),
  },
  {
    name: '联系人',
    version: '1',
    form: schema,
    changes,
    check,
    losses: (prev, next) =>
      editing.value
        ? fields
            .filter(
              (k) =>
                prev.ContactForm.includes(k) &&
                !next.ContactForm.includes(k) &&
                form.value[k] !== base(k),
            )
            .map((k) => ({
              object: active.value ? active.value.name + ' #' + active.value.id : '新增联系人',
              field: titles[k],
              value: form.value[k],
            }))
        : [],
    applied: (_, next) => {
      for (const k of fields) if (!next.ContactForm.includes(k)) form.value[k] = base(k)
    },
    focus: () => {
      if (editing.value) focus('#contact-name')
    },
  },
)
const args = computed(() => scene.layout.value.ContactForm ?? [])
const definition = computed(() => JSON.parse(scene.live.value?.form || schema))
function reset() {
  location.reload()
}
</script>
<template>
  <header class="appbar row">
    <span class="logo"><ContactRound :size="19" /></span><strong>客户关系</strong
    ><span class="count">/　联系人管理</span><span class="push" /><Button
      variant="outline"
      @click="scene.edit"
      ><SlidersHorizontal />修改组合</Button
    ><Button variant="ghost" aria-label="重置样例" @click="reset"><RotateCcw /></Button>
  </header>
  <main class="frame">
    <div class="heading">
      <h1>联系人管理</h1>
      <span class="count">当前员工 · 员工甲</span>
    </div>
    <p v-if="message" class="feedback" role="status">{{ message }}</p>
    <DefineBody>
      <form v-if="editing" @submit.prevent="save">
        <RecordFields
          :items="{ 联系人类型: active?.type ?? defaults.type, 跟进人: active?.owner ?? defaults.owner }"
        />
        <SchemaFields
          prefix="contact-"
          :schema="definition"
          :groups="groups(args)"
          :double="args.includes('double')"
          :values="form"
          :errors="{ name: error }"
          @change="
            (k, v) => {
              form[k] = v
              if (k === 'name') error = ''
            }
          "
        />
        <div class="row footer">
          <Button type="button" variant="ghost" @click="scene.edit"><SlidersHorizontal />修改组合</Button
          ><span class="push" /><Button type="button" variant="outline" @click="cancel">取消</Button
          ><Button type="submit">保存</Button>
        </div>
      </form>
      <template v-else-if="active"
        ><div class="row">
          <span class="avatar">{{ active.name.slice(0, 1) }}</span>
          <h2 class="wrap">{{ active.name }}</h2>
        </div>
        <RecordFields
          :items="
            Object.fromEntries(
              scene.layout.value.BusinessList.filter((k) => !['name', 'detail'].includes(k)).map((k) => [
                titles[k],
                base(k),
              ]),
            )
          "
        />
        <div class="row end">
          <Button variant="outline" @click="cancel">关闭</Button
          ><Button class="edit-contact" @click="edit">编辑联系人</Button>
        </div></template
      >
    </DefineBody>
    <section class="surface">
      <RevisionSurface :scene="scene">
        <template #simulation
          ><Button
            v-if="scene.consent.value && editing && args.includes('note')"
            variant="outline"
            @click="form.note = '已核对'"
            >模拟备注更新为已核对</Button
          ></template
        >
      </RevisionSurface>
    </section>
  </main>
</template>
<style>
.required {
  color: #ba2929;
}
.avatar {
  background: #e4ebff;
  color: #2c55be;
  padding: 12px 18px;
  border-radius: 50%;
  font-weight: 600;
}
.wrap {
  overflow-wrap: anywhere;
  max-width: 100%;
}
.footer {
  margin-top: 24px;
}
.excerpt,
.person[data-slot='button'] {
  max-width: 240px;
  display: block;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  line-height: 32px;
}
</style>
