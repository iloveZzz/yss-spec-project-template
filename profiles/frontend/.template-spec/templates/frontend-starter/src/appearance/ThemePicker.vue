<script setup lang="ts">
import { preserveOutsideFocus } from './focus'
import { computed, nextTick, onBeforeUnmount, ref, useId } from 'vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import AppearanceModes from './AppearanceModes.vue'
import { grokColors, grokEffects, themes, useAppearance, type Theme } from './index'

defineProps<{ compact?: boolean }>()
const { saved, notice, dismissNotice, preview, apply } = useAppearance()
const open = ref(false)
const search = ref('')
const cursor = ref<Theme>()
const id = useId()
const options = computed(() => (Object.keys(themes) as Theme[]).filter(key =>
  (themes[key] + key).toLowerCase().includes(search.value.trim().toLowerCase()),
))
let timer: ReturnType<typeof setTimeout> | undefined
let hovered: Theme | undefined

function pause() {
  clearTimeout(timer)
  hovered = undefined
}
function cancel() {
  pause()
  preview(null)
}
function leaveList() {
  cancel()
  cursor.value = options.value.includes(saved.value.theme) ? saved.value.theme : options.value[0]
}
function toggle(value: boolean) {
  open.value = value
  cancel()
  search.value = ''
  cursor.value = saved.value.theme
}
function filter(value: string | number) {
  cancel()
  search.value = String(value)
  cursor.value = options.value[0]
}
function point(key: Theme, event: PointerEvent) {
  if (!open.value || event.pointerType !== 'mouse' || hovered === key) return
  pause()
  hovered = key
  cursor.value = key
  timer = setTimeout(() => {
    if (open.value && hovered === key) preview(key)
  }, 180)
}
function choose(key: Theme) {
  pause()
  apply({ theme: key })
  toggle(false)
}
function keys(event: KeyboardEvent) {
  if (event.isComposing || event.keyCode === 229 || !options.value.length) return
  if (event.key === 'Enter' && cursor.value) {
    event.preventDefault()
    choose(cursor.value)
    return
  }
  if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return
  event.preventDefault()
  pause()
  const list = options.value
  const index = cursor.value ? list.indexOf(cursor.value) : -1
  const key = list[(index + (event.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length]
  cursor.value = key
  preview(key)
  void nextTick(() => document.getElementById(id + key)?.scrollIntoView({ block: 'nearest' }))
}
onBeforeUnmount(() => { if (open.value) cancel() })
</script>

<template>
  <div class="yss-appearance">
    <Popover :open="open" @update:open="toggle">
      <PopoverTrigger as-child>
        <Button variant="outline" type="button" aria-label="选择主题" :title="themes[saved.theme]" :class="{ 'yss-compact': compact }">
          <span class="yss-swatch" :data-palette="saved.theme" :data-grok-color="saved.theme === 'grok' ? saved.grokColor : undefined" />
          <template v-if="!compact">{{ themes[saved.theme] }}</template>
          <svg v-if="!compact" aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="m4 6 4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /></svg>
        </Button>
      </PopoverTrigger>
      <PopoverContent @close-auto-focus="preserveOutsideFocus" class="yss-options" align="start" :collision-padding="8" aria-label="主题">
        <Input role="combobox" aria-label="搜索主题" placeholder="搜索主题" :model-value="search"
          aria-expanded="true" :aria-controls="id" :aria-activedescendant="cursor ? id + cursor : undefined"
          @update:model-value="filter" @keydown="keys" />
        <div :id="id" role="listbox" aria-label="主题列表">
          <Button v-for="key in options" :id="id + key" :key="key" type="button" variant="ghost"
            role="option" :aria-selected="key === saved.theme" :data-current="key === cursor" :tabindex="-1"
            @pointermove="point(key, $event)" @pointerleave="pause" @mousedown.prevent @click="choose(key)">
            <span class="yss-swatch" :data-palette="key" :data-grok-color="key === 'grok' ? saved.grokColor : undefined" />{{ themes[key] }}
            <svg v-if="key === saved.theme" aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="m3 8 3.5 3.5L13 5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </Button>
        </div>
        <p v-if="!options.length" role="status">没有匹配的主题</p>
        <div v-if="saved.theme === 'grok' || compact" class="yss-theme-settings" @pointerenter="leaveList" @focusin="leaveList">
          <template v-if="saved.theme === 'grok'">
            <div class="yss-color-label">主题颜色<span>{{ grokColors[saved.grokColor] }}</span></div>
            <div class="yss-colors" role="group" aria-label="主题颜色">
              <Button v-for="(label, color) in grokColors" :key="color" variant="ghost" type="button" size="icon-sm"
                :aria-label="label" :title="label" :aria-pressed="saved.grokColor === color"
                @click="apply({ grokColor: color })">
                <span :data-grok-color="color" aria-hidden="true" />
              </Button>
            </div>
            <div class="yss-effect">
              主题效果
              <div class="yss-modes" role="group" aria-label="主题效果">
                <Button v-for="(label, effect) in grokEffects" :key="effect" variant="ghost" type="button"
                  :aria-pressed="saved.grokEffect === effect" @click="apply({ grokEffect: effect })">{{ label }}</Button>
              </div>
            </div>
          </template>
          <AppearanceModes v-if="compact" />
        </div>
        <p v-if="compact && notice" role="status">{{ notice }}</p>
      </PopoverContent>
    </Popover>
    <AppearanceModes v-if="!compact" />
    <span v-if="!compact && notice" role="status">{{ notice }}</span>
    <Teleport v-if="compact && !open && notice" to="body">
      <div class="yss-appearance-notice">
        <span role="status">{{ notice }}</span>
        <Button type="button" variant="ghost" aria-label="关闭外观提示" @click="dismissNotice">关闭</Button>
      </div>
    </Teleport>
  </div>
</template>
