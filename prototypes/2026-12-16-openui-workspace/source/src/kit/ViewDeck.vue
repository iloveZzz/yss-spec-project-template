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
  background: #e9edf4;
  border-radius: 7px;
  padding: 3px;
  margin-left: auto;
}
.switch button {
  height: 27px;
  min-height: 27px;
  padding: 0 9px;
  color: #68778e;
}
.switch button[aria-pressed='true'] {
  background: white;
  color: #244ea7;
  box-shadow: 0 1px 3px #2037601a;
}
.tiles {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(284px, 100%), 1fr));
  gap: 16px;
}
.phone-list {
  display: grid;
  gap: 12px;
  grid-template-columns: minmax(0, 1fr);
}
footer {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-top: 14px;
  flex-wrap: wrap;
}
</style>
