import { ref, computed, watchEffect } from 'vue'
import { messages } from '../i18n/messages'

// Shared language state (a single ref for the whole app).
const lang = ref(localStorage.getItem('neosur-lang') || 'es')

watchEffect(() => {
  document.documentElement.lang = lang.value
  localStorage.setItem('neosur-lang', lang.value)
})

export function useLang() {
  const t = computed(() => messages[lang.value])
  const setLang = (value) => {
    lang.value = value
  }
  return { lang, t, setLang }
}
