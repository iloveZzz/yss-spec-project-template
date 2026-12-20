<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { modes, useAppearance } from './index'

const { saved, apply } = useAppearance()
</script>

<template>
  <div class="yss-modes" role="group" aria-label="明暗模式">
    <Button v-for="(label, mode) in modes" :key="mode" variant="ghost" type="button"
      :aria-pressed="saved.mode === mode" @click="apply({ mode })">{{ label }}</Button>
  </div>
</template>
