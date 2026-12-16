<script setup lang="ts">
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Sheet, SheetContent, SheetTitle, SheetDescription } from '@/components/ui/sheet'
defineProps<{ drawer: boolean; open: boolean; title: string; wide?: boolean }>()
defineEmits<{ close: [] }>()
</script>
<template>
  <component
    :is="drawer ? Sheet : Dialog"
    :open="open"
    @update:open="
      (v: boolean) => {
        if (!v) $emit('close')
      }
    "
  >
    <component
      :is="drawer ? SheetContent : DialogContent"
      :class="['record', { wide }]"
      @interact-outside.prevent
    >
      <component :is="drawer ? SheetTitle : DialogTitle" class="record-title">{{ title }}</component>
      <component :is="drawer ? SheetDescription : DialogDescription" class="sr-only">{{ title }}</component>
      <slot />
    </component>
  </component>
</template>
