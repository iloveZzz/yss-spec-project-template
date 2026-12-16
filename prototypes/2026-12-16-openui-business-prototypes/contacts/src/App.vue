<script setup lang="ts">
import { computed, h, ref } from 'vue'
import { ContactRound, RotateCcw, SlidersHorizontal } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import ActionBar from './kit/ActionBar.vue'
import BusinessList from './kit/BusinessList.vue'
import FilterBar from './kit/FilterBar.vue'
import RecordPanel from './kit/RecordPanel.vue'
import RecordFields from './kit/RecordFields.vue'
import Surface from './kit/Surface.vue'
import { block, createScene } from './kit/scene'
import page from './page.oui?raw'
import { createReusableTemplate } from '@vueuse/core'
const [DefineBody, PanelBody] = createReusableTemplate()

document.title = '联系人管理 · 客户关系'
const defaults = { type: '默认类型', owner: '员工甲' }
const seed = [
  ['周晴', '已确认下周的沟通时间'],
  ['郑予安', '等待补充资料'],
  ['梁若琳', '优先通过电话联系'],
  ['沈浩', '已发送服务说明'],
  ['程明月', '下月回访'],
].map(([name, note], i) => ({ id: String(i + 1), name, note, ...defaults }))
type Contact = (typeof seed)[number]
const contacts = ref(seed.slice()),
  input = ref(''),
  term = ref(''),
  message = ref('')
const mode = ref<'new' | 'edit' | 'detail' | ''>('')
const active = ref<Contact>(),
  form = ref({ name: '', note: '' }),
  error = ref('')
const rows = computed(() => contacts.value.filter((c) => c.name.includes(term.value)))
function detail(c: Contact) {
  active.value = c
  mode.value = 'detail'
  error.value = ''
}
function edit(c?: Contact) {
  active.value = c
  form.value = { name: c?.name ?? '', note: c?.note ?? '' }
  mode.value = c ? 'edit' : 'new'
  message.value = error.value = ''
}
function cancel() {
  mode.value = mode.value === 'edit' ? 'detail' : ''
  error.value = ''
}
function save() {
  const name = form.value.name.trim()
  if (!name || Array.from(name).length > 100) {
    error.value = name ? '姓名不能超过 100 个字符' : '请输入联系人姓名'
    document.getElementById('contact-name')?.focus()
    return
  }
  const existing = active.value
  const saved = {
    ...defaults,
    id: existing?.id ?? String(contacts.value.length + 1),
    name,
    note: form.value.note,
  }
  if (existing) contacts.value = contacts.value.map((c) => (c.id === existing.id ? saved : c))
  else contacts.value.unshift(saved)
  message.value = existing ? '修改已保存' : '已新增联系人'
  if (existing) detail(saved)
  else mode.value = ''
}
const columns = { name: '联系人姓名', type: '联系人类型', owner: '跟进人', note: '备注' }
const scene = createScene(
  page,
  {
    FilterBar: block(
      () =>
        h(FilterBar, {
          label: '联系人姓名',
          placeholder: '输入姓名搜索',
          modelValue: input.value,
          'onUpdate:modelValue': (v) => (input.value = v),
          onSearch: () => (term.value = input.value.trim()),
          onReset: () => (term.value = ''),
        }),
      ['name', 'search', 'reset'],
    ),
    ActionBar: block(
      (args) =>
        h(
          ActionBar,
          { actions: args.map((key) => ({ key, label: '新增联系人' })), onAction: () => edit() },
          { default: () => h('strong', '联系人列表 · ' + rows.value.length) },
        ),
      ['create'],
    ),
    BusinessList: block(
      (args) =>
        h(
          BusinessList<Contact>,
          {
            rows: rows.value,
            columns: Object.fromEntries(
              args.filter((k) => k !== 'detail').map((k) => [k, columns[k as keyof typeof columns]]),
            ),
            empty: term.value ? '未找到匹配的联系人，请重置筛选' : '暂无联系人',
            openLabel: '查看',
            onOpen: detail,
          },
          {
            name: ({ row }: { row: Contact }) =>
              h(Button, { variant: 'link', onClick: () => detail(row), class: 'person' }, () => row.name),
            note: ({ row }: { row: Contact }) => h('span', { class: 'excerpt' }, row.note || '—'),
          },
        ),
      [...Object.keys(columns), 'detail'],
    ),
    ContactForm: block(
      (args) =>
        h(
          RecordPanel,
          {
            open: !!mode.value,
            drawer: mode.value === 'detail' || args.includes('drawer'),
            title:
              mode.value === 'detail' ? '联系人详情' : mode.value === 'edit' ? '编辑联系人' : '新增联系人',
            onClose: cancel,
          },
          { default: () => h(PanelBody) },
        ),
      ['name', 'save', 'cancel'],
      ['dialog', 'drawer', 'note'],
    ),
  },
  {
    check: ({ ContactForm: a }) =>
      a.includes('drawer') === a.includes('dialog') ? 'ContactForm 只能选用一种容器' : '',
    impact: (prev, next) =>
      prev.ContactForm?.includes('note') &&
      !next.ContactForm.includes('note') &&
      ['edit', 'new'].includes(mode.value) &&
      form.value.note !== (active.value?.note ?? '')
        ? '移除备注控件会放弃未保存的备注。姓名、筛选和已保存的备注保持不变。'
        : '',
    applied: (_, next) => {
      if (!next.ContactForm.includes('note')) form.value.note = active.value?.note ?? ''
    },
  },
)
const hasNote = computed(() => scene.layout.value.ContactForm?.includes('note'))
const examples = computed(() => {
  const source = scene.page.value || page
  return {
    改为抽屉: source.replace('"dialog"', '"drawer"'),
    改为弹窗: source.replace('"drawer"', '"dialog"'),
    移除备注: source.replace(/(ContactForm\(\[.*?)"note",\s*/, '$1'),
    无效组合: source.replace('ContactForm(', 'MissingForm('),
    还原布局: page,
  }
})
function reset() {
  location.reload()
}
</script>
<template>
  <header class="appbar row">
    <span class="logo"><ContactRound :size="19" /></span><strong>客户关系</strong
    ><span class="count">/　联系人管理</span><span class="push" />
    <Button variant="outline" @click="scene.edit"><SlidersHorizontal />修改组合</Button
    ><Button variant="ghost" aria-label="重置样例" @click="reset"><RotateCcw /></Button>
  </header>
  <main class="frame">
    <div class="heading">
      <h1>联系人管理</h1>
      <span class="count">当前员工 · 员工甲</span>
    </div>
    <p v-if="message" class="feedback" role="status">{{ message }}</p>
    <DefineBody>
      <template v-if="mode === 'detail'">
        <template v-if="active">
          <div class="row">
            <span class="avatar">{{ active.name.slice(0, 1) }}</span>
            <h2 class="wrap">{{ active.name }}</h2>
          </div>
          <RecordFields :items="{ 联系人类型: active.type, 跟进人: active.owner, 备注: active.note }" />
          <div class="row end">
            <Button variant="outline" @click="cancel">关闭</Button
            ><Button @click="edit(active)">编辑联系人</Button>
          </div>
        </template>
      </template>
      <template v-else>
        <form @submit.prevent="save">
          <RecordFields :items="{ 联系人类型: defaults.type, 跟进人: defaults.owner }" />
          <Label for="contact-name">联系人姓名 <span class="required">*</span></Label>
          <Input
            id="contact-name"
            v-model="form.name"
            placeholder="请输入联系人姓名"
            aria-required="true"
            :aria-invalid="!!error"
            :aria-describedby="error ? 'name-error' : undefined"
            @input="error = ''"
          />
          <p v-if="error" id="name-error" class="required" role="alert">{{ error }}</p>
          <template v-if="hasNote"
            ><Label for="contact-note">备注</Label
            ><Textarea id="contact-note" v-model="form.note" placeholder="填写备注"
          /></template>
          <div class="row footer">
            <Button type="button" variant="ghost" @click="scene.edit"><SlidersHorizontal />修改组合</Button
            ><span class="push" /><Button type="button" variant="outline" @click="cancel">取消</Button
            ><Button type="submit">保存</Button>
          </div>
        </form>
      </template>
    </DefineBody>
    <section class="surface"><Surface :scene="scene" :examples="examples" /></section>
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
