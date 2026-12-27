<script setup lang="ts">
import { onMounted, nextTick, ref, watch } from 'vue'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
const props = defineProps<{ labels: string[] }>()
const current = defineModel<string>({ required: true })
const wrap = ref<HTMLElement>()
function reveal() {
  nextTick(() =>
    wrap.value
      ?.querySelector('[role=tab][aria-selected=true]')
      ?.scrollIntoView({ inline: 'nearest', block: 'nearest' }),
  )
}
onMounted(reveal)
watch(() => [props.labels, current.value], reveal)
</script>
<template>
  <div ref="wrap" class="ordered-tabs">
    <Tabs v-model="current">
      <TabsList @focusin="reveal"
        ><TabsTrigger v-for="t in labels" :key="t" :value="t">{{ t }}</TabsTrigger></TabsList
      >
      <slot />
    </Tabs>
  </div>
</template>
<style scoped>
.ordered-tabs {
  min-width: 0;
  max-width: 100%;
}
.ordered-tabs :deep([role='tablist']) {
  overflow-x: auto;
  max-width: 100%;
  justify-content: flex-start;
  scroll-padding-inline: 5px;
  flex: none;
}
.ordered-tabs :deep([role='tab']) {
  flex: none;
  scroll-margin-inline: 3px;
}
.ordered-tabs :deep([role='tab']:focus-visible) {
  outline: 2px solid var(--yss-color-primary-control);
  outline-offset: -2px;
}
</style>
