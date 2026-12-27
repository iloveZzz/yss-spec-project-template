<script setup lang="ts">
import { computed, provide, type Component } from 'vue'
import { handheldKey } from './interaction'
import { Button } from '@/components/ui/button'
import { PanelLeftClose, PanelLeftOpen } from '@lucide/vue'
type Destination = { key: string; label: string; icon: Component; count?: number }
const props = defineProps<{
  title: string
  items: Destination[]
  mode: 'desktop' | 'mobile'
  page: string
}>()
const compact = defineModel<boolean>('compact', { default: true })
const emit = defineEmits<{ navigate: [page: string] }>()
const mobile = computed(() => props.mode === 'mobile')
provide(handheldKey, mobile)
</script>
<template>
  <div class="studio" :class="{ compact: compact && !mobile, mobile }">
    <aside class="rail">
      <nav
        aria-label="工作区导航"
        :style="{
          '--at': Math.max(
            0,
            items.findIndex((i) => i.key === page),
          ),
          '--n': items.length,
        }"
      >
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
      <header class="top">
        <template v-if="!mobile">
          <Button
            variant="ghost"
            class="rail-toggle"
            :aria-expanded="!compact"
            aria-label="切换侧栏"
            @click="compact = !compact"
            ><PanelLeftOpen v-if="compact" /><PanelLeftClose v-else
          /></Button>
          <slot name="logo" /><strong>{{ title }}</strong>
        </template>
        <slot name="top" />
      </header>
      <div class="stage"><slot /></div>
    </main>
  </div>
</template>
<style scoped>
.studio {
  --rail: 168px;
  --bar: max(40px, var(--prototype-control-height));
  min-height: 100dvh;
  display: grid;
  grid-template-columns: var(--rail) minmax(0, 1fr);
  color: var(--brand-color-text);
}
.compact {
  --rail: 62px;
}
.rail {
  position: sticky;
  top: var(--bar);
  height: calc(100dvh - var(--bar));
  overflow-y: auto;
  overflow-x: clip;
  min-width: 0;
  background: var(--oui-sidebar);
  border-right: 1px solid var(--yss-colors-border);
  display: flex;
  flex-direction: column;
  padding: 10px 7px;
  gap: 20px;
  backdrop-filter: var(--oui-blur);
}
.top {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 5;
  display: flex;
  align-items: center;
  gap: 10px;
  height: var(--bar);
  background: var(--oui-top);
  border-bottom: 1px solid var(--yss-colors-border);
  padding-inline: 14px;
  backdrop-filter: var(--oui-blur);
  font-size: 12px;
}
.top .rail-toggle {
  padding: 0;
  width: 28px;
}
.rail-toggle :deep(svg) {
  width: 17px;
  height: 17px;
}
nav {
  display: grid;
  gap: 4px;
}
.rail button {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 10px;
  width: 100%;
  height: 48px;
  padding: 0 12px;
  color: var(--brand-color-text-secondary);
  font-size: 12px;
  white-space: nowrap;
}
.rail button :deep(svg) {
  width: 22px;
  height: 22px;
  stroke-width: 1.7;
}
.compact .rail button {
  justify-content: center;
  padding: 0;
}
.compact nav button :deep(svg) {
  width: 24px;
  height: 24px;
}
.rail button:hover {
  background: var(--yss-colors-surface-hover);
}
.rail button[aria-current] {
  background: var(--yss-colors-nav-selected, var(--yss-colors-surface-hover));
  color: var(--yss-colors-text-title);
  font-weight: 600;
}
.rail button[aria-current] :deep(svg) {
  stroke-width: 2.1;
}
.rail button:focus-visible {
  outline-color: var(--oui-nav-focus);
  outline-offset: -2px;
}
.rail small {
  margin-left: auto;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}
.rail-foot {
  margin-top: auto;
  display: grid;
  gap: 12px;
}
.area {
  margin: 0;
  padding: var(--bar) 0 0;
  max-width: none;
  min-width: 0;
}
.stage {
  padding: 18px 22px;
  max-width: 1280px;
  margin: auto;
}
.mobile {
  display: block;
  position: relative;
  --bottom: max(10px, calc(env(safe-area-inset-bottom, 0px) - 18px));
  --dock: calc(66px + var(--bottom) + 8px);
  padding-bottom: var(--dock);
  font-size: 15px;
}
.mobile .area {
  padding: 0;
}
.mobile .stage {
  padding: 9px 17px 18px;
}
.mobile .top {
  position: sticky;
  top: 0;
  background: none;
  border: 0;
  backdrop-filter: none;
  height: calc(64px + env(safe-area-inset-top));
  padding: calc(10px + env(safe-area-inset-top)) 17px 10px;
}
.mobile .top::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background: var(--oui-chrome);
  backdrop-filter: var(--oui-blur);
  mask-image: var(--oui-chrome-mask, linear-gradient(black 70%, transparent));
}
.mobile .rail {
  position: fixed;
  inset: auto 14px var(--bottom);
  z-index: 10;
  height: auto;
  overflow: visible;
  padding: 0;
  background: none;
  border: 0;
  backdrop-filter: none;
}
/* Keep the rounded tab bar's transparent edges from activating rows underneath. */
.mobile .rail::before {
  content: '';
  position: absolute;
  inset: 0 -14px calc(-1 * var(--bottom));
  touch-action: pan-y pinch-zoom;
}
.mobile nav {
  position: relative;
  display: grid;
  grid-template-columns: repeat(var(--n), minmax(0, 1fr));
  gap: 0;
  min-height: 66px;
  padding: 5px;
  border-radius: var(--yss-rounded-pill);
  background: var(--oui-mist);
  backdrop-filter: var(--oui-nav-blur);
  box-shadow: var(--oui-dock-shadow, var(--oui-glass-shadow), 0 9px 24px -8px #25365724);
}
.mobile nav::before {
  content: '';
  position: absolute;
  inset: 5px auto 5px 5px;
  width: calc((100% - 10px) / var(--n));
  border-radius: inherit;
  background: var(--oui-selected);
  box-shadow: var(--oui-thumb-shadow);
  transform: translateX(calc(var(--at) * 100%));
  transition: transform 255ms var(--oui-settle);
}
.mobile nav button {
  position: relative;
  flex-direction: column;
  justify-content: center;
  color: var(--brand-color-text);
  padding: 4px 0;
  min-width: 0;
  height: 56px;
  font-weight: 540;
  gap: 3px;
  font-size: 11.5px;
  line-height: 1.25;
  border-radius: inherit;
  background: transparent;
}
.mobile nav button[aria-current] {
  background: transparent;
  color: var(--oui-nav-current, var(--yss-color-primary-control));
  font-weight: 650;
}
.mobile nav button :deep(svg) {
  width: 26px;
  height: 26px;
}
/* Don't reflow every card at every intermediate rail width. */
.studio:not(.mobile) nav,
.rail-foot {
  min-width: 0;
}
.studio:not(.mobile) nav {
  grid-template-columns: minmax(0, 1fr);
}
.studio:not(.mobile) .rail button {
  min-width: 0;
  overflow: hidden;
  border-radius: var(--yss-rounded-lg);
}
.studio:not(.mobile) .rail button :deep(svg) {
  flex: none;
}
</style>
