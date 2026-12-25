<script setup lang="ts">
import { z } from 'zod'
import RecoveryNotice from './kit/RecoveryNotice.vue'
import { useRecovery, records, recordFields } from './kit/recovery'
import ThemePicker from '@/appearance/ThemePicker.vue'
import { computed, h, nextTick, ref } from 'vue'
import { createReusableTemplate } from '@vueuse/core'
import { Button } from '@/components/ui/button'
import BusinessList from './kit/BusinessList.vue'
import RecordFields from './kit/RecordFields.vue'
import ConfirmAction from './kit/ConfirmAction.vue'
import RecordPanel from './kit/RecordPanel.vue'
import SchemaFields from './kit/SchemaFields.vue'
import RevisionSurface from './kit/RevisionSurface.vue'
import { createRevision } from './kit/revision'
import { createFields, fieldBlock } from './kit/fields'
import fieldHistory from './field-history.json?raw'
import page from './page.oui?raw'
import form from './task.form.schema.json?raw'

// This trusted definition must stay independent of the editable form.
const core = {
  type: 'object',
  required: ['name'],
  properties: {
    name: { type: 'string', title: '任务名称' },
    note: { type: 'string', title: '备注', 'x-widget': 'textarea' },
  },
}
const keys = Object.keys(core.properties)
const access = () => true // Single local role. Replace with the host's current access check.
const fields = createFields(
  JSON.stringify(core),
  { list: 'Records', detail: 'Details', edit: 'Editor' },
  access,
  JSON.parse(fieldHistory),
)
type Row = Record<string, string> & { id: string }
const rows = ref<Row[]>([{ id: '1', name: '整理会议纪要', note: '补充参会名单' }])
const active = ref<Row>(),
  editing = ref(false),
  draft = ref<Record<string, string>>({}),
  errors = ref<Record<string, string>>({})
const [DefinePanel, Panel] = createReusableTemplate()
function display(k: string, v: string) {
  return fields.display(schema.value, k, v)
}
function entries(keys: string[], value: (k: string) => string) {
  return Object.fromEntries(keys.map((k) => [k, value(k)]))
}
const scene = createRevision(
  page,
  {
    Records: fieldBlock(
      (a) =>
        h(BusinessList<Row>, {
          rows: rows.value.map((r) => ({
            id: r.id,
            ...entries(a, (k) => display(k, r[k]) || '—'),
          })),
          columns: entries(a, (k) => schema.value.properties[k].title),
          openLabel: '查看',
          onOpen: (r) => {
            active.value = rows.value.find((row) => row.id === r.id)
          },
        }),
      keys,
    ),
    Details: fieldBlock(() => (active.value && !editing.value ? h(Panel) : null), keys),
    Editor: fieldBlock(() => (editing.value ? h(Panel) : null), keys),
  },
  {
    name: '任务',
    version: '1',
    form,
    access,
    ...fields.bindings(() => rows.value),
    check: fields.check,
    losses: (prev, next, a, b) =>
      editing.value
        ? fields.losses(
            prev,
            next,
            a,
            b,
            active.value ? '任务 #' + active.value.id : '新增任务',
            draft.value,
            active.value ?? {},
          )
        : [],
    applied: (prev, next, a, b) =>
      fields.reconcile(prev, next, a, b, draft.value, active.value ?? {}),
    focus() {
      if (editing.value) focusName()
    },
  },
)
const schema = computed(() => fields.parse(scene.live.value?.form || form))
const layout = scene.layout
const details = computed(() =>
  Object.fromEntries(
    layout.value.Details.map((k) => [
      schema.value.properties[k].title,
      display(k, active.value![k]),
    ]),
  ),
)
function focusName() {
  nextTick(() => document.getElementById('task-name')?.focus())
}
function edit() {
  draft.value = entries(layout.value.Editor, (k) => active.value?.[k] ?? '')
  errors.value = {}
  editing.value = true
}
const discardOpen = ref(false)
function requestClose() {
  if (
    editing.value &&
    layout.value.Editor.some((k) => (draft.value[k] ?? '') !== (active.value?.[k] ?? ''))
  )
    discardOpen.value = true
  else close()
}
function close() {
  if (!editing.value) active.value = undefined
  editing.value = false
}
function save() {
  if (!access() || !editing.value) return
  const name = draft.value.name.trim()
  errors.value = fields.validate(schema.value, layout.value, draft.value, active.value ?? {})
  if (!name) errors.value.name = '请输入任务名称'
  const first = layout.value.Editor.find((k) => errors.value[k])
  if (first) {
    nextTick(() => document.getElementById('task-' + first)?.focus())
    return
  }
  const row = active.value ?? { id: String(rows.value.length + 1) }
  Object.assign(row, fields.patch(schema.value, layout.value, draft.value, row), { name })
  if (!active.value) rows.value.push(row)
  active.value = row
  close()
}
const recovery = useRecovery(
  scene,
  () => 'local',
  () => ({
    rows: rows.value,
    active: active.value?.id,
    editing: editing.value,
    draft: editing.value ? draft.value : {},
  }),
  (raw) => {
    const value = z
      .object({
        rows: records,
        active: z.string().optional(),
        editing: z.boolean(),
        draft: recordFields,
      })
      .parse(raw)
    fields.verifyValues([...value.rows, value.draft])
    rows.value = value.rows
    active.value = rows.value.find((r) => r.id === value.active)
    editing.value = value.editing && (!value.active || !!active.value)
    if (editing.value)
      draft.value = entries(layout.value.Editor, (k) => value.draft[k] ?? active.value?.[k] ?? '')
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
    <main class="frame">
      <div class="heading row">
        <h1>{{ scene.live.value?.title || '任务列表' }}</h1>
        <span class="push" />
        <ThemePicker v-if="showAppearance" compact />
        <Button variant="outline" @click="scene.edit">修改组合</Button>
        <Button :disabled="!scene.live.value || !access()" @click="edit">新增任务</Button>
      </div>
      <section class="surface">
        <DefinePanel>
          <RecordPanel
            open
            :drawer="!editing"
            :locked="scene.editing.value || discardOpen"
            :title="editing ? (active ? '编辑任务' : '新增任务') : '任务详情'"
            @close="requestClose"
          >
            <form v-if="editing" @submit.prevent="save">
              <ConfirmAction
                v-model:open="discardOpen"
                title="放弃本次编辑？"
                description="未保存的任务内容将丢失。"
                action="确认放弃"
                @confirm="close"
              />
              <SchemaFields
                prefix="task-"
                :schema="schema"
                :display="display"
                :groups="[layout.Editor]"
                :double="false"
                :values="draft"
                :errors="errors"
                @change="
                  (k, v) => {
                    draft[k] = v
                    delete errors[k]
                  }
                "
              />
              <div class="row mt-5">
                <Button type="button" variant="ghost" @click="scene.edit">修改组合</Button
                ><span class="push" /><Button type="button" variant="outline" @click="requestClose"
                  >取消</Button
                ><Button type="submit">保存</Button>
              </div>
            </form>
            <template v-else-if="active"
              ><RecordFields :items="details" />
              <div class="row end">
                <Button variant="outline" @click="close">关闭详情</Button
                ><Button @click="edit">编辑</Button>
              </div></template
            >
          </RecordPanel>
        </DefinePanel>
        <RevisionSurface :scene="scene"
          ><template #storage><RecoveryNotice :state="recovery" /></template
        ></RevisionSurface>
      </section>
    </main>
  </template>
  <p v-else-if="recovery.revoked.value" role="alert">当前身份或权限已变化，请重新打开。</p>
  <p v-else role="status">正在核对本机记录与访问权限…</p>
</template>
