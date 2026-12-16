<script setup lang="ts">
import { computed, h, ref } from 'vue'
import { ContactRound, RotateCcw, SlidersHorizontal } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import ClearField from './kit/ClearField.vue'
import SingleSelect from './kit/SingleSelect.vue'
import QueryForm from './kit/QueryForm.vue'
import TablePagination from './kit/TablePagination.vue'
import { usePagedList } from './kit/usePagedList'
import ActionBar from './kit/ActionBar.vue'
import BusinessList from './kit/BusinessList.vue'
import FilterBar from './kit/FilterBar.vue'
import RecordPanel from './kit/RecordPanel.vue'
import RecordFields from './kit/RecordFields.vue'
import Surface from './kit/Surface.vue'
import { block, createScene } from './kit/scene'
import page from './page.oui?raw'
import { createReusableTemplate } from '@vueuse/core'
const [DefineOptions, ListOptions] = createReusableTemplate()
const [DefinePager, Pager] = createReusableTemplate()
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
const alternate = new URLSearchParams(location.search).has('sort')
const staff = ['员工甲', '员工乙'].map((value) => ({ value, label: value }))
if (alternate) seed.length = 0
const names = alternate ? ['林甲1', '林甲2', '林甲3'] : ['林一', '林二', '林三', '周四', '林四']
names.forEach((name, i) =>
  seed.push({
    ...defaults,
    id: String(i + 101),
    name,
    owner: i === 4 ? defaults.owner : '员工乙',
    note: '待回访',
  }),
)
const contacts = ref(seed.slice()),
  input = ref(''),
  term = ref(''),
  message = ref('')
const mode = ref<'new' | 'edit' | 'detail' | ''>('')
const active = ref<Contact>(),
  form = ref({ name: '', note: '' }),
  error = ref('')
const owner = ref(''),
  appliedOwner = ref('')
const order = ref(alternate ? 'name' : 'id')
const { current, descending, hidden, rows, pages, visible, reverseOrder, size } = usePagedList({
  rows: () => contacts.value,
  matches,
  size: 2,
  compare: (a, b) =>
    (order.value === 'name' ? a.name.localeCompare(b.name, 'zh-CN') : 0) || Number(a.id) - Number(b.id),
})
function matches(c: Contact) {
  return c.name.includes(term.value) && (!appliedOwner.value || appliedOwner.value === c.owner)
}
function search() {
  term.value = input.value.trim()
  appliedOwner.value = owner.value
  current.value = 1
  message.value = ''
}
function clearSearch() {
  input.value = owner.value = ''
  search()
}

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
    ...(existing ?? defaults),
    id: existing?.id ?? String(106 + contacts.value.length - seed.length),
    name,
    note: form.value.note,
  }
  if (existing) contacts.value = contacts.value.map((c) => (c.id === existing.id ? saved : c))
  else contacts.value.unshift(saved)
  message.value = existing ? '修改已保存' : '已新增联系人'
  if (!matches(saved)) message.value += '，当前筛选条件下不可见，请重置查询。'
  if (existing) detail(saved)
  else mode.value = ''
}
const columns = { id: '编号', name: '联系人姓名', type: '联系人类型', owner: '跟进人', note: '备注' }
const scene: ReturnType<typeof createScene> = createScene(
  page,
  {
    FilterBar: block(
      () =>
        h(
          FilterBar,
          {
            label: '联系人姓名',
            placeholder: '输入姓名搜索',
            modelValue: input.value,
            'onUpdate:modelValue': (v) => (input.value = v),
            onSearch: search,
            onReset: clearSearch,
          },
          {
            default: () => [
              h('span', '跟进人'),
              h(SingleSelect, {
                label: '跟进人',
                options: staff,
                modelValue: owner.value,
                'onUpdate:modelValue': (v) => (owner.value = v),
              }),
            ],
          },
        ),
      ['name', 'owner', 'search', 'reset'],
    ),
    Pagination: block(() => h(Pager), ['prev', 'next']),
    ActionBar: block(
      (args) =>
        h(
          ActionBar,
          { actions: args.map((key) => ({ key, label: '新增联系人' })), onAction: () => edit() },
          { default: () => h(ListOptions) },
        ),
      ['create'],
    ),
    BusinessList: block(
      (args) =>
        h(
          BusinessList<Contact>,
          {
            rows: visible.value,
            columns: Object.fromEntries(
              args
                .filter((k) => k !== 'detail' && !hidden.value.includes(k))
                .map((k) => [k, columns[k as keyof typeof columns]]),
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
            locked: scene.editing.value,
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
    重排并改抽屉: source
      .replace('filter, tools', 'tools, filter')
      .replace('"type", "owner"', '"owner", "type"')
      .replace('"dialog"', '"drawer"'),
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
    <p v-if="message" class="feedback" role="status">
      {{ message }}
      <Button v-if="message.includes('不可见')" variant="link" @click="clearSearch">重置查询</Button>
    </p>
    <DefineOptions>
      <strong>联系人列表 · {{ rows.length }}</strong>
      <select aria-label="排序字段" v-model="order" @change="current = 1">
        <option value="id">编号</option>
        <option value="name">姓名</option>
      </select>
      <Button variant="outline" @click="reverseOrder">{{ descending ? '↓ 降序' : '↑ 升序' }}</Button>
      <label v-for="key in ['owner', 'type', 'note'] as const" :key="key" class="row">
        <input type="checkbox" v-model="hidden" :value="key" />隐藏{{ columns[key] }}</label
      >
    </DefineOptions>
    <DefinePager>
      <TablePagination v-if="rows.length" v-model="current" :size="size" :pages="pages" />
      <Button v-else variant="link" @click="clearSearch">重置查询</Button>
    </DefinePager>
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
        <QueryForm @submit="save">
          <RecordFields
            :items="{ 联系人类型: active?.type ?? defaults.type, 跟进人: active?.owner ?? defaults.owner }"
          />
          <Label for="contact-name">联系人姓名 <span class="required">*</span></Label>
          <ClearField v-model="form.name" label="联系人姓名"
            ><Input
              id="contact-name"
              v-model="form.name"
              placeholder="请输入联系人姓名"
              aria-required="true"
              :aria-invalid="!!error"
              :aria-describedby="error ? 'name-error' : undefined"
              @input="error = ''"
            />
          </ClearField>
          <p v-if="error" id="name-error" class="required" role="alert">{{ error }}</p>
          <template v-if="hasNote"
            ><Label for="contact-note">备注</Label
            ><ClearField v-model="form.note" label="备注"
              ><Textarea id="contact-note" v-model="form.note" placeholder="填写备注" /></ClearField
          ></template>
          <div class="row footer">
            <Button type="button" variant="ghost" @click="scene.edit"><SlidersHorizontal />修改组合</Button
            ><span class="push" /><Button type="button" variant="outline" @click="cancel">取消</Button
            ><Button type="submit">保存</Button>
          </div>
        </QueryForm>
      </template>
    </DefineBody>
    <section class="surface"><Surface :scene="scene" :examples="examples" /></section>
  </main>
</template>
<style>
.toolbar select {
  border: 1px solid #d4dbe6;
  border-radius: 6px;
  min-height: 32px;
  padding: 4px 10px;
}
.toolbar label {
  gap: 5px;
  cursor: pointer;
  color: #48566e;
}
.toolbar input {
  accent-color: #305ed2;
  width: 16px;
  height: 16px;
}
.record form {
  display: grid;
  gap: 10px;
}
.record form label {
  margin: 4px 0 0;
}
@media (max-width: 720px) {
  .toolbar label,
  .toolbar select {
    min-height: 40px;
  }
}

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
