<script setup lang="ts">
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Sheet, SheetContent, SheetTitle, SheetDescription } from '@/components/ui/sheet'
const props = defineProps<{
  locked?: boolean
  drawer: boolean
  open: boolean
  title: string
  wide?: boolean
}>()
const emit = defineEmits<{ close: [] }>()
function handleOpenChange(value: boolean) {
  if (!value && !props.locked) emit('close')
}
function preventWhenLocked(event: Event) {
  if (props.locked) event.preventDefault()
}
</script>
<template>
  <component :is="drawer ? Sheet : Dialog" :open="open" @update:open="handleOpenChange">
    <component
      :is="drawer ? SheetContent : DialogContent"
      :class="['record', { wide }]"
      @interact-outside.prevent
      @escape-key-down="preventWhenLocked"
    >
      <component :is="drawer ? SheetTitle : DialogTitle" class="record-title">{{ title }}</component>
      <component :is="drawer ? SheetDescription : DialogDescription" class="sr-only">{{ title }}</component>
      <slot />
    </component>
  </component>
</template>
