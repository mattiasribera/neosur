<script setup>
import BackgroundImage from '../components/BackgroundImage.vue'
import { useLang } from '../composables/useLang'

const { t } = useLang()
</script>

<template>
  <section class="nf">
    <BackgroundImage name="nosotros" overlay="bottom" eager />
    <p class="nf__code">404</p>
    <h1>{{ t.notFound.title }}</h1>
    <RouterLink to="/" class="nf__back">{{ t.notFound.back }}</RouterLink>
  </section>
</template>

<style scoped>
.nf {
  position: relative;
  isolation: isolate;
  min-height: 100svh;
  display: grid;
  place-content: center;
  text-align: center;
  color: #fff;
  padding: 20px;
}
.nf__code { margin: 0; font-size: clamp(7rem, 22vw, 16rem); font-weight: 100; line-height: 1; }
h1 { margin: 0 0 28px; font-weight: 300; }
.nf__back {
  justify-self: center;
  color: var(--navy);
  background: #fff;
  padding: 12px 26px;
  border-radius: 999px;
  text-decoration: none;
  font-weight: 600;
}
</style>
