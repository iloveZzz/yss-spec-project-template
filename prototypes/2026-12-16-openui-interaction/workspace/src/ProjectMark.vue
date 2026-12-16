<script setup lang="ts">
import {
  BookOpen,
  MapPin,
  PanelsTopLeft,
  MessageCircle,
  Signpost,
  ChartColumn,
  Library,
  Compass,
  Smartphone,
} from '@lucide/vue'
import { computed } from 'vue'
const props = defineProps<{ id: string }>()
const icons = [
  BookOpen,
  MapPin,
  PanelsTopLeft,
  MessageCircle,
  Signpost,
  ChartColumn,
  Library,
  Compass,
  Smartphone,
]
const i = computed(() => Math.abs((parseInt(props.id.slice(1)) || 101) - 101) % icons.length)
</script>
<template>
  <span class="mark"><component :is="icons[i]" :size="21" aria-hidden="true" /></span>
</template>
<style scoped>
.mark {
  display: inline-grid;
  place-items: center;
  flex: none;
  width: 40px;
  height: 40px;
  border-radius: 11px;
  background: var(--yss-colors-primary-bg);
  color: var(--yss-color-primary-control);
}
</style>
