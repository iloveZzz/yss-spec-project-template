import { computed, effectScope, inject, readonly, ref, watchEffect, type App, type InjectionKey } from 'vue'
import { useMediaQuery } from '@vueuse/core'

export const themes = {
  grok: 'Grok', classic: 'YSS 经典', graphite: '简净灰', ocean: '海蓝',
  vercel: 'Vercel', sand: '暖砂', violet: '暮紫',
} as const
export const modes = { light: '浅色', dark: '深色', system: '跟随系统' } as const
export const grokColors = {
  green: '绿色', blue: '蓝色', violet: '紫色', orange: '橙色', graphite: '石墨灰',
} as const
export const grokEffects = { soft: '柔和', flat: '扁平' } as const
export type Theme = keyof typeof themes
export type Mode = keyof typeof modes
export interface Preference {
  theme: Theme
  mode: Mode
  motion: 'system' | 'reduce'
  grokColor: keyof typeof grokColors
  grokEffect: keyof typeof grokEffects
}
export interface AppearanceStore {
  read(): unknown
  write(value: Preference): void
}

function normalize(value: unknown): Preference {
  const p = (value && typeof value === 'object' ? value : {}) as Partial<Preference>
  return {
    theme: typeof p.theme === 'string' && Object.hasOwn(themes, p.theme) ? p.theme : 'grok',
    mode: typeof p.mode === 'string' && Object.hasOwn(modes, p.mode) ? p.mode : 'light',
    motion: p.motion === 'reduce' ? 'reduce' : 'system',
    grokColor: typeof p.grokColor === 'string' && Object.hasOwn(grokColors, p.grokColor) ? p.grokColor : 'green',
    grokEffect: p.grokEffect === 'flat' ? 'flat' : 'soft',
  }
}

const injection: InjectionKey<ReturnType<typeof createAppearance>> = Symbol('yss-appearance')

/** One owner per document. Use a stable application ID, independent of the current route. */
export function createAppearance(appId: string, store?: AppearanceStore) {
  const key = 'yss:appearance:' + appId
  const storage = store ?? {
    read: () => JSON.parse(localStorage.getItem(key) ?? 'null'),
    write: (value: Preference) => localStorage.setItem(key, JSON.stringify(value)),
  }
  const notice = ref('')
  let initial: unknown
  try { initial = storage.read() }
  catch { notice.value = '无法读取外观偏好，已使用默认主题。' }
  const saved = ref(normalize(initial))
  const preview = ref<Theme | null>(null)
  const current = computed(() => preview.value ?? saved.value.theme)
  const scope = effectScope(true)
  const root = document.documentElement
  scope.run(() => {
    const dark = useMediaQuery('(prefers-color-scheme: dark)')
    const reduce = useMediaQuery('(prefers-reduced-motion: reduce)')
    watchEffect(() => {
      const { mode, motion, grokColor, grokEffect } = saved.value
      root.dataset.theme = current.value
      if (current.value === 'grok') {
        root.dataset.grokColor = grokColor
        root.dataset.grokEffect = grokEffect
      } else {
        delete root.dataset.grokColor
        delete root.dataset.grokEffect
      }
      root.dataset.scheme = mode === 'system' ? (dark.value ? 'dark' : 'light') : mode
      root.toggleAttribute('data-reduced', reduce.value || motion === 'reduce')
    }, { flush: 'sync' })
  })

  function apply(change: Partial<Preference>) {
    const next = normalize({ ...saved.value, ...change })
    saved.value = next
    preview.value = null
    try {
      storage.write({ ...next })
      notice.value = ''
    } catch { notice.value = '外观已应用，无法保存到下次访问。' }
  }

  const api = {
    saved: readonly(saved), current, notice: readonly(notice), apply,
    dismissNotice: () => { notice.value = '' },
    preview: (value: Theme | null) => { preview.value = value },
    install(app: App) {
      app.provide(injection, api)
      app.onUnmount(() => scope.stop())
    },
  }
  return api
}

export function useAppearance() {
  const appearance = inject(injection)
  if (!appearance) throw new Error('请在挂载前使用 app.use(createAppearance(appId))')
  return appearance
}
