<script setup>
// Shows the state of an API request: loading, error (with retry) or empty.
defineProps({
  type: { type: String, required: true }, // 'loading' | 'error' | 'empty'
  message: { type: String, default: '' },
  retryLabel: { type: String, default: '' },
})
defineEmits(['retry'])
</script>

<template>
  <div class="status" :class="`status--${type}`" :role="type === 'error' ? 'alert' : 'status'" aria-live="polite">
    <span v-if="type === 'loading'" class="status__spinner" aria-hidden="true"></span>
    <svg v-else-if="type === 'error'" class="status__icon" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.6" />
      <path d="M12 7v6M12 16.5v.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
    </svg>
    <p class="status__text">{{ message }}</p>
    <button v-if="type === 'error' && retryLabel" type="button" class="btn btn--outline" @click="$emit('retry')">
      {{ retryLabel }}
    </button>
    <slot />
  </div>
</template>

<style scoped>
.status {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  padding: 56px 20px;
  text-align: center;
  color: var(--navy-soft);
}
.status__text { margin: 0; max-width: 46ch; }
.status--error { color: #b42335; }
.status__icon { width: 40px; height: 40px; }
.status__spinner {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 3px solid rgba(11, 26, 51, .12);
  border-top-color: var(--accent);
  animation: spin .8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
</style>
