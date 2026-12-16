<script setup>
import { ref, computed, onMounted } from 'vue'
import PageHeader from '../components/PageHeader.vue'
import StatusMessage from '../components/StatusMessage.vue'
import DestinationCard from '../components/DestinationCard.vue'
import { getDestinations } from '../services/destinations'
import { describeError } from '../services/http'
import { useLang } from '../composables/useLang'

const { t } = useLang()
const destinations = ref([])
const loading = ref(true)
const error = ref('')
const region = ref('all')

const regions = computed(() => [...new Set(destinations.value.map((d) => d.region))])
const visible = computed(() =>
  region.value === 'all' ? destinations.value : destinations.value.filter((d) => d.region === region.value),
)

async function load() {
  loading.value = true
  error.value = ''
  try {
    destinations.value = await getDestinations()
  } catch (e) {
    error.value = describeError(e, t.value).message
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <PageHeader image="ventajas" :eyebrow="t.destinations.eyebrow" :title="t.destinations.title" :lead="t.destinations.lead" />

  <section class="page-body">
    <div class="container">
      <StatusMessage v-if="loading" type="loading" :message="t.common.loading" />
      <StatusMessage v-else-if="error" type="error" :message="error" :retry-label="t.common.retry" @retry="load" />
      <StatusMessage v-else-if="!destinations.length" type="empty" :message="t.destinations.empty" />

      <template v-else>
        <div class="filters" role="group" :aria-label="t.destinations.eyebrow">
          <button
            v-for="r in ['all', ...regions]"
            :key="r"
            type="button"
            class="chip"
            :class="{ 'is-active': region === r }"
            :aria-pressed="region === r"
            @click="region = r"
          >
            {{ r === 'all' ? t.destinations.all : r }}
          </button>
        </div>

        <TransitionGroup name="list" tag="div" class="grid">
          <DestinationCard v-for="d in visible" :key="d.id" :destination="d" />
        </TransitionGroup>
      </template>
    </div>
  </section>
</template>

<style scoped>
.filters { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 26px; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 22px; }
.list-enter-active, .list-leave-active { transition: all .35s ease; }
.list-enter-from, .list-leave-to { opacity: 0; transform: translateY(14px); }
.list-leave-active { position: absolute; }
</style>
