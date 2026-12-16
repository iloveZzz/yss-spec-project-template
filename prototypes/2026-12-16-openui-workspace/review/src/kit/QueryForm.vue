<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{ submit: [] }>()
const composing = ref(false)

function guardComposition(event: KeyboardEvent) {
  if (event.key === 'Enter' && (composing.value || event.isComposing || event.keyCode === 229)) {
    event.preventDefault()
  }
}

function submit() {
  if (!composing.value) emit('submit')
}
</script>

<template>
  <form
    @submit.prevent="submit"
    @compositionstart="composing = true"
    @compositionend="composing = false"
    @keydown.capture="guardComposition"
  >
    <slot />
  </form>
</template>
