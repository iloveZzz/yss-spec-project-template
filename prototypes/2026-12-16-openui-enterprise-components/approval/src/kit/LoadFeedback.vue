<script setup lang="ts">
import { Button } from '@/components/ui/button'
defineProps<{ loading: boolean; error: boolean; ready: boolean; empty: boolean; title: string }>()
defineEmits<{ retry: []; reset: [] }>()
</script>
<template>
  <p v-if="loading" class="feedback" role="status">{{ ready ? '正在刷新' : '正在读取' }}{{ title }}…</p>
  <p v-else-if="error" role="alert" class="alert">
    {{ ready ? '刷新失败，正在展示上次结果。' : '读取失败。' }}
    <Button variant="link" @click="$emit('retry')">重试</Button>
  </p>
  <p v-if="ready && empty" class="empty">
    当前条件下无记录 <Button variant="link" @click="$emit('reset')">重置查询</Button>
  </p>
</template>
