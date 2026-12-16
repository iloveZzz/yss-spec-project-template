<script setup lang="ts">
defineProps<{ mind: boolean }>()
</script>
<template>
  <svg
    class="file-mark"
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    stroke-width="1"
    stroke-linejoin="round"
    :stroke="mind ? '#21cbbb' : '#0784ff'"
  >
    <template v-if="mind">
      <rect x="1" y="6" width="5" height="4" rx="1.6" />
      <path d="M6 8h1q1 0 1-2V5q0-2 2-2M6 8h1q1 0 1 2v1q0 2 2 2M6 8h4" />
      <rect v-for="y in [1.7, 6.7, 11.7]" :key="y" x="10" :y="y" width="5" height="2.6" rx="1.3" />
    </template>
    <template v-else>
      <rect x="1.4" y="1.7" width="7.3" height="4" rx=".8" />
      <path d="M5 6v5q0 1 1 1h1m0 0 4-3.2 4 3.2-4 3.1z" />
    </template>
  </svg>
</template>
