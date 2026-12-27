<script setup lang="ts" generic="T extends { id: string }">
import { Button } from '@/components/ui/button'
import { LayoutGrid, List } from '@lucide/vue'
defineProps<{ rows: T[]; mobile: boolean; empty: string }>()
const view = defineModel<'list' | 'cards'>({ required: true })
</script>
<template>
  <section class="deck" :class="{ handheld: mobile }">
    <header>
      <slot name="filters" />
      <div v-if="!mobile" role="group" aria-label="切换视图" class="switch">
        <Button
          variant="ghost"
          aria-label="列表视图"
          :aria-pressed="view === 'list'"
          @click="view = 'list'"
          ><List
        /></Button>
        <Button
          variant="ghost"
          aria-label="卡片视图"
          :aria-pressed="view === 'cards'"
          @click="view = 'cards'"
          ><LayoutGrid
        /></Button>
      </div>
    </header>
    <div v-if="!rows.length" class="empty" role="status">{{ empty }}<slot name="empty" /></div>
    <div v-else-if="mobile" class="phone-list">
      <slot v-for="row in rows" :key="row.id" name="mobile" :row="row" />
    </div>
    <div v-else-if="view === 'cards'" class="tiles">
      <slot v-for="row in rows" :key="row.id" name="card" :row="row" />
    </div>
    <slot v-else name="list" />
    <footer v-if="$slots.footer"><slot name="footer" /></footer>
  </section>
</template>
<style scoped>
.deck {
  min-width: 0;
}
header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}
.switch {
  display: flex;
  gap: 2px;
  background: var(--yss-colors-surface-subtle);
  border-radius: 7px;
  padding: 3px;
  margin-left: auto;
}
.switch button {
  height: var(--prototype-control-height);
  padding: 0 9px;
  color: var(--brand-color-text-secondary);
}
.switch button[aria-pressed='true'] {
  background: var(--yss-colors-surface);
  color: var(--yss-color-primary-control);
  box-shadow: var(--oui-thumb-shadow);
}
.tiles {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(328px, 100%), 1fr));
  gap: 14px;
}
.phone-list {
  display: grid;
  background: var(--yss-colors-surface);
  border-radius: var(--oui-panel-radius);
  box-shadow: var(--oui-shadow);
  grid-template-columns: minmax(0, 1fr);
}
footer {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-top: 14px;
  flex-wrap: wrap;
}

.handheld header {
  margin-bottom: 10px;
  gap: 6px;
}
</style>
