<script setup lang="ts">
import { h, ref } from 'vue'
import { block, createScene } from './kit/scene'
import Surface from './kit/Surface.vue'
import { Button } from '@/components/ui/button'
import ActionBar from './kit/ActionBar.vue'
import BusinessList from './kit/BusinessList.vue'
import page from './page.oui?raw'
const rows = ref([{ id: '1', name: '示例任务 1' }])
const scene = createScene(page, {
  Actions: block(
    (args) =>
      h(ActionBar, {
        actions: args.map((key) => ({ key, label: '新增任务' })),
        onAction: () => {
          const id = String(rows.value.length + 1)
          rows.value.push({ id, name: '示例任务 ' + id })
        },
      }),
    ['add'],
  ),
  Records: block(() => h(BusinessList, { rows: rows.value, columns: { name: '任务名称' } }), ['name']),
})
</script>
<template>
  <main>
    <section class="surface">
      <div class="heading">
        <h1>任务列表</h1>
        <Button variant="outline" @click="scene.edit">修改组合</Button>
      </div>
      <Surface :scene="scene" />
    </section>
  </main>
</template>
