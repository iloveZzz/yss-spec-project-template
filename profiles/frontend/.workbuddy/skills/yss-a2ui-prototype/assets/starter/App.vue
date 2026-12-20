<script setup lang="ts">
import ThemePicker from '@/appearance/ThemePicker.vue'
import { nextTick, ref } from 'vue'
import { Button } from '@/components/ui/button'
import SurfaceNode from './SurfaceNode.vue'
import { usePrototypeSurface } from './surface'
import { entry, invalidComponent, registrationId, summary, surfaceId } from './scenes'

const page = ref<'summary' | 'entry'>('summary')
const heading = ref<HTMLElement | null>(null)
const { root, error, show } = usePrototypeSurface(surfaceId, action => {
  if (action.surfaceId !== surfaceId || action.sourceComponentId !== 'navigation' ||
      action.context.registrationId !== registrationId) {
    error.value = '动作与当前报名记录不匹配'
    return
  }
  if (page.value === 'summary' && action.name === 'showEntry') {
    if (show(entry)) {
      page.value = 'entry'
      void nextTick(() => heading.value?.focus())
    }
  } else if (page.value === 'entry' && action.name === 'showSummary') {
    if (show(summary)) {
      page.value = 'summary'
      void nextTick(() => heading.value?.focus())
    }
  } else {
    error.value = '当前页面不支持此操作'
  }
})

function testInvalidRecovery() {
  show(invalidComponent)
}

show(summary)
const showAppearance = import.meta.env.VITE_YSS_APPEARANCE === 'true'
</script>

<template>
  <main class="text-foreground">
    <div class="mx-auto grid w-full max-w-xl gap-6 py-8">
      <header class="grid gap-2">
        <ThemePicker v-if="showAppearance" />
        <p class="text-sm text-muted-foreground">我的活动 / 产品设计分享会</p>
        <h1 ref="heading" tabindex="-1" class="text-3xl font-semibold tracking-tight">
          {{ page === 'summary' ? '报名摘要' : '入场指引' }}
        </h1>
      </header>
      <SurfaceNode v-if="root" :node="root" />
      <p
        v-if="error"
        role="alert"
        class="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
      >
        {{ error }}
      </p>
      <footer class="flex flex-wrap items-center justify-between gap-2 border-t pt-4 text-xs text-muted-foreground">
        <span>异常恢复演练：注入未映射组件后，原画面仍可继续操作。</span>
        <Button type="button" size="sm" variant="outline" @click="testInvalidRecovery">测试未映射组件</Button>
      </footer>
    </div>
  </main>
</template>
