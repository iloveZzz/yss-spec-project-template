<script setup lang="ts">
import FieldClearButton from './FieldClearButton.vue'
import { nextTick, ref } from 'vue'
const value = defineModel<string>({ required: true })
defineProps<{ label: string }>()
const root = ref<HTMLElement>()
function clear() {
  value.value = ''
  nextTick(() => root.value?.querySelector<HTMLElement>('input,textarea,button')?.focus())
}
</script>
<template>
  <div ref="root" class="clear-field">
    <slot />
    <FieldClearButton v-if="value" :label="label" @clear="clear" />
  </div>
</template>
<style>
.clear-field {
  position: relative;
  min-width: 0;
}
.clear-field > :is(input, textarea, button:first-child) {
  padding-right: 38px;
  width: 100%;
}
.clear-field [data-slot='field-clear'] {
  position: absolute;
  right: 3px;
  top: 50%;
  transform: translateY(-50%);
}
.filters .clear-field {
  width: min(220px, 100%);
  grid-column: 1/-1;
}
.filters .clear-field input {
  width: 100%;
}
@media (width < 720px) {
  .filters .clear-field {
    width: 100%;
  }
}
</style>
<style scoped>
/* WebKit date controls otherwise add native padding outside the containing form. */
.clear-field :deep(input[type='date']) {
  box-sizing: border-box;
  min-inline-size: 0;
  inline-size: 100%;
  max-inline-size: 100%;
  -webkit-appearance: none;
  appearance: none;
  display: block;
}
.clear-field :deep(input[type='date']::-webkit-date-and-time-value) {
  text-align: start;
  min-height: 1.4em;
}
</style>
