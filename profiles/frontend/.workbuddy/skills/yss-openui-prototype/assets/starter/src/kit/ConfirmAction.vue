<script setup lang="ts">
import { preserveOutsideFocus } from '@/appearance/focus'
import { ref, watch } from 'vue'
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useHandheld } from './interaction'
const open = defineModel<boolean>('open', { required: true })
defineProps<{ title: string; description: string; action: string }>()
const emit = defineEmits<{ confirm: [] }>()
const mobile = useHandheld()
const previous = ref<HTMLElement>()
watch(
  open,
  (v) => {
    if (v && document.activeElement instanceof HTMLElement) previous.value = document.activeElement
  },
  { flush: 'sync' },
)
function confirm() {
  previous.value = undefined
  open.value = false
  emit('confirm')
}
</script>
<template>
  <Dialog v-model:open="open">
    <DialogContent
      :show-close-button="false"
      class="decision"
      :class="{ touch: mobile }"
      @close-auto-focus.prevent="!preserveOutsideFocus($event) && previous?.focus({ preventScroll: true })"
    >
      <DialogTitle>{{ title }}</DialogTitle>
      <DialogDescription>{{ description }}</DialogDescription>
      <div class="row end">
        <Button variant="outline" type="button" @click="open = false">取消</Button>
        <Button variant="ghost" class="danger" type="button" @click="confirm">{{ action }}</Button>
      </div>
    </DialogContent>
  </Dialog>
</template>
<style scoped>
:global(.decision[data-slot]) {
  width: min(380px, calc(100% - 32px));
  padding: 22px;
  gap: 12px;
}
.decision .danger {
  color: var(--yss-colors-error-text);
  background: var(--yss-colors-error-bg);
}
:global(.decision.touch) {
  border-radius: 20px;
  text-align: center;
}
.touch .row {
  margin-top: 6px;
}
.touch button {
  min-height: 44px;
  flex: 1;
  font-size: 16px;
}
</style>
