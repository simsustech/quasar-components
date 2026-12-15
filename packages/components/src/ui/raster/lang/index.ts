export interface Language {
  isoName: string
  /** Accessible name of the app bar's rail toggle and of the mini rail's own toggle. */
  menu: string
  /** Accessible name of the control that closes the expanded rail. */
  close: string
  /** The right column's own name, used when the caller states no `contextTitle`. */
  context: string
}

import type { Ref } from 'vue'
import { ref } from 'vue'
import en from './en-US'
export const lang = ref(en)

const locales = import.meta.glob<{ default: Language }>([
  './*.ts',
  '!./index.ts'
])

export const defineLang = (lang: Language) => {
  return lang
}

export const useLang = () => {
  return lang as Ref<Language>
}

let loadingLanguage = false
export const loadLang = async (isoName: string) => {
  if (!loadingLanguage) {
    loadingLanguage = true
    try {
      const data = (await locales[`./${isoName}.ts`]()).default

      if (data) {
        lang.value = data
      }
    } catch (e) {
      if (import.meta.env.DEBUG) console.error(e)
      throw new Error(
        `[quasar-components] Failed to load ${isoName} language file.`
      )
    }
    loadingLanguage = false
  }
}
