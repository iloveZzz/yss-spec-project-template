import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
export type Route = { page: string; view: 'index' | 'detail' | 'edit'; id: string }

// State is owned by the host. The URL only carries non-sensitive identifiers.
export function useWorkspacePages(
  pages: () => string[],
  available: (id: string, view: string) => boolean,
) {
  const route = ref<Route>({ page: pages()[0], view: 'index', id: '' })
  const warning = ref('')
  const positions = new Map<string, number>()
  const key = (r: Route) => [r.page, r.view, r.id].map(encodeURIComponent).join('/')
  function read() {
    const old = route.value
    positions.set(key(old), window.scrollY)
    let parts: string[] = []
    try {
      parts = location.hash.slice(1).split('/').map(decodeURIComponent)
    } catch {
      /*invalid link*/
    }
    const [page, view, id] = parts
    const valid =
      pages().includes(page) &&
      parts.length === 3 &&
      (view === 'index' ? id === '' : (view === 'detail' || view === 'edit') && available(id, view))
    const next: Route = valid
      ? { page, view: view as Route['view'], id }
      : { page: pages()[0], view: 'index', id: '' }
    warning.value = valid || !location.hash ? '' : '该页面或记录不可用，已返回可访问的列表。'
    if (!valid) history.replaceState(null, '', '#' + key(next))
    route.value = next
    nextTick(() => {
      if (key(route.value) !== key(next)) return
      const fromRecord = next.view === 'index' && old.view !== 'index' && old.page === next.page
      const opener = fromRecord && old.id
      const target = opener
        ? document.querySelector<HTMLElement>('[data-record="' + CSS.escape(opener) + '"]')
        : null
      ;(target ?? document.querySelector<HTMLElement>('[data-page-heading]'))?.focus({
        preventScroll: true,
      })
      window.scrollTo(0, positions.get(key(next)) ?? 0)
    })
  }
  function navigate(page: string, view: Route['view'] = 'index', id = '', replace = false) {
    const hash = '#' + key({ page, view, id })
    if (location.hash !== hash) {
      if (replace) history.replaceState(null, '', hash)
      else history.pushState(null, '', hash)
    }
    read()
  }
  let restoration: ScrollRestoration
  // Resolve deep links before the first layout, and restore scroll before paint.
  read()
  onMounted(() => {
    restoration = history.scrollRestoration
    history.scrollRestoration = 'manual'
    window.addEventListener('hashchange', read)
  })
  onUnmounted(() => {
    window.removeEventListener('hashchange', read)
    history.scrollRestoration = restoration
  })
  return { route: computed(() => route.value), navigate, warning, recheck: read }
}
