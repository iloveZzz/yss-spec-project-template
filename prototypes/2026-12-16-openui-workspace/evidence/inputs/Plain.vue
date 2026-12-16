<script setup lang="ts">
import { ref, nextTick } from 'vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import ClearField from './kit/ClearField.vue'
import BusinessList from './kit/BusinessList.vue'
import RecordPanel from './kit/RecordPanel.vue'
import RecordFields from './kit/RecordFields.vue'
type Task = { id: string; name: string; note: string }
const rows = ref<Task[]>([{ id: '1', name: '整理会议纪要', note: '补充参会名单' }])
const active = ref<Task>(),
  editing = ref(false),
  error = ref('')
const draft = ref({ name: '', note: '' })
function edit() {
  draft.value = { name: active.value?.name ?? '', note: active.value?.note ?? '' }
  editing.value = true
  error.value = ''
}
function close() {
  if (!editing.value) active.value = undefined
  editing.value = false
}
function save() {
  const name = draft.value.name.trim()
  if (!name) {
    error.value = '请输入任务名称'
    nextTick(() => document.getElementById('task-name')?.focus())
    return
  }
  const task = active.value ?? { id: String(rows.value.length + 1), name, note: '' }
  Object.assign(task, draft.value, { name })
  if (!active.value) rows.value.push(task)
  active.value = task
  close()
}
</script>
<template>
  <main class="frame">
    <div class="heading row">
      <h1>任务列表</h1>
      <span class="push" /><Button @click="edit">新增任务</Button>
    </div>
    <section class="surface">
      <BusinessList
        :rows="rows"
        :columns="{ name: '任务名称', note: '备注' }"
        open-label="查看"
        @open="active = $event"
      />
      <RecordPanel
        :open="editing || !!active"
        :drawer="!editing"
        :title="editing ? (active ? '编辑任务' : '新增任务') : '任务详情'"
        @close="close"
      >
        <form v-if="editing" @submit.prevent="save">
          <Label for="task-name">任务名称 *</Label>
          <ClearField v-model="draft.name" label="任务名称"
            ><Input
              id="task-name"
              v-model="draft.name"
              placeholder="请输入任务名称"
              @input="error = ''"
          /></ClearField>
          <p v-if="error" role="alert">{{ error }}</p>
          <Label for="task-note">备注</Label
          ><ClearField v-model="draft.note" label="备注"
            ><Textarea id="task-note" v-model="draft.note" placeholder="请输入备注"
          /></ClearField>
          <div class="row end mt-5">
            <Button type="button" variant="outline" @click="close">取消</Button
            ><Button type="submit">保存</Button>
          </div>
        </form>
        <template v-else-if="active"
          ><RecordFields :items="{ 任务名称: active.name, 备注: active.note }" />
          <div class="row end">
            <Button variant="outline" @click="close">关闭详情</Button
            ><Button @click="edit">编辑</Button>
          </div></template
        >
      </RecordPanel>
    </section>
  </main>
</template>
