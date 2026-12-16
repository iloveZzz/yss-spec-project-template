<script setup lang="ts">
import type { Item } from './files'
import { FileText } from '@lucide/vue'
defineProps<{ file: Item }>()
// Each thumbnail selects its own artwork from the supplied reference at native aspect ratio.
function position(index: number) {
  const x = 588 + 421 * (index % 8),
    y = index < 8 ? 521 : 1058
  return {
    backgroundSize: (3961 / 378) * 100 + '% ' + (1487 / 375) * 100 + '%',
    backgroundPosition: (x / (3961 - 378)) * 100 + '% ' + (y / (1487 - 375)) * 100 + '%',
  }
}
</script>
<template>
  <div class="art">
    <img v-if="file.image" :src="file.image" :alt="file.name" />
    <div v-else-if="file.art !== undefined" class="sample" :style="position(file.art)" />
    <div class="new-art" v-else-if="file.kind === '其他'">
      <FileText :size="38" /><span>{{ file.name }}</span>
    </div>
    <svg v-else viewBox="0 0 320 250" class="new-diagram" aria-hidden="true">
      <path
        d="M160 72V118H58V144 M160 118V144 M160 118H262V144"
        fill="none"
        stroke="#8f9db0"
        stroke-width="1.4"
      />
      <rect x="84" y="40" width="152" height="34" rx="5" fill="#eaf2ff" stroke="#4085f6" />
      <text x="160" y="61">{{ file.name.slice(0, 11) }}</text>
      <g
        v-for="(v, i) in file.kind === '思维导图' ? ['目标', '方案', '行动'] : ['准备', '执行', '验收']"
        :key="i"
        :transform="'translate(' + (i * 102 + 16) + ' 144)'"
      >
        <rect width="84" height="32" rx="4" fill="#f9fcff" stroke="#9faec3" />
        <text x="42" y="20">{{ v }}</text>
      </g>
    </svg>
  </div>
</template>
<style scoped>
.art,
.sample,
.new-art {
  height: 100%;
  width: 100%;
  background-color: white;
}
.sample {
  background-image: url('./artwork.png');
  background-repeat: no-repeat;
}
.art img,
.new-diagram {
  object-fit: contain;
  width: 100%;
  height: 100%;
}
.new-diagram text {
  text-anchor: middle;
  fill: #324764;
  font-size: 12px;
}
.new-art {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 8px;
  color: #788da6;
  word-break: break-all;
}
</style>
