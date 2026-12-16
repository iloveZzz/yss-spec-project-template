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
const props = defineProps<{ label: string; options: readonly SingleSelectOption[]; placeholder?: string }>()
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
  <ClearField v-model="value" :label="label">
    <Popover v-model:open="open" @update:open="searchQuery = ''">
      <PopoverTrigger as-child
        ><Button type="button" variant="outline" :aria-label="label" class="w-full justify-between"
          >{{ selectedOption?.label || placeholder || '全部' }}<ChevronDown /></Button
      ></PopoverTrigger>
      <PopoverContent align="start" class="grid gap-2">
        <ClearField v-model="searchQuery" :label="'搜索' + label"
          ><Input v-model="searchQuery" :placeholder="'搜索' + label"
        /></ClearField>
        <Button
          v-for="option in filteredOptions"
          :key="option.value"
          type="button"
          variant="ghost"
          class="justify-start"
          :aria-pressed="value === option.value"
          :disabled="option.disabled"
          @click="choose(option)"
          >{{ option.label }} <Check v-if="value === option.value"
        /></Button>
        <p v-if="!filteredOptions.length">无匹配选项</p>
      </PopoverContent>
    </Popover>
  </ClearField>
</template>
