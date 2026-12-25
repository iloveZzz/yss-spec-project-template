<script setup lang="ts">
import RecoveryNotice from './kit/RecoveryNotice.vue'
import { useRecovery, records } from './kit/recovery'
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
          actions: args.map((key) => ({
            key,
            label: key === 'add' ? '新增任务' : '复制末项',
            secondary: key !== 'add',
          })),
          onAction: (action: string) => {
            const id = String(rows.value.length + 1)
            rows.value.push({
              id,
              name: action === 'copy' ? rows.value.at(-1)?.name + ' 副本' : '示例任务 ' + id,
            })
          },
        }),
      ['add'],
      ['copy'],
    ),
    Records: block(
      () => h(BusinessList, { rows: rows.value, columns: { name: '任务名称' } }),
      ['name'],
    ),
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
const recovery = useRecovery(
  scene,
  () => 'local',
  () => ({ rows: rows.value }),
  (raw) => {
    rows.value = records.parse((raw as { rows: unknown }).rows)
  },
)
const showAppearance = import.meta.env.VITE_YSS_APPEARANCE === 'true'
</script>
<template>
  <template v-if="recovery.ready.value">
    <RecoveryNotice
      v-if="!scene.editing.value && (recovery.issue.value || recovery.conflict.value)"
      :state="recovery"
    />
    <main>
      <section class="surface">
        <div class="heading">
          <h1>{{ scene.live.value?.title || '任务列表' }}</h1>
          <ThemePicker v-if="showAppearance" compact />
          <Button variant="outline" @click="scene.edit">修改组合</Button>
        </div>
        <Surface :scene="scene"
          ><template #storage><RecoveryNotice :state="recovery" /></template
        ></Surface>
      </section>
    </main>
  </template>
  <p v-else-if="recovery.revoked.value" role="alert">当前身份或权限已变化，请重新打开。</p>
  <p v-else role="status">正在核对本机记录与访问权限…</p>
</template>
