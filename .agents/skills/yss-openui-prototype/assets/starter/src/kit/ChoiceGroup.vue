<script setup lang="ts">
import { computed } from 'vue'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { type Option, pack, unpack } from './fieldValues'
const props = defineProps<{
  id: string
  label: string
  options: Option[]
  modelValue: string
  display?: (value: string) => string
}>()
const emit = defineEmits<{ change: [value: string] }>()
const selected = computed(() => unpack(props.modelValue))
const retired = computed(() =>
  selected.value.filter((k) => !props.options.some((o) => o.const === k)),
)
function toggle(id: string, checked: boolean) {
  const keep = new Set(selected.value)
  if (checked) keep.add(id)
  else keep.delete(id)
  emit(
    'change',
    pack([...props.options.map((o) => o.const), ...retired.value].filter((k) => keep.has(k))),
  )
}
</script>
<template>
  <div class="choices" role="group" :aria-label="label" :id="id" tabindex="-1">
    <Label v-for="option in options" :key="option.const">
      <Checkbox
        :aria-label="option.title"
        :model-value="selected.includes(option.const)"
        @update:model-value="(v) => toggle(option.const, v === true)"
      />{{ option.title }}
    </Label>
    <Label v-for="k in retired" :key="k" class="retired">
      <Checkbox :model-value="true" @update:model-value="(v) => toggle(k, v === true)" />{{
        display?.(pack([k])) ?? k
      }}
    </Label>
  </div>
</template>
<style scoped>
.choices {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 18px;
}
.choices label {
  display: flex;
  gap: 8px;
  align-items: center;
  min-height: 32px;
  margin: 0;
  cursor: pointer;
  overflow-wrap: anywhere;
}
.choices .retired {
  color: var(--yss-colors-warning-text);
}
@media (pointer: coarse), (width < 720px) {
  .choices label {
    min-height: 44px;
  }
}
</style>
