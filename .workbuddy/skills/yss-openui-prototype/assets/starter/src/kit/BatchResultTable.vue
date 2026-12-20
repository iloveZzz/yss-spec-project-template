<script setup lang="ts">
import { computed, useId } from 'vue'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import BusinessList from './BusinessList.vue'
import type { Result } from './batch'
const props = defineProps<{ subject: string; unit: string; details: Result[] }>()
const uid = useId()
const onlyIssues = defineModel<boolean>('onlyIssues', { required: true })
const issues = computed(() => props.details.filter((item) => item.status !== '成功'))
const visibleRows = computed(() => (onlyIssues.value ? issues.value : props.details))
</script>
<template>
  <section aria-label="批量处理结果明细">
    <div class="row">
      <h2>处理结果</h2>
      <span class="count"
        >共 {{ details.length }} {{ unit }} · 成功 {{ details.length - issues.length }} {{ unit }} · 问题
        {{ issues.length }} {{ unit }}</span
      >
      <span class="push" />
      <span class="issue-toggle"
        ><Checkbox :id="uid" v-model="onlyIssues" /><Label :for="uid">只看问题项</Label></span
      >
    </div>
    <BusinessList
      v-if="visibleRows.length"
      :rows="visibleRows"
      :columns="{
        batch: '批次',
        id: '编号',
        title: subject,
        status: '最新状态',
        message: '说明',
        next: '可执行动作',
      }"
    >
      <template #status="{ row }"
        ><span class="tag" :class="row.status === '成功' ? 'green' : 'amber'">{{
          row.status
        }}</span></template
      >
      <template #next="{ row }"><slot name="action" :row="row">—</slot></template>
    </BusinessList>
    <p v-else class="count">{{ onlyIssues ? '暂无问题项' : '暂无处理结果' }}</p>
  </section>
</template>
<style scoped>
section {
  border-top: 1px solid var(--yss-colors-border);
  padding-top: 16px;
}
.row {
  margin-bottom: 10px;
}
.issue-toggle {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 32px;
}
label {
  display: inline-flex;
  align-items: center;
  margin: 0;
  cursor: pointer;
}
</style>
