<script setup lang="ts">
import { Button } from '@/components/ui/button'
defineProps<{ size: number; pages: number }>()
const page = defineModel<number>({ required: true })
</script>
<template>
  <nav aria-label="分页" class="row end">
    <span class="count" role="status">每页 {{ size }} 条　{{ page }} / {{ pages }} 页</span>
    <Button variant="outline" :disabled="page <= 1" @click="page--">上一页</Button>
    <Button variant="outline" :disabled="page >= pages" @click="page++">下一页</Button>
  </nav>
</template>
