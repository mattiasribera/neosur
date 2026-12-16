<script setup>
import AppHeader from './components/AppHeader.vue'
import AppFooter from './components/AppFooter.vue'
import ToastHost from './components/ToastHost.vue'
import { useLang } from './composables/useLang'

const { t } = useLang()
</script>

<template>
  <a href="#main" class="skip-link">{{ t.skip }}</a>
  <AppHeader />
  <main id="main">
    <RouterView />
  </main>
  <AppFooter />
  <ToastHost />
</template>
