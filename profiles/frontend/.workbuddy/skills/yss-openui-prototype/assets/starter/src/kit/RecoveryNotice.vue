<script setup lang="ts">
import type { useRecovery } from './recovery'
import { Button } from '@/components/ui/button'
const { state } = defineProps<{ state: ReturnType<typeof useRecovery> }>()
const { issue, conflict, saving } = state
function reset() {
  if (confirm('清除本身份在当前工程版本中的设计、记录和草稿，并重置样例？')) void state.reset()
}
</script>
<template>
  <div v-if="conflict || issue" class="alert row" role="alert">
    {{ issue || '其他标签页已改变本机版本。请选择要保留的版本。' }}
    <Button v-if="conflict" variant="outline" @click="state.reload">读取本机版本</Button>
    <Button v-if="conflict" :disabled="saving" @click="state.keepLocal">保留本页并覆盖</Button>
  </div>
  <Button v-if="!conflict" size="sm" variant="ghost" :disabled="saving" @click="reset">{{
    saving ? '保存中…' : '清除本机记录并重置'
  }}</Button>
</template>
