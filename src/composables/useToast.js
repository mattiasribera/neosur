import { ref } from 'vue'

// Global toast notifications (success/error feedback after CRUD actions).
const toasts = ref([])
let nextId = 1

export function useToast() {
  const show = (message, type = 'success', timeout = 3500) => {
    const id = nextId++
    toasts.value.push({ id, message, type })
    setTimeout(() => dismiss(id), timeout)
  }
  const dismiss = (id) => {
    toasts.value = toasts.value.filter((toast) => toast.id !== id)
  }
  return { toasts, show, dismiss }
}
