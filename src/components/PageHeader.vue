<script setup>
import BackgroundImage from './BackgroundImage.vue'

// Banner at the top of inner pages: background photo, eyebrow, title and lead.
defineProps({
  image: { type: String, required: true },
  eyebrow: { type: String, default: '' },
  title: { type: String, required: true },
  lead: { type: String, default: '' },
})
</script>

<template>
  <header class="page-header">
    <BackgroundImage :name="image" overlay="left" eager />
    <div class="page-header__content">
      <p v-if="eyebrow" class="page-header__eyebrow">{{ eyebrow }}</p>
      <h1 class="page-header__title">{{ title }}</h1>
      <p v-if="lead" class="page-header__lead">{{ lead }}</p>
      <slot />
    </div>
  </header>
</template>

<style scoped>
.page-header {
  position: relative;
  isolation: isolate;
  min-height: 46svh;
  display: flex;
  align-items: flex-end;
  padding: calc(var(--header-h) + 30px) clamp(20px, 9vw, 130px) 48px;
  color: #fff;
}
.page-header__content { max-width: 720px; }
.page-header__eyebrow {
  margin: 0 0 10px;
  font-size: .78rem;
  font-weight: 700;
  letter-spacing: .14em;
  text-transform: uppercase;
  color: var(--accent);
}
.page-header__title { margin: 0; font-size: clamp(2.2rem, 5vw, 4rem); font-weight: 200; line-height: 1.05; }
.page-header__lead { margin: 14px 0 0; font-size: 1.05rem; color: rgba(255, 255, 255, .88); }
</style>
