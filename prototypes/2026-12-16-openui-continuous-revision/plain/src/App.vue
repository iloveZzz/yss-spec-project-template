<script setup lang="ts">
import { computed, ref } from 'vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogTitle, DialogContent, DialogDescription } from '@/components/ui/dialog'
import { Sheet, SheetTitle, SheetContent, SheetDescription } from '@/components/ui/sheet'
import { Table, TableHeader, TableRow, TableHead, TableCell, TableBody } from '@/components/ui/table'
document.title = '联系人管理 · 普通 Vue'
type Contact = Record<string, string>
const defaults = { type: '默认类型', owner: '员工甲' }
const data = ref<Contact[]>(
  [
    ['周晴', '已确认下周的沟通时间'],
    ['郑予安', '等待补充资料'],
    ['梁若琳', '优先通过电话联系'],
    ['沈浩', '已发送服务说明'],
    ['程明月', '下月回访'],
  ].map(([name, note], i) => ({ id: String(i + 1), name, note, ...defaults })),
)
const input = ref(''),
  query = ref(''),
  selected = ref<Contact>(),
  draft = ref<Contact>(),
  error = ref(''),
  message = ref('')
const rows = computed(() => data.value.filter((x) => x.name.includes(query.value)))
function edit() {
  error.value = ''
  draft.value = selected.value ? { ...selected.value } : { name: '', note: '', ...defaults }
}
function save() {
  if (!draft.value) return
  const name = draft.value.name.trim()
  if (!name || [...name].length > 100) {
    error.value = name ? '姓名不能超过 100 个字符' : '请输入联系人姓名'
    document.getElementById('contact-name')?.focus()
    return
  }
  const saved = { ...draft.value, name }
  if (selected.value) Object.assign(selected.value, saved)
  else data.value.unshift({ ...saved, id: String(data.value.length + 1) })
  draft.value = undefined
  message.value = '保存成功'
}
function reset() {
  location.reload()
}
</script>
<template>
  <header class="appbar row">
    <strong>客户关系</strong><span class="push" /><Button variant="outline" @click="reset"
      >重置样例</Button
    >
  </header>
  <main class="frame">
    <div class="heading">
      <h1>联系人管理</h1>
      <span class="count">当前员工 · 员工甲</span>
    </div>
    <p v-if="message" role="status" class="feedback">{{ message }}</p>
    <section class="surface workspace">
      <div class="row toolbar">
        <strong>联系人列表 · {{ rows.length }}</strong
        ><span class="push" /><Button @click="edit">新增联系人</Button>
      </div>
      <form class="filters row" @submit.prevent="query = input.trim()">
        <Label for="query">联系人姓名</Label
        ><Input id="query" placeholder="输入姓名搜索" v-model="input" /><Button>搜索</Button
        ><Button variant="outline" type="button" @click="input = query = ''">重置</Button>
      </form>
      <Table>
        <TableHeader
          ><TableRow
            ><TableHead>联系人姓名</TableHead><TableHead>联系电话</TableHead
            ><TableHead>联系人类型</TableHead><TableHead>跟进人</TableHead><TableHead>备注</TableHead
            ><TableHead>操作</TableHead></TableRow
          ></TableHeader
        >
        <TableBody
          ><TableRow v-for="r in rows" :key="r.id"
            ><TableCell
              ><Button variant="link" @click="selected = r">{{ r.name }}</Button></TableCell
            ><TableCell>{{ r.phone }}</TableCell
            ><TableCell>{{ r.type }}</TableCell
            ><TableCell>{{ r.owner }}</TableCell
            ><TableCell>{{ r.note }}</TableCell
            ><TableCell><Button variant="link" @click="selected = r">查看</Button></TableCell></TableRow
          ></TableBody
        >
      </Table>
      <p v-if="!rows.length" class="empty">未找到匹配的联系人，请重置筛选</p>
    </section>
    <Sheet
      :open="!!selected && !draft"
      @update:open="
        (v) => {
          if (!v) selected = undefined
        }
      "
      ><SheetContent class="record" v-if="selected"
        ><SheetTitle>联系人详情</SheetTitle><SheetDescription>{{ selected.name }}</SheetDescription>
        <dl class="facts">
          <div>
            <dt>联系人类型</dt>
            <dd>{{ selected.type }}</dd>
          </div>
          <div>
            <dt>跟进人</dt>
            <dd>{{ selected.owner }}</dd>
          </div>
          <div>
            <dt>备注</dt>
            <dd>{{ selected.note }}</dd>
          </div>
          <div>
            <dt>联系电话</dt>
            <dd>{{ selected.phone }}</dd>
          </div>
        </dl>
        <div class="row end">
          <Button variant="outline" @click="selected = undefined">关闭</Button
          ><Button @click="edit">编辑联系人</Button>
        </div></SheetContent
      ></Sheet
    >
    <Sheet
      :open="!!draft"
      @update:open="
        (v) => {
          if (!v) draft = undefined
        }
      "
      ><SheetContent v-if="draft" class="record" @interact-outside.prevent>
        <SheetTitle>{{ selected ? '编辑联系人' : '新增联系人' }}</SheetTitle><SheetDescription
          >联系人类型 · {{ draft.type }}　跟进人 · {{ draft.owner }}</SheetDescription
        >
        <form @submit.prevent="save">
          <div class="fields">
            <div>
              <Label for="contact-name">联系人姓名 *</Label
              ><Input id="contact-name" v-model="draft.name" @input="error = ''" />
              <p role="alert" v-if="error">{{ error }}</p>
            </div>
            <div>
              <Label for="contact-phone">联系电话</Label
              ><Input id="contact-phone" v-model="draft.phone" />
            </div>
          </div>
          <div class="row end">
            <Button variant="outline" type="button" @click="draft = undefined">取消</Button
            ><Button type="submit">保存</Button>
          </div>
        </form></SheetContent
      ></Sheet
    >
  </main>
</template>
<style scoped>
.fields {
  display: grid;
  gap: 16px;
  margin-bottom: 20px;
}
.fields label {
  margin-bottom: 8px;
}
.note {
  grid-column: 1/-1;
}
[role='alert'] {
  color: #ba2929;
}
@media (min-width: 600px) {
  .fields {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
