import { inject, type InjectionKey, type Ref } from 'vue'
import { useMediaQuery } from '@vueuse/core'

// A workspace can preview the narrow layout even when a control teleports to body.
export const handheldKey: InjectionKey<Readonly<Ref<boolean>>> = Symbol('handheld')
export function useHandheld() {
  return inject(handheldKey, null) ?? useMediaQuery('(width < 720px)')
}
