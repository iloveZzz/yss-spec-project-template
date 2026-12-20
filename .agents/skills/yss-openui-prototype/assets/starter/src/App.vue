<script setup lang="ts">
import ThemePicker from '@/appearance/ThemePicker.vue'
import { h, ref } from 'vue'
import { block } from './kit/scene'
import { createRevision } from './kit/revision'
import { move } from './kit/document'
import Surface from './kit/RevisionSurface.vue'
import { Button } from '@/components/ui/button'
import ActionBar from './kit/ActionBar.vue'
import BusinessList from './kit/BusinessList.vue'
import page from './page.oui?raw'
const rows = ref([{ id: '1', name: '示例任务 1' }])
const scene = createRevision(
  page,
  {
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
  },
  {
    name: '任务列表',
    version: '1',
    changes: {
      列表前移: ({ order }) => move(order, 'Records'),
      操作栏前移: ({ order }) => move(order, 'Actions'),
    },
  },
)
const showAppearance = import.meta.env.VITE_YSS_APPEARANCE === 'true'
</script>
<template>
  <main>
    <section class="surface">
      <div class="heading">
        <h1>任务列表</h1>
        <ThemePicker v-if="showAppearance" compact />
        <Button variant="outline" @click="scene.edit">修改组合</Button>
      </div>
      <Surface :scene="scene" />
    </section>
  </main>
</template>
