import { ref, shallowRef } from 'vue'

// Scope changes invalidate both cached data and every outstanding response.
export function useSnapshot<T>(read: () => T) {
  const data = shallowRef<T>()
  const loading = ref(false)
  const error = ref(false)
  const held = ref<number[]>([])
  let current = 0
  function complete(id: number, failed = false) {
    held.value = held.value.filter((key) => key !== id)
    if (id !== current || !loading.value) return
    loading.value = false
    error.value = failed
    if (!failed) data.value = read()
  }
  function load(reset = false, hold = false) {
    const id = ++current
    if (reset) data.value = undefined
    loading.value = true
    error.value = false
    if (hold) held.value.push(id)
    else window.setTimeout(() => complete(id), 450)
  }
  return { data, loading, error, held, load, complete, isCurrent: (id: number) => current === id }
}
