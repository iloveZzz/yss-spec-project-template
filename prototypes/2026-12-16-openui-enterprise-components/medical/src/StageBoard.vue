<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { type Visit } from './records'
import StageBoardShell from './kit/StageBoardShell.vue'
defineProps<{ steps: string[]; rows: Visit[]; loading: boolean }>()
defineEmits<{ open: [record: Visit] }>()
</script>
<template>
  <StageBoardShell
    title="就诊记录"
    :loading="loading"
    :groups="steps.map((name) => ({ id: name, name, rows: rows.filter((v) => v.stage === name) }))"
  >
    <template #card="{ row: v }">
      <div class="stage-record">
        <Button variant="link" @click="$emit('open', v)">{{ v.name }}</Button>
        <p>{{ v.patient }} · {{ v.id }}</p>
        <Button variant="link" @click="$emit('open', v)">{{ v.title }}</Button>
        <div class="row">
          <small>{{ v.area }}</small
          ><span class="push" />员工甲
        </div>
        <div class="row">
          <span class="tag" :class="{ green: v.status === '已出院' }">{{ v.status }}</span
          ><span class="push" />{{ v.date }}
        </div>
      </div>
    </template>
  </StageBoardShell>
</template>
