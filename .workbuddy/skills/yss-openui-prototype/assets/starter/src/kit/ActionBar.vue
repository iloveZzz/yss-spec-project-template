<script setup lang="ts">
import { Button } from '@/components/ui/button'
defineProps<{
  actions: { key: string; label: string; busy?: boolean; disabled?: boolean; secondary?: boolean }[]
}>()
defineEmits<{ action: [key: string] }>()
</script>
<template>
  <div class="row toolbar">
    <slot /><span class="push"></span
    ><Button
      v-for="a in actions"
      :key="a.key"
      :disabled="a.disabled"
      :aria-busy="a.busy || undefined"
      :variant="a.secondary ? 'outline' : 'default'"
      @click="$emit('action', a.key)"
      >{{ a.label }}</Button
    >
  </div>
</template>
