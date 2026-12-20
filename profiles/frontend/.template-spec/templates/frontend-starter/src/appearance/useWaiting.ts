import { readonly, ref, watch, type Ref } from 'vue'

/** Display delay only. The caller guards writes and owns the request and its outcome. */
export function useWaiting(busy: Ref<boolean>, kind: 'skeleton' | 'inline' | 'table' = 'inline') {
  const visible = ref(false)
  watch(busy, (pending, _, cleanup) => {
    visible.value = false
    if (!pending) return
    const delay = setTimeout(() => { visible.value = true }, kind === 'skeleton' ? 160 : 180)
    cleanup(() => clearTimeout(delay))
  }, { immediate: true, flush: 'sync' })
  return readonly(visible)
}
