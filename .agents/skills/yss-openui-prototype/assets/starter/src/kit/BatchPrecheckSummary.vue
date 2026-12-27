<script setup lang="ts">
defineProps<{
  total: number
  eligibleCount: number
  unit: string
  split: Record<string, number>
  hint: string
}>()
</script>
<template>
  <section aria-label="批量操作预检汇总" role="status">
    <div class="row">
      <strong>已选 {{ total }} {{ unit }}</strong>
      <strong class="available">可处理 {{ eligibleCount }} {{ unit }}</strong>
      <span v-for="(count, label) in split" :key="label" class="tag"
        >{{ label }} {{ count }} {{ unit }}</span
      >
    </div>
    <p v-if="hint" class="count">{{ hint }}</p>
  </section>
</template>
<style scoped>
.available {
  color: var(--yss-color-primary-control);
}
p {
  font-size: 13px;
  margin-top: 4px;
}
</style>
