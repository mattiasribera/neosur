<script setup>
import { ref, watch } from 'vue'
import { lockScroll } from '../lib/smoothScroll'

// Accessible confirmation modal built on the native <dialog> element
// (focus trap, Esc to close and backdrop come from the browser).
const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, required: true },
  message: { type: String, required: true },
  confirmLabel: { type: String, required: true },
  cancelLabel: { type: String, required: true },
  busy: { type: Boolean, default: false },
})
const emit = defineEmits(['confirm', 'cancel'])
const dialog = ref(null)

watch(
  () => props.open,
  (open) => {
    if (!dialog.value) return
    if (open && !dialog.value.open) dialog.value.showModal()
    if (!open && dialog.value.open) dialog.value.close()
    lockScroll(open)
  },
)
</script>

<template>
  <dialog ref="dialog" class="dialog" aria-labelledby="dialog-title" @cancel.prevent="emit('cancel')">
    <h2 id="dialog-title" class="dialog__title">{{ title }}</h2>
    <p class="dialog__text">{{ message }}</p>
    <div class="dialog__actions">
      <button type="button" class="btn btn--ghost" :disabled="busy" @click="emit('cancel')">{{ cancelLabel }}</button>
      <button type="button" class="btn btn--danger" :disabled="busy" @click="emit('confirm')">{{ confirmLabel }}</button>
    </div>
  </dialog>
</template>

<style scoped>
.dialog {
  width: min(440px, calc(100% - 32px));
  border: 0;
  border-radius: 14px;
  padding: 28px;
  color: var(--navy);
  box-shadow: 0 30px 80px rgba(7, 17, 31, .35);
}
.dialog::backdrop { background: rgba(7, 17, 31, .55); backdrop-filter: blur(2px); }
.dialog__title { margin: 0 0 10px; font-size: 1.35rem; font-weight: 600; }
.dialog__text { margin: 0 0 24px; color: var(--navy-soft); line-height: 1.5; }
.dialog__actions { display: flex; justify-content: flex-end; gap: 10px; flex-wrap: wrap; }
</style>
