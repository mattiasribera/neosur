<script setup>
defineProps({
  target: { type: String, required: true },
  label: { type: String, required: true },
})
</script>

<template>
  <a :href="target" class="hint" :aria-label="label">
    <svg viewBox="0 0 32 16" width="32" height="16" aria-hidden="true">
      <polyline points="1,1 16,15 31,1" fill="none" stroke="currentColor" stroke-width="1.5" />
    </svg>
  </a>
</template>

<style scoped>
.hint {
  position: absolute;
  left: 50%;
  bottom: 28px;
  translate: -50% 0;
  color: #fff;
  padding: 12px;
  animation: bounce 2.2s ease-in-out infinite;
}
@keyframes bounce {
  0%, 100% { transform: translateY(0); opacity: .7; }
  50% { transform: translateY(8px); opacity: 1; }
}
</style>
