<script setup>
import { useToast } from '../composables/useToast'

const { toasts, dismiss } = useToast()
</script>

<template>
  <div class="toasts" role="status" aria-live="polite">
    <TransitionGroup name="toast">
      <p v-for="toast in toasts" :key="toast.id" class="toast" :class="`toast--${toast.type}`" @click="dismiss(toast.id)">
        {{ toast.message }}
      </p>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toasts {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 90;
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: min(380px, calc(100% - 40px));
}
.toast {
  margin: 0;
  padding: 14px 18px;
  border-radius: 10px;
  background: var(--navy);
  color: #fff;
  border-left: 4px solid var(--accent);
  box-shadow: 0 14px 40px rgba(7, 17, 31, .3);
  cursor: pointer;
}
.toast--error { border-left-color: #ff5c6c; }
.toast-enter-active, .toast-leave-active { transition: all .35s ease; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(16px); }
</style>
