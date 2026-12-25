<script setup lang="ts">
import { preserveOutsideFocus } from '@/appearance/focus'
import { defineAsyncComponent, onErrorCaptured, computed, ref, watch } from 'vue'
import { Renderer } from '@openuidev/vue-lang'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogHeader,
  DialogDescription,
} from '@/components/ui/dialog'
import { canTransfer, type Revision } from './revision'
const { scene } = defineProps<{ scene: Revision }>()
const {
  page,
  library,
  editing,
  edit,
  cancel,
  error,
  notice,
  fail,
  busy,
  draft,
  update,
  candidate,
  change,
  options,
  waiting,
  consent,
  simulate,
  step,
  index,
  history,
  target,
  pending,
  download,
  load,
  preview,
  imported,
  inspect,
  resetDraft,
  apply,
} = scene
const VisualEditor = defineAsyncComponent(() => import('./VisualEditor.vue'))
const { visual, formMode } = scene
const file = ref<HTMLInputElement>()
watch(editing, (open) => {
  if (!open) formMode.value = false
})
const key = computed(() => (formMode.value ? 'form' : 'page'))
const locked = computed(() => target.value !== undefined || !!imported.value)
const action = computed(() =>
  imported.value
    ? '导入'
    : target.value === undefined
      ? '改稿'
      : target.value < index.value
        ? '撤销'
        : '重做',
)
function read() {
  const f = file.value?.files?.[0]
  if (f) load(f)
  if (file.value) file.value.value = ''
}
onErrorCaptured((e) => {
  fail('组件未能显示 · ' + e.message)
  return false
})
</script>
<template>
  <div v-if="options.access && !options.access()" role="alert" class="alert">
    查看权限已收回，已隐藏页面和改稿内容。
  </div>
  <template v-else>
    <div v-if="error && !editing" class="alert" role="alert">
      {{ error }} <Button variant="outline" @click="edit">修正组合</Button>
    </div>
    <Renderer
      :key="scene.generation.value"
      v-if="page"
      :library="library"
      :response="page"
      :is-streaming="false"
      @error="
        (errors) => {
          const issue = errors.find((e) => e.severity !== 'warning')
          if (issue) fail(issue.message)
        }
      "
    />
    <Dialog
      :key="scene.editorKey.value"
      :open="editing"
      @update:open="
        (v) => {
          if (!v) cancel()
        }
      "
    >
      <DialogContent
        @close-auto-focus="preserveOutsideFocus"
        class="editor revision"
        @interact-outside.prevent
      >
        <DialogHeader
          ><DialogTitle>修改页面组合</DialogTitle
          ><DialogDescription
            >{{ options.name }} · 生效稿 {{ Math.max(index, 0) }} /
            {{ Math.max(0, history.length - 1) }}　仅导出起始稿至生效稿的设计变化</DialogDescription
          ></DialogHeader
        >
        <div class="row">
          <Button variant="outline" :disabled="busy || !!waiting || index <= 0" @click="step(-1)"
            >撤销</Button
          >
          <Button
            variant="outline"
            :disabled="busy || !!waiting || index >= history.length - 1"
            @click="step(1)"
            >重做</Button
          >
          <span class="push" />
          <Button variant="ghost" :disabled="!canTransfer || !page || busy" @click="download"
            >导出设计</Button
          >
          <Button
            variant="outline"
            :disabled="!canTransfer || busy || !!waiting || !page"
            @click="scene.freeze"
            >固化工程</Button
          >
          <input hidden type="file" accept=".json" ref="file" @change="read" />
          <Button variant="outline" :disabled="!canTransfer || busy || !page" @click="file?.click()"
            >导入设计</Button
          >
          <Button v-if="preview && !imported" variant="outline" @click="inspect(preview)"
            >复核上次导入</Button
          >
        </div>
        <p v-if="!canTransfer" role="status">
          当前地址可编辑。导入、导出或固化工程请使用 localhost 或 HTTPS。
        </p>
        <div v-if="pending" class="alert">
          尚有候选未应用，是否放弃设计编辑？业务输入会保留。
          <div class="row">
            <Button variant="outline" @click="pending = undefined">保留候选</Button
            ><Button :disabled="!!waiting" @click="pending()">放弃候选并继续</Button>
          </div>
        </div>
        <template v-else>
          <div v-if="locked" class="row feedback">
            预览{{ action }} · {{ imported?.source ?? '第 ' + target + ' 步' }}
            {{ imported?.version }}<span class="push" /><Button
              variant="outline"
              :disabled="busy"
              @click="resetDraft()"
              >返回编辑</Button
            >
          </div>
          <div v-else class="row">
            <Button
              v-for="(fn, label) in options.changes"
              :key="label"
              variant="outline"
              :disabled="busy"
              @click="change(fn)"
              >{{ label }}</Button
            >
          </div>
          <div class="row">
            <Button
              v-if="!locked"
              variant="outline"
              :aria-pressed="visual"
              @click="visual = !visual"
              >{{ visual ? '查看源码' : '可视化编辑' }}</Button
            >
            <slot name="storage" />
          </div>
          <VisualEditor v-if="visual && !locked" :scene="scene" />
          <div class="row" v-if="options.form && (!visual || locked)">
            <Button :variant="formMode ? 'ghost' : 'secondary'" @click="formMode = false"
              >页面与布局</Button
            ><Button :variant="formMode ? 'secondary' : 'ghost'" @click="formMode = true"
              >表单 JSON Schema</Button
            >
          </div>
          <Textarea
            v-if="!visual || locked"
            :aria-label="formMode ? '表单定义' : 'OpenUI 页面描述'"
            :readonly="locked || busy"
            :model-value="draft[key]"
            @update:model-value="(v) => update(key, String(v))"
            spellcheck="false"
          />
          <div class="review" aria-live="polite">
            <strong>设计差异</strong>
            <p v-for="line in candidate.changes" :key="line">{{ line }}</p>
            <div v-if="candidate.impact.length" class="impact">
              <strong>影响范围</strong>
              <p v-for="line in candidate.impact" :key="line">{{ line }}</p>
            </div>
            <p v-if="!candidate.changes.length && !candidate.issue">与生效稿一致</p>
            <p v-if="!candidate.issue" class="count">
              保留当前对象、权限、筛选、选择、已保存结果及其余输入
            </p>
          </div>
          <div v-if="candidate.losses.length" class="alert">
            <strong>将放弃未保存输入</strong>
            <p v-for="item in candidate.losses" :key="JSON.stringify([item.object, item.field])">
              {{ item.object }} · {{ item.field }}「{{ item.value || '已清空' }}」
            </p>
          </div>
          <p role="status" v-if="notice && !error">{{ notice }}</p>
          <div role="alert" v-if="error || candidate.issue" class="alert">
            {{ error || candidate.issue }}
          </div>
          <slot name="simulation" />
          <label class="row count"><Checkbox v-model="simulate" />模拟下次接替失败</label>
          <div v-if="waiting" class="feedback" role="status">
            {{ waiting }}<slot name="pending" />
          </div>
          <slot v-else name="returned" />
          <div class="row end revision-actions">
            <Button variant="outline" :disabled="busy" @click="cancel">放弃改稿</Button
            ><Button :disabled="busy || !!waiting || !!candidate.issue" @click="apply">{{
              consent ? '确认放弃并应用' : '应用' + action
            }}</Button>
          </div>
        </template>
      </DialogContent>
    </Dialog>
  </template>
</template>
<style>
.editor.revision {
  width: min(800px, 96vw);
  gap: 12px;
  overflow-wrap: anywhere;
}
.revision .revision-actions {
  position: sticky;
  bottom: -1px;
  background: var(--brand-color-bg-elevated, white);
  padding-block: 8px;
  margin-bottom: -8px;
  border-top: 1px solid var(--yss-colors-border);
  box-shadow: 0 16px 0 0 var(--brand-color-bg-elevated, white);
}
.revision .impact {
  color: var(--yss-colors-warning-text);
  margin-top: 8px;
  border-top: 1px solid var(--yss-colors-border);
  padding-top: 8px;
}
.revision .review {
  font-size: 13px;
  background: var(--yss-colors-surface-subtle);
  border-radius: 6px;
  padding: 12px 16px;
  line-height: 1.7;
}
.revision textarea {
  resize: vertical;
  max-height: 30vh;
  field-sizing: fixed;
  flex: none;
}
.revision .row {
  gap: 8px;
}
.revision label[data-slot],
.revision .count {
  min-height: 0;
}
.revision label {
  cursor: pointer;
}
@media (max-width: 520px) {
  .editor.revision {
    padding: 18px 14px;
  }
  .revision [data-slot='button'] {
    padding: 0 9px;
  }
}
</style>
