<script setup lang="ts">
import { computed, shallowRef, ref } from 'vue'
import { Check, ChevronDown } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover'
import ClearField from './ClearField.vue'
interface SingleSelectOption {
  value: string
  label: string
  description?: string
  group?: string
  disabled?: boolean
}
const props = defineProps<{
  label: string
  options: readonly SingleSelectOption[]
  placeholder?: string
  id?: string
}>()
const value = defineModel<string>({ required: true })
const selectedOption = computed(() => props.options.find((option) => option.value === value.value))
const searchQuery = shallowRef('')
const open = ref(false)
const filteredOptions = computed(() => {
  const needle = searchQuery.value.trim().toLocaleLowerCase()
  if (!needle) return props.options
  return props.options.filter((option) =>
    `${option.label} ${option.description ?? ''} ${option.group ?? ''}`
      .toLocaleLowerCase()
      .includes(needle),
  )
})
function choose(option: SingleSelectOption) {
  if (option.disabled) return
  value.value = option.value
  open.value = false
}
</script>
<template>
  <ClearField class="single-select" v-model="value" :label="label">
    <Popover v-model:open="open" @update:open="searchQuery = ''">
      <PopoverTrigger as-child
        ><Button
          :id="id"
          type="button"
          variant="outline"
          :aria-label="label"
          class="single-trigger w-full justify-between"
        >
          <span class="truncate" :class="{ hint: !value && !selectedOption }">{{
            selectedOption?.label || placeholder || '全部'
          }}</span>
          <ChevronDown aria-hidden="true" /> </Button
      ></PopoverTrigger>
      <PopoverContent
        align="start"
        class="grid w-(--reka-popover-trigger-width) max-h-(--reka-popover-content-available-height) gap-2 overflow-y-auto"
      >
        <ClearField v-model="searchQuery" :label="'搜索' + label"
          ><Input v-model="searchQuery" :placeholder="'搜索' + label"
        /></ClearField>
        <Button
          v-for="option in filteredOptions"
          :key="option.value"
          type="button"
          variant="ghost"
          class="min-w-0 justify-start"
          :aria-pressed="value === option.value"
          :disabled="option.disabled"
          @click="choose(option)"
          ><span class="truncate">{{ option.label }}</span> <Check v-if="value === option.value"
        /></Button>
        <p v-if="!filteredOptions.length">无匹配选项</p>
      </PopoverContent>
    </Popover>
  </ClearField>
</template>

<style scoped>
.single-select > button.single-trigger {
  padding: var(--yss-components-input-default-padding);
}
.single-trigger .hint,
.single-trigger > svg {
  color: var(--brand-color-text-secondary);
}
.single-trigger > svg {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}
.single-select:has([data-slot='field-clear']) .truncate {
  margin-right: 28px;
}
.single-select :deep([data-slot='field-clear']) {
  right: 30px;
}
@media (pointer: coarse), (width < 720px) {
  .single-select:has([data-slot='field-clear']) .truncate {
    margin-right: 44px;
  }
}
</style>
