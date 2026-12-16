<script setup>
import { useLang } from '../composables/useLang'

defineProps({
  destination: { type: Object, required: true },
})
const { t } = useLang()
</script>

<template>
  <article class="dest">
    <div class="dest__route" aria-hidden="true">
      <span>VVI</span>
      <svg viewBox="0 0 120 20" preserveAspectRatio="none">
        <path d="M2 16 Q60 -8 118 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="3 4" />
      </svg>
      <span>{{ destination.codigo }}</span>
    </div>

    <span class="dest__code" :data-code="destination.codigo" aria-hidden="true"></span>
    <h2 class="dest__city">{{ destination.ciudad }}</h2>
    <p class="dest__country">{{ destination.pais }} · {{ destination.region }}</p>

    <dl class="dest__meta">
      <div>
        <dt>{{ t.destinations.duration }}</dt>
        <dd>{{ destination.duracion }}</dd>
      </div>
      <div>
        <dt>{{ t.common.from }}</dt>
        <dd class="dest__price">US$ {{ destination.precio }}</dd>
      </div>
    </dl>

    <RouterLink
      :to="{ name: 'reservation-new', query: { destino: destination.id } }"
      class="btn btn--primary dest__cta"
      :aria-label="`${t.destinations.book}: ${destination.ciudad}`"
    >
      {{ t.destinations.book }}
    </RouterLink>
  </article>
</template>

<style scoped>
.dest {
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  padding: 22px 22px 20px;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 10px 30px rgba(11, 26, 51, .07);
  transition: transform .35s ease, box-shadow .35s ease;
}
.dest:hover { transform: translateY(-6px); box-shadow: 0 22px 46px rgba(11, 26, 51, .14); }

.dest__route { display: flex; align-items: center; gap: 8px; font-size: .75rem; font-weight: 700; letter-spacing: .1em; color: var(--navy-soft); }
.dest__route svg { flex: 1; height: 20px; color: var(--accent); }

.dest__code {
  position: absolute;
  right: -8px;
  bottom: 52px;
  margin: 0;
  font-size: 6.5rem;
  font-weight: 100;
  line-height: 1;
  color: rgba(11, 26, 51, .06);
  pointer-events: none;
}
/* Decorative watermark drawn with CSS so it is not read as text content */
.dest__code::after { content: attr(data-code); }
.dest__city { margin: 22px 0 2px; font-size: 1.6rem; font-weight: 300; }
.dest__country { margin: 0; color: var(--navy-soft); font-size: .9rem; }

.dest__meta { display: flex; gap: 26px; margin: 20px 0 22px; }
.dest__meta dt { font-size: .72rem; text-transform: uppercase; letter-spacing: .1em; color: var(--navy-soft); }
.dest__meta dd { margin: 4px 0 0; font-weight: 600; }
.dest__price { color: #0b7d73; }

.dest__cta { margin-top: auto; align-self: flex-start; }
</style>
