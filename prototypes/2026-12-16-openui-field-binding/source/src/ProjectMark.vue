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
const tones = [
  '#3867D3',
  '#C4682D',
  '#0B877B',
  '#8B55C7',
  '#B04E70',
  '#327DAB',
  '#526BA6',
  '#987332',
  '#447B52',
]
const i = computed(() => Math.abs((parseInt(props.id.slice(1)) || 101) - 101) % icons.length)
</script>
<template>
  <span class="mark" :style="{ '--tone': tones[i] }"
    ><component :is="icons[i]" :size="21" aria-hidden="true"
  /></span>
</template>
<style scoped>
.mark {
  display: inline-grid;
  place-items: center;
  flex: none;
  width: 40px;
  height: 40px;
  border-radius: 11px;
  background: color-mix(in srgb, var(--tone) 11%, white);
  color: var(--tone);
}
</style>
