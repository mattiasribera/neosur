<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PageHeader from '../components/PageHeader.vue'
import StatusMessage from '../components/StatusMessage.vue'
import ReservationForm from '../components/ReservationForm.vue'
import { getDestinations } from '../services/destinations'
import { getReservation, createReservation, updateReservation } from '../services/reservations'
import { describeError } from '../services/http'
import { useLang } from '../composables/useLang'
import { useToast } from '../composables/useToast'

// Same view for /reservas/nueva (POST) and /reservas/:id/editar (PUT)
const route = useRoute()
const router = useRouter()
const { t } = useLang()
const toast = useToast()

const id = computed(() => route.params.id)
const editing = computed(() => !!id.value)

const destinations = ref([])
const initial = ref(null)
const loading = ref(true)
const loadError = ref('')
const saving = ref(false)
const saveError = ref('')
const serverErrors = ref({})

async function load() {
  loading.value = true
  loadError.value = ''
  try {
    const [dests, reservation] = await Promise.all([
      getDestinations(),
      editing.value ? getReservation(id.value) : Promise.resolve(null),
    ])
    destinations.value = dests
    // ?destino=3 preselects the destination chosen on /destinos
    initial.value = reservation ?? (route.query.destino ? { destinoId: Number(route.query.destino) } : {})
  } catch (e) {
    loadError.value = describeError(e, t.value).message
  } finally {
    loading.value = false
  }
}

async function save(data) {
  saving.value = true
  saveError.value = ''
  serverErrors.value = {}
  try {
    if (editing.value) {
      await updateReservation(id.value, { ...data, creadaEn: initial.value.creadaEn })
      toast.show(t.value.reservations.updated)
    } else {
      await createReservation(data)
      toast.show(t.value.reservations.created)
    }
    router.push({ name: 'reservations' })
  } catch (e) {
    const { message, fieldErrors } = describeError(e, t.value)
    saveError.value = message
    serverErrors.value = fieldErrors
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>

<template>
  <PageHeader
    image="servicios"
    :eyebrow="t.reservations.eyebrow"
    :title="editing ? t.form.editTitle : t.form.newTitle"
    :lead="t.form.lead"
  />

  <section class="page-body">
    <div class="container container--narrow">
      <RouterLink :to="{ name: 'reservations' }" class="back">← {{ t.common.back }}</RouterLink>

      <StatusMessage v-if="loading" type="loading" :message="t.common.loading" />
      <StatusMessage v-else-if="loadError" type="error" :message="loadError" :retry-label="t.common.retry" @retry="load" />

      <template v-else>
        <p v-if="saveError" class="save-error" role="alert">{{ saveError }}</p>
        <ReservationForm
          :initial="initial"
          :destinations="destinations"
          :saving="saving"
          :editing="editing"
          :server-errors="serverErrors"
          @submit="save"
          @cancel="router.push({ name: 'reservations' })"
        />
      </template>
    </div>
  </section>
</template>

<style scoped>
.back { display: inline-block; margin-bottom: 18px; color: var(--navy-soft); text-decoration: none; font-weight: 600; }
.back:hover { color: var(--navy); }
.save-error {
  margin: 0 0 16px;
  padding: 12px 16px;
  border-radius: 10px;
  background: #fdecee;
  color: #a3192b;
  font-weight: 600;
}
</style>
