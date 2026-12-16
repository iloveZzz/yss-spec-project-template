<script setup lang="ts" generic="TRow extends { id: string }">
defineProps<{ title: string; groups: { id: string; name: string; rows: TRow[] }[]; loading: boolean }>()
</script>
<template>
  <div
    class="stages"
    role="region"
    tabindex="0"
    :aria-busy="loading"
    :aria-label="title + '阶段看板，可横向滚动'"
  >
    <section v-for="stage in groups" :key="stage.id" :data-stage="stage.id" :aria-label="stage.name">
      <h3>{{ stage.name }} {{ stage.rows.length }}</h3>
      <slot v-for="row in stage.rows" :key="row.id" name="card" :row="row" />
      <p class="empty">{{ stage.rows.length ? '－ 到底了 －' : '此阶段暂无' + title }}</p>
    </section>
  </div>
</template>
<style scoped>
:where(.stages) {
  display: flex;
  gap: 12px;
  overflow: auto;
}
:where(.stages) > section {
  min-width: 220px;
  flex: 1;
}
</style>
