<script setup lang="ts">
defineProps<{ items: Record<string, string> }>()
</script>
<template>
  <dl class="facts">
    <div v-for="(value, label) in items" :key="label">
      <dt>{{ label }}</dt>
      <dd>{{ value || '—' }}</dd>
    </div>
  </dl>
</template>
