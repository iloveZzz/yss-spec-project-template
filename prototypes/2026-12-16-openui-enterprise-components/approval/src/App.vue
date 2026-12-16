<script setup lang="ts">
import { computed, ref } from 'vue'
import { Files, RotateCcw, SlidersHorizontal } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useBatch } from './kit/batch'
import { Checkbox } from '@/components/ui/checkbox'
import Surface from './kit/Surface.vue'
import { createScene } from './kit/scene'
import page from './page.oui?raw'

document.title = '资料审批 · 资料中心'
const seed = [
  { id: 'M-001', title: '季度经营分析资料', owner: '张明', complete: true },
  { id: 'M-002', title: '跨部门业务协作与异常处理说明', owner: '李华', complete: false },
  { id: 'M-003', title: '归档清单', owner: '王宁', complete: true },
]
const role = ref('reviewer')
const { blocks, waiting, paused, feedback, pending, finish } = useBatch({
  rows: seed,
  columns: { id: '资料编号', title: '资料名称', owner: '负责人', state: '处理状态' },
  subject: '资料',
  unit: '项',
  action: '批量通过',
  pending: '待通过',
  retry: '重试失败项',
  forbid: () => (role.value === 'reviewer' ? '' : '当前角色无审批权限，仅可查看资料和处理记录。'),
  blocked: (row) => (row.complete ? '' : '缺少关联资料'),
  decide: (row, retry) =>
    row.id === 'M-003' && !retry
      ? { status: '失败', message: '模拟处理超时，请重试', retryable: true }
      : { status: '成功', message: retry ? '重试通过' : '审批通过', retryable: false },
})
const scene = createScene(page, blocks, { waiting: () => waiting.value })
const examples = computed(() => {
  const src = scene.page.value || page
  return {
    结果区前移: src.replace(/Workspace\(\[.*?\]\)/, 'Workspace([results, tools, list, trace])'),
    未知组件: src.replace('Results(', 'Unknown('),
    调整列顺序: src.replace('"id", "title"', '"title", "id"'),
    移除重试绑定: src.replace(', "retry"', ''),
    还原布局: page,
  }
})
function reset() {
  location.reload()
}
</script>
<template>
  <header class="appbar row">
    <span class="logo"><Files :size="19" /></span><strong>资料中心</strong
    ><span class="count">/　资料审批</span><span class="push" />
    <Button variant="outline" @click="scene.edit"><SlidersHorizontal />修改组合</Button
    ><Button variant="ghost" aria-label="重置样例" @click="reset"><RotateCcw /></Button>
  </header>
  <main class="frame">
    <div class="row">
      <h1>资料审批</h1>
      <span class="push" /><Tabs v-model="role"
        ><TabsList aria-label="体验身份"
          ><TabsTrigger value="reviewer">审批人</TabsTrigger
          ><TabsTrigger value="viewer">只读成员</TabsTrigger></TabsList
        ></Tabs
      >
    </div>

    <div class="row sub">
      <span>待处理资料 · {{ pending.length }} 项</span><span class="push" /><label class="row"
        ><Checkbox v-model="paused" :disabled="!!waiting" />暂停模拟返回</label
      >
    </div>
    <p v-if="waiting" class="feedback" role="status">
      {{ waiting }} <Button variant="outline" @click="finish">返回模拟结果</Button>
    </p>
    <p v-else-if="feedback" role="status" :class="feedback.includes('失败') ? 'alert' : 'feedback'">
      {{ feedback }}
    </p>
    <section class="surface">
      <Surface :scene="scene" :examples="examples">
        <template #pending><Button variant="outline" @click="finish">返回模拟结果</Button></template>
        <template #returned
          ><p v-if="feedback" role="status" class="feedback">{{ feedback }}</p></template
        >
      </Surface>
    </section>
  </main>
</template>
<style scoped>
.sub {
  margin: 14px 0;
  color: #526079;
}
label {
  cursor: pointer;
  font-size: 13px;
}
</style>
