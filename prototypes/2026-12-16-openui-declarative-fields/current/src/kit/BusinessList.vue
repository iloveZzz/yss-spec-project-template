<script setup lang="ts" generic="R extends { id: string }">
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
const props = defineProps<{
  rows: R[]
  loading?: boolean
  columns: Record<string, string>
  selection?: string[]
  disabledReason?: (row: R) => string
  empty?: string
  openLabel?: string
}>()
const emit = defineEmits<{ select: [row: R, value: boolean]; open: [row: R] }>()
</script>
<template>
  <Table :aria-busy="props.loading || undefined">
    <TableHeader
      ><TableRow>
        <TableHead v-if="selection" class="check">选择</TableHead>
        <TableHead v-for="(title, key) in columns" :key="key">{{ title }}</TableHead>
        <TableHead v-if="openLabel">操作</TableHead>
      </TableRow></TableHeader
    >
    <TableBody>
      <TableRow
        v-for="row in rows"
        :key="row.id"
        :data-state="selection?.includes(row.id) ? 'selected' : undefined"
      >
        <TableCell v-if="selection" class="check"
          ><Checkbox
            :aria-label="'选择 ' + row.id"
            :model-value="selection.includes(row.id)"
            :disabled="!!disabledReason?.(row)"
            @update:model-value="(v) => emit('select', row, v === true)"
        /></TableCell>
        <TableCell v-for="(_, key) in columns" :key="key">
          <slot :name="key" :row="row">{{ row[key as keyof R] }}</slot>
        </TableCell>
        <TableCell v-if="openLabel"
          ><Button variant="link" @click="emit('open', row)">{{ openLabel }}</Button></TableCell
        >
      </TableRow>
    </TableBody>
  </Table>
  <p class="empty" v-if="!loading && !rows.length" role="status">{{ empty || '暂无数据' }}</p>
</template>
