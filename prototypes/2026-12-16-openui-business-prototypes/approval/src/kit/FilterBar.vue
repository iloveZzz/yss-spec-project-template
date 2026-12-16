<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useId } from 'vue'
import { Search } from '@lucide/vue'
const id = useId()
const value = defineModel<string>({ required: true })
defineProps<{ label: string; placeholder?: string }>()
const emit = defineEmits<{ search: []; reset: [] }>()
function reset() {
  value.value = ''
  emit('reset')
}
</script>
<template>
  <form class="filters row" @submit.prevent="$emit('search')">
    <Label :for="id">{{ label }}</Label>
    <Input :id="id" v-model="value" :placeholder="placeholder" type="search" /><slot />
    <Button type="submit"><Search />搜索</Button
    ><Button
      type="button"
      variant="outline"
      @click="reset"
      >重置</Button
    >
  </form>
</template>
