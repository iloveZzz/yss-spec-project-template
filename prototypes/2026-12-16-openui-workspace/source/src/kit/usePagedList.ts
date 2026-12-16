import { computed, ref, watch } from 'vue'

// Supply the complete collection. Sort all matches, then slice the visible page.
export function usePagedList<T>(options: {
  rows: () => T[]
  matches: (row: T) => boolean
  compare: (a: T, b: T) => number
  size: number
}) {
  const { size, matches, compare } = options
  if (!Number.isInteger(size) || size < 1) throw Error('每页条数必须是正整数')
  const current = ref(1),
    descending = ref(false),
    hidden = ref<string[]>([])
  const rows = computed(() =>
    options
      .rows()
      .filter(matches)
      .sort((a, b) => compare(a, b) * (descending.value ? -1 : 1)),
  )
  const pages = computed(() => Math.max(1, Math.ceil(rows.value.length / size)))
  watch(
    pages,
    (count) => {
      current.value = Math.min(current.value, count)
    },
    { flush: 'sync' },
  )
  const visible = computed(() => rows.value.slice((current.value - 1) * size, current.value * size))
  function reverseOrder() {
    descending.value = !descending.value
    current.value = 1
  }
  return { current, descending, hidden, rows, pages, visible, reverseOrder, size }
}
