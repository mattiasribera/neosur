<script setup>
import { ref, computed, onMounted } from 'vue'
import PageHeader from '../components/PageHeader.vue'
import StatusMessage from '../components/StatusMessage.vue'
import ConfirmDialog from '../components/ConfirmDialog.vue'
import { getReservations, deleteReservation } from '../services/reservations'
import { describeError } from '../services/http'
import { useLang } from '../composables/useLang'
import { useToast } from '../composables/useToast'

const { t, lang } = useLang()
const toast = useToast()

const reservations = ref([])
const loading = ref(true)
const error = ref('')
const query = ref('')

const toDelete = ref(null)
const deleting = ref(false)

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return reservations.value
  return reservations.value.filter((r) =>
    [r.pasajero, r.email, r.destino?.ciudad, r.destino?.codigo].some((v) => v?.toLowerCase().includes(q)),
  )
})

const formatDate = (iso) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString(lang.value === 'es' ? 'es-BO' : 'en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })

async function load() {
  loading.value = true
  error.value = ''
  try {
    reservations.value = await getReservations()
  } catch (e) {
    error.value = describeError(e, t.value).message
  } finally {
    loading.value = false
  }
}

async function confirmDelete() {
  deleting.value = true
  try {
    await deleteReservation(toDelete.value.id)
    reservations.value = reservations.value.filter((r) => r.id !== toDelete.value.id)
    toast.show(t.value.reservations.deleted)
    toDelete.value = null
  } catch (e) {
    toast.show(describeError(e, t.value).message, 'error', 5000)
  } finally {
    deleting.value = false
  }
}

onMounted(load)
</script>

<template>
  <PageHeader image="contacto" :eyebrow="t.reservations.eyebrow" :title="t.reservations.title" :lead="t.reservations.lead" />

  <section class="page-body">
    <div class="container">
      <div class="toolbar">
        <label class="search">
          <span class="sr-only">{{ t.reservations.searchLabel }}</span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="1.8" /><path d="m20 20-4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" /></svg>
          <input v-model="query" type="search" :placeholder="t.reservations.search" />
        </label>
        <RouterLink :to="{ name: 'reservation-new' }" class="btn btn--primary">+ {{ t.reservations.new }}</RouterLink>
      </div>

      <StatusMessage v-if="loading" type="loading" :message="t.common.loading" />
      <StatusMessage v-else-if="error" type="error" :message="error" :retry-label="t.common.retry" @retry="load" />
      <StatusMessage v-else-if="!reservations.length" type="empty" :message="t.reservations.empty">
        <RouterLink :to="{ name: 'destinations' }" class="btn btn--primary">{{ t.hero.cta }}</RouterLink>
      </StatusMessage>

      <template v-else>
        <p class="count" aria-live="polite">{{ t.reservations.count(filtered.length, reservations.length) }}</p>
        <StatusMessage v-if="!filtered.length" type="empty" :message="t.reservations.noResults" />

        <TransitionGroup name="list" tag="ul" class="list">
          <li v-for="r in filtered" :key="r.id" class="item">
            <div class="item__route">
              <span class="item__code">VVI</span>
              <span class="item__line" aria-hidden="true"></span>
              <span class="item__code item__code--to">{{ r.destino?.codigo ?? '—' }}</span>
            </div>
            <div class="item__info">
              <h2 class="item__name">{{ r.pasajero }}</h2>
              <p class="item__meta">
                {{ r.destino?.ciudad ?? '—' }} · {{ formatDate(r.fecha) }} · {{ t.reservations.travelers(r.pasajeros) }} ·
                {{ t.clases[r.clase] }}
              </p>
              <p class="item__email">{{ r.email }}</p>
            </div>
            <span class="badge" :class="`badge--${r.estado}`">{{ t.estados[r.estado] }}</span>
            <div class="item__actions">
              <RouterLink
                :to="{ name: 'reservation-edit', params: { id: r.id } }"
                class="btn btn--outline btn--sm"
                :aria-label="`${t.reservations.edit}: ${r.pasajero}`"
              >
                {{ t.reservations.edit }}
              </RouterLink>
              <button
                type="button"
                class="btn btn--danger-ghost btn--sm"
                :aria-label="`${t.reservations.delete}: ${r.pasajero}`"
                @click="toDelete = r"
              >
                {{ t.reservations.delete }}
              </button>
            </div>
          </li>
        </TransitionGroup>
      </template>
    </div>
  </section>

  <ConfirmDialog
    :open="!!toDelete"
    :title="t.reservations.confirmTitle"
    :message="toDelete ? t.reservations.confirmText(toDelete.pasajero) : ''"
    :confirm-label="t.reservations.delete"
    :cancel-label="t.common.cancel"
    :busy="deleting"
    @confirm="confirmDelete"
    @cancel="toDelete = null"
  />
</template>

<style scoped>
.toolbar { display: flex; flex-wrap: wrap; gap: 14px; justify-content: space-between; margin-bottom: 18px; }
.search { position: relative; flex: 1 1 320px; max-width: 520px; }
.search svg { position: absolute; left: 14px; top: 50%; width: 20px; height: 20px; translate: 0 -50%; color: var(--navy-soft); }
.search input {
  width: 100%;
  font: inherit;
  padding: 12px 16px 12px 44px;
  border: 1.5px solid #cdd5df;
  border-radius: 999px;
  background: #fff;
  color: var(--navy);
}
.search input:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px rgba(25, 195, 178, .25); }

.count { margin: 0 0 14px; font-size: .88rem; color: var(--navy-soft); }

.list { list-style: none; margin: 0; padding: 0; display: grid; gap: 14px; position: relative; }
.item {
  display: grid;
  grid-template-columns: 170px 1fr auto auto;
  align-items: center;
  gap: 22px;
  padding: 20px 24px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 8px 26px rgba(11, 26, 51, .06);
}
.item__route { display: flex; align-items: center; gap: 10px; }
.item__code { font-size: 1.5rem; font-weight: 200; letter-spacing: .02em; }
.item__code--to { font-weight: 600; color: #0b7d73; }
.item__line { flex: 1; height: 1px; background: repeating-linear-gradient(90deg, var(--accent) 0 4px, transparent 4px 8px); }
.item__name { margin: 0; font-size: 1.1rem; font-weight: 600; }
.item__meta { margin: 4px 0 0; font-size: .9rem; color: var(--navy-soft); }
.item__email { margin: 2px 0 0; font-size: .82rem; color: var(--navy-soft); }
.item__actions { display: flex; gap: 8px; }

.badge { padding: 6px 12px; border-radius: 999px; font-size: .78rem; font-weight: 700; letter-spacing: .03em; white-space: nowrap; }
.badge--confirmada { background: #dcf6f2; color: #07675e; }
.badge--pendiente { background: #fff2d6; color: #7a5200; }
.badge--cancelada { background: #fde4e7; color: #a3192b; }

.list-enter-active, .list-leave-active { transition: all .35s ease; }
.list-enter-from, .list-leave-to { opacity: 0; transform: translateX(-20px); }

@media (max-width: 860px) {
  .item { grid-template-columns: 1fr auto; gap: 14px; }
  .item__route { grid-column: 1 / -1; max-width: 220px; }
  .item__actions { grid-column: 1 / -1; }
}
</style>
