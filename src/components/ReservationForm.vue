<script setup>
import { reactive, computed, watch } from 'vue'
import { useLang } from '../composables/useLang'

// Reusable form for creating (POST) and editing (PUT) a booking.
// Validates on the client; errors from the API (400) arrive via `serverErrors`.
const props = defineProps({
  initial: { type: Object, default: () => ({}) },
  destinations: { type: Array, required: true },
  saving: { type: Boolean, default: false },
  editing: { type: Boolean, default: false },
  serverErrors: { type: Object, default: () => ({}) },
})
const emit = defineEmits(['submit', 'cancel'])
const { t } = useLang()

const today = new Date().toISOString().slice(0, 10)
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const form = reactive({
  pasajero: '',
  email: '',
  documento: '',
  destinoId: '',
  fecha: '',
  pasajeros: 1,
  clase: 'economica',
  estado: 'pendiente',
  ...props.initial,
})
const errors = reactive({})
const touched = reactive({})
let submitted = false

const rules = {
  pasajero: (v) => String(v).trim().length >= 3,
  email: (v) => EMAIL.test(String(v).trim()),
  documento: (v) => /^[A-Za-z0-9]{5,12}$/.test(String(v).trim()),
  destinoId: (v) => props.destinations.some((d) => d.id === Number(v)),
  // When editing, keep the original date valid even if it is already in the past
  fecha: (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && (v >= today || (props.editing && v === props.initial.fecha)),
  pasajeros: (v) => Number.isInteger(Number(v)) && Number(v) >= 1 && Number(v) <= 9,
  clase: (v) => ['economica', 'ejecutiva'].includes(v),
}

const validateField = (field) => {
  errors[field] = rules[field](form[field]) ? '' : t.value.form.errors[field]
}
const validateAll = () => {
  Object.keys(rules).forEach(validateField)
  return Object.values(errors).every((e) => !e)
}

// Re-validate a field as the user types, once it was touched or after submit
Object.keys(rules).forEach((field) => {
  watch(
    () => form[field],
    () => {
      if (touched[field] || submitted) validateField(field)
    },
  )
})
// Errors returned by the API take priority on their fields
watch(
  () => props.serverErrors,
  (server) => Object.entries(server || {}).forEach(([field, message]) => (errors[field] = message)),
)

const onBlur = (field) => {
  touched[field] = true
  validateField(field)
}

const hasErrors = computed(() => Object.values(errors).some(Boolean))

const selected = computed(() => props.destinations.find((d) => d.id === Number(form.destinoId)))
const total = computed(() => {
  if (!selected.value) return null
  const factor = form.clase === 'ejecutiva' ? 1.8 : 1
  return Math.round(selected.value.precio * Number(form.pasajeros || 0) * factor)
})

const onSubmit = () => {
  submitted = true
  if (!validateAll()) {
    // Move focus to the first invalid field
    const first = Object.keys(rules).find((f) => errors[f])
    document.getElementById(`f-${first}`)?.focus()
    return
  }
  emit('submit', {
    ...form,
    pasajero: form.pasajero.trim(),
    email: form.email.trim().toLowerCase(),
    documento: form.documento.trim().toUpperCase(),
    destinoId: Number(form.destinoId),
    pasajeros: Number(form.pasajeros),
  })
}

const fieldAttrs = (field) => ({
  id: `f-${field}`,
  'aria-invalid': errors[field] ? 'true' : 'false',
  'aria-describedby': errors[field] ? `e-${field}` : undefined,
})
</script>

<template>
  <form class="rform" novalidate @submit.prevent="onSubmit">
    <p v-if="hasErrors" class="rform__summary" role="alert">{{ t.form.summaryError }}</p>

    <div class="rform__grid">
      <div class="field field--wide">
        <label for="f-pasajero">{{ t.form.pasajero }}</label>
        <input v-model="form.pasajero" v-bind="fieldAttrs('pasajero')" type="text" autocomplete="name" maxlength="80" @blur="onBlur('pasajero')" />
        <p v-if="errors.pasajero" :id="'e-pasajero'" class="field__error">{{ errors.pasajero }}</p>
      </div>

      <div class="field">
        <label for="f-email">{{ t.form.email }}</label>
        <input v-model="form.email" v-bind="fieldAttrs('email')" type="email" autocomplete="email" maxlength="120" @blur="onBlur('email')" />
        <p v-if="errors.email" id="e-email" class="field__error">{{ errors.email }}</p>
      </div>

      <div class="field">
        <label for="f-documento">{{ t.form.documento }}</label>
        <input v-model="form.documento" v-bind="fieldAttrs('documento')" type="text" maxlength="12" @blur="onBlur('documento')" />
        <p v-if="errors.documento" id="e-documento" class="field__error">{{ errors.documento }}</p>
      </div>

      <div class="field">
        <label for="f-destinoId">{{ t.form.destino }}</label>
        <select v-model="form.destinoId" v-bind="fieldAttrs('destinoId')" @blur="onBlur('destinoId')">
          <option value="" disabled>{{ t.form.chooseDestino }}</option>
          <option v-for="d in destinations" :key="d.id" :value="d.id">{{ d.ciudad }} ({{ d.codigo }})</option>
        </select>
        <p v-if="errors.destinoId" id="e-destinoId" class="field__error">{{ errors.destinoId }}</p>
      </div>

      <div class="field">
        <label for="f-fecha">{{ t.form.fecha }}</label>
        <input v-model="form.fecha" v-bind="fieldAttrs('fecha')" type="date" :min="today" @blur="onBlur('fecha')" />
        <p v-if="errors.fecha" id="e-fecha" class="field__error">{{ errors.fecha }}</p>
      </div>

      <div class="field">
        <label for="f-pasajeros">{{ t.form.pasajeros }}</label>
        <input v-model.number="form.pasajeros" v-bind="fieldAttrs('pasajeros')" type="number" min="1" max="9" step="1" @blur="onBlur('pasajeros')" />
        <p v-if="errors.pasajeros" id="e-pasajeros" class="field__error">{{ errors.pasajeros }}</p>
      </div>

      <fieldset class="field field--choice">
        <legend>{{ t.form.clase }}</legend>
        <label v-for="(label, value) in t.clases" :key="value" class="choice">
          <input v-model="form.clase" type="radio" name="clase" :value="value" />
          <span>{{ label }}</span>
        </label>
      </fieldset>

      <div v-if="editing" class="field">
        <label for="f-estado">{{ t.form.estado }}</label>
        <select id="f-estado" v-model="form.estado">
          <option v-for="(label, value) in t.estados" :key="value" :value="value">{{ label }}</option>
        </select>
      </div>
    </div>

    <div class="rform__footer">
      <p class="rform__total">
        <span>{{ t.form.total }}</span>
        <strong>{{ total === null ? '—' : `US$ ${total}` }}</strong>
      </p>
      <div class="rform__actions">
        <button type="button" class="btn btn--ghost" :disabled="saving" @click="emit('cancel')">{{ t.common.cancel }}</button>
        <button type="submit" class="btn btn--primary" :disabled="saving">
          {{ saving ? t.common.saving : t.common.save }}
        </button>
      </div>
    </div>
  </form>
</template>

<style scoped>
.rform { background: #fff; border-radius: 18px; padding: clamp(20px, 4vw, 36px); box-shadow: 0 16px 44px rgba(11, 26, 51, .08); }
.rform__summary {
  margin: 0 0 20px;
  padding: 12px 16px;
  border-radius: 10px;
  background: #fdecee;
  color: #a3192b;
  font-weight: 600;
}
.rform__grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 18px 22px; }
.field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.field--wide { grid-column: 1 / -1; }
.field label, .field legend { font-size: .85rem; font-weight: 600; color: var(--navy); }
.field input, .field select {
  font: inherit;
  padding: 12px 14px;
  border: 1.5px solid #cdd5df;
  border-radius: 10px;
  background: #fbfcfd;
  color: var(--navy);
  transition: border-color .2s ease, box-shadow .2s ease;
}
.field input:focus, .field select:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px rgba(25, 195, 178, .25); }
.field [aria-invalid='true'] { border-color: #c8293d; background: #fff8f8; }
.field__error { margin: 0; font-size: .82rem; color: #b42335; }

.field--choice { border: 0; padding: 0; margin: 0; flex-direction: row; flex-wrap: wrap; align-items: center; gap: 10px; }
.field--choice legend { width: 100%; margin-bottom: 6px; padding: 0; }
.choice { position: relative; cursor: pointer; }
.choice input { position: absolute; opacity: 0; inset: 0; cursor: pointer; }
.choice span {
  display: inline-block;
  padding: 10px 18px;
  border: 1.5px solid #cdd5df;
  border-radius: 999px;
  font-size: .9rem;
  transition: all .2s ease;
}
.choice input:checked + span { background: var(--navy); border-color: var(--navy); color: #fff; }
.choice input:focus-visible + span { outline: 2px solid var(--accent); outline-offset: 2px; }

.rform__footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 28px;
  padding-top: 22px;
  border-top: 1px solid #e3e8ee;
}
.rform__total { margin: 0; display: flex; flex-direction: column; }
.rform__total span { font-size: .78rem; text-transform: uppercase; letter-spacing: .1em; color: var(--navy-soft); }
.rform__total strong { font-size: 1.6rem; font-weight: 600; color: var(--navy); }
.rform__actions { display: flex; gap: 10px; }

@media (max-width: 640px) {
  .rform__grid { grid-template-columns: 1fr; }
}
</style>
