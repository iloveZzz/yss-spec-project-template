<script setup lang="ts">
import { preserveOutsideFocus } from '@/appearance/focus'
import { nextTick, ref, onErrorCaptured } from 'vue'
import { Renderer } from '@openuidev/vue-lang'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import type { Scene } from './scene'
const { scene } = defineProps<{ scene: Scene; examples?: Record<string, string> }>()
const { waiting, library, page, error, editing, draft, warning, busy, apply, cancel, edit, fail } = scene
// A remounted record dialog can otherwise take over the editor's focus trap.
const editorKey = ref(0)
function rollback(message: string) {
  fail(message)
  if (editing.value) nextTick(() => editorKey.value++)
}
onErrorCaptured((e) => {
  rollback('组件未能显示 · ' + e.message)
  return false
})
function updateDraft(value: string | number) {
  draft.value = String(value)
  warning.value = error.value = ''
}
function reported(errors: { severity?: string; message: string }[]) {
  const e = errors.find((e) => e.severity !== 'warning')
  if (e) rollback('OpenUI · ' + e.message)
}
</script>
<template>
  <div v-if="error && !editing" class="alert" role="alert">
    {{ error }} <Button variant="outline" @click="edit">修正组合</Button>
  </div>
  <Renderer v-if="page" :library="library" :response="page" :is-streaming="false" @error="reported" />
  <Dialog
    :key="editorKey"
    :open="editing"
    @update:open="
      (v) => {
        if (!v && !busy) cancel()
      }
    "
  >
    <DialogContent @close-auto-focus="preserveOutsideFocus" class="editor">
      <DialogHeader
        ><DialogTitle>修改页面组合</DialogTitle
        ><DialogDescription
          >仅更新这次预览。可复制下方内容保存到 page.oui。</DialogDescription
        ></DialogHeader
      >
      <div class="row">
        <Button
          v-for="(source, name) in examples"
          :key="name"
          :disabled="busy"
          variant="outline"
          @click="updateDraft(source)"
          >{{ name }}</Button
        >
      </div>
      <Textarea
        aria-label="OpenUI 页面描述"
        :model-value="draft"
        :disabled="busy"
        @update:model-value="updateDraft"
        spellcheck="false"
      />
      <div role="alert" v-if="warning || error" class="alert">{{ error || warning }}</div>
      <div v-if="waiting" class="feedback" role="status">{{ waiting }}<slot name="pending" /></div>
      <slot v-else name="returned" />
      <div class="row end">
        <Button variant="outline" :disabled="busy" @click="cancel">放弃改稿</Button
        ><Button :disabled="busy || !!waiting" @click="apply(!!warning)">{{
          warning ? '确认影响并应用' : '应用改稿'
        }}</Button>
      </div>
    </DialogContent>
  </Dialog>
</template>
