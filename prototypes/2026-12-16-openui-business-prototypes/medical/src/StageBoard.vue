<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { type Visit } from './records'
defineProps<{ steps: string[]; rows: Visit[] }>()
defineEmits<{ open: [record: Visit] }>()
</script>
<template>
  <div class="stages" role="region" aria-label="诊疗阶段看板" tabindex="0">
    <section v-for="s in steps" :key="s">
      <h3>{{ s }} {{ rows.filter((v) => v.stage === s).length }}</h3>
      <div v-for="v in rows.filter((v) => v.stage === s)" :key="v.id" class="stage-record">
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
      <p class="empty">{{ rows.some((v) => v.stage === s) ? '－ 到底了 －' : '此阶段暂无就诊记录' }}</p>
    </section>
  </div>
</template>
