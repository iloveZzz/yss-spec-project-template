<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useId } from 'vue'
import ClearField from './ClearField.vue'
import QueryForm from './QueryForm.vue'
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
  <QueryForm class="filters row" @submit="$emit('search')">
    <Label :for="id">{{ label }}</Label>
    <ClearField v-model="value" :label="label"
      ><Input :id="id" v-model="value" :placeholder="placeholder" /></ClearField
    ><slot /> <Button type="submit"><Search />搜索</Button
    ><Button type="button" variant="outline" @click="reset">重置</Button>
  </QueryForm>
</template>
