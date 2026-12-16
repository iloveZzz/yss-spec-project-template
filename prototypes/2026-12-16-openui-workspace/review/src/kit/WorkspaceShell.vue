<script setup lang="ts">
import { computed, type Component } from 'vue'
import { Button } from '@/components/ui/button'
import { PanelLeftClose, PanelLeftOpen } from '@lucide/vue'
type Destination = { key: string; label: string; icon: Component; count?: number }
const props = defineProps<{
  title: string
  items: Destination[]
  mode: 'desktop' | 'mobile'
  page: string
}>()
const compact = defineModel<boolean>('compact', { default: false })
const emit = defineEmits<{ navigate: [page: string] }>()
const mobile = computed(() => props.mode === 'mobile')
</script>
<template>
  <div class="studio" :class="{ compact: compact && !mobile, mobile }">
    <aside class="rail">
      <div v-if="!mobile" class="brand">
        <slot name="logo" /><strong v-if="!compact">{{ title }}</strong>
      </div>
      <nav aria-label="工作区导航">
        <Button
          v-for="item in items"
          :key="item.key"
          variant="ghost"
          :title="item.label"
          :aria-label="item.label"
          :aria-current="page === item.key ? 'page' : undefined"
          @click="emit('navigate', item.key)"
        >
          <component :is="item.icon" :size="18" />
          <template v-if="mobile || !compact"
            >{{ item.label
            }}<small v-if="!mobile && item.count !== undefined">{{ item.count }}</small></template
          >
        </Button>
      </nav>
      <div v-if="!mobile" class="rail-foot">
        <slot v-if="!compact" name="aside" />
        <Button
          variant="ghost"
          :aria-label="compact ? '展开导航' : '收起导航'"
          @click="compact = !compact"
        >
          <PanelLeftOpen v-if="compact" /><PanelLeftClose v-else /><span v-if="!compact"
            >收起导航</span
          >
        </Button>
      </div>
    </aside>
    <main class="area">
      <header class="top"><slot name="top" /></header>
      <div class="stage"><slot /></div>
    </main>
  </div>
</template>
<style scoped>
.studio {
  --rail: 208px;
  min-height: 100dvh;
  background: #f5f7fa;
  display: grid;
  grid-template-columns: var(--rail) minmax(0, 1fr);
  color: #1d2638;
}
.compact {
  --rail: 68px;
}
.rail {
  position: sticky;
  top: 0;
  height: 100dvh;
  background: white;
  border-right: 1px solid #e4e9f1;
  display: flex;
  flex-direction: column;
  padding: 0 12px 16px;
}
.brand,
.top {
  height: 62px;
  display: flex;
  align-items: center;
  gap: 10px;
}
.brand {
  font-size: 17px;
  padding: 0 8px;
  white-space: nowrap;
}
.top {
  background: white;
  border-bottom: 1px solid #e4e9f1;
  padding-inline: 26px;
  position: sticky;
  top: 0;
  z-index: 5;
}
nav {
  display: grid;
  gap: 5px;
  margin-top: 20px;
}
.rail button {
  display: flex;
  justify-content: flex-start;
  gap: 12px;
  width: 100%;
  height: 40px;
  padding: 0 13px;
  color: #465268;
  border-radius: 7px;
}
.compact .rail button {
  justify-content: center;
}
.rail button:hover {
  background: #f4f6fa;
}
.rail button[aria-current] {
  background: #eaf1ff;
  color: #2355c8;
  font-weight: 600;
}
.rail small {
  margin-left: auto;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}
.rail-foot {
  margin-top: auto;
  display: grid;
  gap: 18px;
}
.area {
  margin: 0;
  padding: 0;
  max-width: none;
  min-width: 0;
}
.stage {
  padding: 22px 26px;
  max-width: 1560px;
  margin: auto;
}
.mobile {
  display: block;
  padding-bottom: calc(72px + env(safe-area-inset-bottom));
}
.mobile .rail {
  position: fixed;
  inset: auto 0 0;
  z-index: 10;
  height: auto;
  border-top: 1px solid #e1e6ed;
  padding: 4px 4px calc(4px + env(safe-area-inset-bottom));
}
.mobile nav {
  display: flex;
  margin: 0;
  gap: 0;
}
.mobile nav button {
  flex: 1;
  flex-direction: column;
  justify-content: center;
  height: 52px;
  gap: 3px;
  font-size: 12px;
  background: none;
  padding: 0;
}
.mobile .stage {
  padding: 14px 12px;
}
.mobile .top {
  height: 56px;
  padding: 0 14px;
}
</style>
