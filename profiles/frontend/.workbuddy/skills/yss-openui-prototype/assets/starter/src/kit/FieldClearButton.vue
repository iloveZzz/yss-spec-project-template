<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { X } from '@lucide/vue'

defineProps<{ label?: string }>()
const emit = defineEmits<{ clear: [] }>()
</script>

<template>
  <Button
    variant="ghost"
    type="button"
    data-slot="field-clear"
    :aria-label="label ? `清空${label}` : '清空此字段'"
    :title="label ? `清空${label}` : '清空此字段'"
    @pointerdown.stop
    @mousedown.prevent
    @click.stop="emit('clear')"
  >
    <span aria-hidden="true"><X /></span>
  </Button>
</template>

<style scoped>
button[data-slot='field-clear'] {
  display: inline-grid;
  flex: none;
  place-items: center;
  inline-size: 24px;
  block-size: 24px;
  min-block-size: 0;
  min-inline-size: 0;
  padding: 0;
  border: 0;
  border-radius: var(--yss-rounded-sm);
  background: transparent;
  color: var(--yss-colors-text-tertiary);
  cursor: pointer;
}

button[data-slot='field-clear']:disabled {
  display: none;
}

button[data-slot='field-clear']:is(:hover, :active) {
  color: var(--yss-colors-text);
}

button[data-slot='field-clear']:focus-visible {
  outline: 2px solid var(--yss-colors-primary-control);
  outline-offset: -2px;
}

span {
  display: grid;
  place-items: center;
  inline-size: 14px;
  block-size: 14px;
  border-radius: 50%;
  background: currentColor;
}

span > svg {
  inline-size: 10px;
  block-size: 10px;
  color: var(--yss-colors-surface-elevated);
  stroke-width: 2.5;
}

@media (pointer: coarse), (width < 720px) {
  button[data-slot='field-clear'] {
    inline-size: 44px;
    block-size: 44px;
  }
}

@media (forced-colors: active) {
  span {
    forced-color-adjust: none;
    background: ButtonText;
  }

  span > svg {
    color: ButtonFace;
  }

  button[data-slot='field-clear']:focus-visible {
    outline-color: Highlight;
  }
}
</style>
