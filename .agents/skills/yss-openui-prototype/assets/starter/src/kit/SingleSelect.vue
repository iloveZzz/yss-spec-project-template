<script setup lang="ts">
import { computed, shallowRef, ref, watch, useId } from 'vue'
import { Check, ChevronDown } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover'
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { preserveOutsideFocus } from '@/appearance/focus'
import { useHandheld } from './interaction'
import ClearField from './ClearField.vue'
interface SingleSelectOption {
  value: string
  label: string
  description?: string
  group?: string
  disabled?: boolean
}
const props = defineProps<{
  label: string
  options: readonly SingleSelectOption[]
  placeholder?: string
  id?: string
  error?: string
}>()
const value = defineModel<string>({ required: true })
const selectedOption = computed(() => props.options.find((option) => option.value === value.value))
const captionId = useId()
const caption = computed(() => selectedOption.value?.label || props.placeholder || '全部')
const searchQuery = shallowRef('')
const open = ref(false)
const filteredOptions = computed(() => {
  const needle = searchQuery.value.trim().toLocaleLowerCase()
  if (!needle) return props.options
  return props.options.filter((option) =>
    `${option.label} ${option.description ?? ''} ${option.group ?? ''}`
      .toLocaleLowerCase()
      .includes(needle),
  )
})
const mobile = useHandheld()
// A software keyboard changes the visual viewport without resizing the layout viewport.
const sheetBounds = ref<{ bottom: string; maxHeight: string }>()
watch(open, (shown, _, cleanup) => {
  const viewport = window.visualViewport
  if (!shown) return
  sheetBounds.value = undefined
  if (!mobile.value || !viewport) return
  function fit() {
    if (!viewport || viewport.scale !== 1) {
      sheetBounds.value = undefined
      return
    }
    sheetBounds.value = {
      bottom: 8 + Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop) + 'px',
      maxHeight: 'min(75dvh, ' + Math.max(0, viewport.height - 16) + 'px)',
    }
  }
  fit()
  viewport.addEventListener('resize', fit)
  viewport.addEventListener('scroll', fit)
  cleanup(() => {
    viewport.removeEventListener('resize', fit)
    viewport.removeEventListener('scroll', fit)
  })
})
// Keep a mobile selection private until the user confirms it.
const pending = ref('')
const pull = ref(0)
const enabled = computed(() => props.options.find((o) => o.value === pending.value && !o.disabled))
watch(mobile, () => (open.value = false), { flush: 'sync' })
watch(
  open,
  (shown) => {
    // Reka keeps this subtree mounted during dismissal. Reset on the next open.
    if (!shown) return
    pull.value = 0
    searchQuery.value = ''
    pending.value = value.value
  },
  { flush: 'sync' },
)
let drag: { pointer: number; origin: number; height: number } | undefined
function startPull(event: PointerEvent) {
  if (
    !event.isPrimary ||
    event.button !== 0 ||
    pending.value !== value.value ||
    (event.target as Element).closest('button')
  )
    return
  const handle = event.currentTarget as HTMLElement
  handle.setPointerCapture(event.pointerId)
  drag = {
    pointer: event.pointerId,
    origin: event.clientY,
    height: handle.parentElement!.offsetHeight,
  }
}
function movePull(event: PointerEvent) {
  if (drag?.pointer === event.pointerId) pull.value = Math.max(0, event.clientY - drag.origin)
}
function endPull(event: PointerEvent) {
  if (drag?.pointer !== event.pointerId) return
  if (
    event.type === 'pointerup' &&
    pull.value > Math.min(130, drag.height * 0.3) &&
    pending.value === value.value
  ) {
    open.value = false
  } else {
    pull.value = 0
  }
  drag = undefined
}
watch(open, () => {
  drag = undefined
})
function choose(option: SingleSelectOption) {
  if (option.disabled) return
  pending.value = option.value
  if (!mobile.value) commit()
}
function commit() {
  if (!enabled.value) return
  value.value = enabled.value.value
  open.value = false
}
function move(event: KeyboardEvent) {
  if (event.isComposing || !['ArrowDown', 'ArrowUp'].includes(event.key)) return
  const root = event.currentTarget as HTMLElement
  const items = Array.from(root.querySelectorAll<HTMLElement>('.option:enabled'))
  if (!items.length) return
  event.preventDefault()
  const i = items.indexOf(document.activeElement as HTMLElement)
  const step = event.key === 'ArrowDown' ? 1 : -1
  items[
    i < 0 ? (step > 0 ? 0 : items.length - 1) : (i + step + items.length) % items.length
  ].focus()
}
</script>
<template>
  <ClearField class="single-select" v-model="value" :label="label">
    <component :is="mobile ? Dialog : Popover" v-model:open="open">
      <component :is="mobile ? DialogTrigger : PopoverTrigger" as-child>
        <Button
          :id="id"
          type="button"
          variant="outline"
          :aria-label="label"
          :aria-invalid="!!error"
          :aria-describedby="error && id ? captionId + ' ' + id + '-error' : captionId"
          class="single-trigger w-full justify-between"
        >
          <span
            :id="captionId"
            :title="caption"
            class="truncate"
            :class="{ hint: !value && !selectedOption }"
            >{{ caption }}</span
          >
          <ChevronDown aria-hidden="true" />
        </Button>
      </component>
      <component
        :is="mobile ? DialogContent : PopoverContent"
        v-bind="
          mobile
            ? { showCloseButton: false }
            : { align: 'start' as const, collisionPadding: 8, 'aria-label': label }
        "
        :class="[
          'picker',
          mobile ? 'touch-picker translate-x-0 translate-y-0' : 'anchor-picker',
          { 'at-rest': mobile && !pull },
        ]"
        :style="mobile ? { ...sheetBounds, '--pull': pull + 'px' } : undefined"
        @close-auto-focus="preserveOutsideFocus"
        @keydown="move"
      >
        <div
          v-if="mobile"
          class="picker-head"
          :class="{ pullable: pending === value }"
          @pointerdown="startPull"
          @pointermove="movePull"
          @pointerup="endPull"
          @pointercancel="endPull"
          @lostpointercapture="endPull"
        >
          <Button type="button" variant="ghost" @click="open = false">取消</Button>
          <DialogTitle>{{ label }}</DialogTitle>
          <DialogDescription class="sr-only">选择后点完成，取消保留原值</DialogDescription>
          <Button type="button" variant="ghost" :disabled="!enabled" @click="commit">完成</Button>
        </div>
        <ClearField
          v-if="!mobile || options.length > 6"
          v-model="searchQuery"
          :label="'搜索' + label"
        >
          <Input v-model="searchQuery" :aria-label="'搜索' + label" :placeholder="'搜索' + label" />
        </ClearField>
        <div class="options">
          <Button
            v-for="option in filteredOptions"
            :key="option.value"
            type="button"
            variant="ghost"
            class="option"
            :aria-pressed="pending === option.value"
            :disabled="option.disabled"
            @click="choose(option)"
          >
            <span>{{ option.label }}</span><Check
              v-if="pending === option.value"
              aria-hidden="true"
            />
          </Button>
          <p v-if="!filteredOptions.length" role="status">无匹配选项</p>
        </div>
      </component>
    </component>
  </ClearField>
</template>
<style scoped>
.single-select > button.single-trigger {
  padding: var(--yss-components-input-default-padding);
}
.single-trigger .hint,
.single-trigger > svg {
  color: var(--brand-color-text-secondary);
}
.single-trigger > svg {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}
.single-select:has([data-slot='field-clear']) .truncate {
  margin-right: 28px;
}
.single-select :deep([data-slot='field-clear']) {
  right: 30px;
}
@media (pointer: coarse), (width < 720px) {
  .single-select:has([data-slot='field-clear']) .truncate {
    margin-right: 44px;
  }
}

.single-select > .single-trigger:is([data-state='open'], :focus-visible) {
  border-color: var(--yss-color-primary-control);
  outline: none;
}
.single-select > .single-trigger[aria-invalid='true'] {
  border-color: var(--yss-colors-error-text);
}
@media (forced-colors: active) {
  .single-select > .single-trigger:focus-visible {
    outline: 2px solid Highlight;
  }
}
:global(.picker.anchor-picker),
:global(.picker.touch-picker) {
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow: hidden;
  padding: 8px;
}
:global(.picker.anchor-picker) {
  width: var(--reka-popover-trigger-width);
  max-height: min(336px, var(--reka-popover-content-available-height));
}
.picker .options {
  min-height: 0;
  overflow: auto;
  overscroll-behavior: contain;
}
.picker .option {
  width: 100%;
  display: flex;
  justify-content: space-between;
  text-align: left;
  white-space: normal;
  overflow-wrap: anywhere;
  min-height: max(32px, var(--prototype-control-height));
  height: auto;
  padding: 6px 10px;
}
.option[aria-pressed='true'] {
  color: var(--yss-color-primary-control);
  background: var(--yss-colors-primary-bg);
}
.picker .option:focus-visible {
  outline-offset: -2px;
}
.picker .options p {
  padding: 12px;
  color: var(--brand-color-text-secondary);
  text-align: center;
}
:global(.picker.touch-picker) {
  top: auto;
  bottom: 8px;
  left: 0;
  right: 0;
  margin-inline: auto;
  width: 100%;
  max-width: calc(100% - 16px);
  max-height: 75dvh;
  padding: 12px 20px calc(18px + env(safe-area-inset-bottom));
  border-radius: 34px 34px 46px 46px;
  transform: translateY(var(--pull, 0px));
  font-size: 16px;
}
.touch-picker .picker-head {
  display: grid;
  grid-template-columns: 52px minmax(0, 1fr) 52px;
  align-items: center;
  text-align: center;
}
.picker-head.pullable {
  touch-action: none;
  user-select: none;
  cursor: grab;
}
.picker-head.pullable::before {
  content: '';
  position: absolute;
  top: 7px;
  left: calc(50% - 17px);
  width: 34px;
  height: 4px;
  border-radius: 4px;
  background: #8391a659;
}
.picker-head button {
  padding: 0;
  color: var(--yss-color-primary-control);
}
.picker-head button:last-child {
  font-weight: 600;
}
.touch-picker :is(button, [data-slot='input']) {
  min-height: 44px;
  font-size: 16px;
}
.touch-picker .option {
  min-height: 48px;
  border-radius: 10px;
}
.touch-picker .option svg {
  width: 20px;
  height: 20px;
}
.picker-head [data-slot='dialog-title'] {
  font-size: 17px;
  overflow-wrap: anywhere;
}
</style>
