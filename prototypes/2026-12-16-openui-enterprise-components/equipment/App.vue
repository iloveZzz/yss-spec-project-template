<script setup lang="ts">
import { useBatch } from './kit/batch'
import { createScene } from './kit/scene'
import Surface from './kit/Surface.vue'
import page from './page.oui?raw'
document.title = '设备借用'
const { blocks, waiting, feedback } = useBatch({
  rows: ['便携投影仪', '扫描仪', '录音笔', '笔记本电脑'].map((title, i) => ({
    id: 'E-0' + (i + 1),
    title,
  })),
  columns: { title: '设备名称', id: '资产编号', state: '借用状态' },
  subject: '设备',
  unit: '台',
  action: '确认借用',
  pending: '可借用',
  retry: '重试借用',
  forbid: () => '',
  blocked: (r) => (r.id === 'E-02' ? '维修中' : ''),
  decide: (r, retry) =>
    r.id === 'E-03'
      ? { status: '冲突', message: '已借出，不可重试', retryable: false }
      : r.id === 'E-04' && !retry
        ? { status: '失败', message: '临时失败', retryable: true }
        : { status: '成功', message: '借用成功', retryable: false },
})
const scene = createScene(page, blocks, { waiting: () => waiting.value })
</script>
<template>
  <main class="frame">
    <h1>设备借用</h1>
    <p v-if="waiting || feedback" role="status" class="feedback">{{ waiting || feedback }}</p>
    <section class="surface"><Surface :scene="scene" /></section>
  </main>
</template>
