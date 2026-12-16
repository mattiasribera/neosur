<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import NeoSurLogo from './NeoSurLogo.vue'
import MenuPanel from './MenuPanel.vue'
import { useLang } from '../composables/useLang'
import { headerTone } from '../composables/useTone'

const { lang, t, setLang } = useLang()
const menuOpen = ref(false)
const scrolled = ref(false)

const onScroll = () => {
  scrolled.value = window.scrollY > 40
}
onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }))
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
</script>

<template>
  <header class="header" :class="{ 'header--solid': scrolled, 'header--dark': headerTone === 'dark' }">
    <div class="header__lang" role="group" aria-label="Idioma / Language">
      <button
        v-for="code in ['es', 'en']"
        :key="code"
        type="button"
        class="header__lang-btn"
        :class="{ 'is-active': lang === code }"
        :aria-pressed="lang === code"
        @click="setLang(code)"
      >
        {{ code.toUpperCase() }}
      </button>
    </div>

    <RouterLink to="/" class="header__logo">
      <NeoSurLogo />
    </RouterLink>

    <button
      type="button"
      class="header__burger"
      :aria-label="menuOpen ? t.menu.close : t.menu.open"
      aria-controls="main-menu"
      :aria-expanded="menuOpen"
      @click="menuOpen = !menuOpen"
    >
      <span></span><span></span><span></span>
    </button>
  </header>

  <MenuPanel v-model:open="menuOpen" />
</template>

<style scoped>
.header {
  position: fixed;
  inset: 0 0 auto;
  z-index: 50;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  height: var(--header-h);
  padding: 0 clamp(20px, 7vw, 108px);
  transition: background-color .4s ease, height .4s ease;
}
.header::before {
  content: '';
  position: absolute;
  inset: 0 0 -30px;
  z-index: -1;
  background: linear-gradient(180deg, rgba(7, 17, 31, .7) 0%, rgba(7, 17, 31, 0) 100%);
  opacity: 0;
  transition: opacity .4s ease;
}
.header--solid { height: 84px; }
.header--solid::before { opacity: 1; }

/* Navy header over light backgrounds */
.header--dark::before { background: linear-gradient(180deg, rgba(255, 255, 255, .75) 0%, rgba(255, 255, 255, 0) 100%); }
.header--dark .header__lang-btn { color: var(--navy-soft); }
.header--dark .header__lang-btn.is-active { color: var(--navy); }
.header--dark .header__lang-btn + .header__lang-btn { border-left-color: var(--navy-soft); }
.header--dark .header__burger span { background: var(--navy); }
.header--dark .header__logo { --logo-ink: var(--navy); }

.header__lang { display: flex; align-items: center; }
.header__lang-btn {
  background: none;
  border: 0;
  color: rgba(255, 255, 255, .8);
  font: inherit;
  font-size: .95rem;
  letter-spacing: .05em;
  padding: 6px 8px;
  cursor: pointer;
}
.header__lang-btn + .header__lang-btn { border-left: 1px solid rgba(255, 255, 255, .6); }
.header__lang-btn.is-active { color: #fff; font-weight: 700; }

.header__logo { height: 54px; display: block; transition: height .4s ease; }
.header--solid .header__logo { height: 44px; }

.header__burger {
  justify-self: end;
  width: 48px;
  height: 48px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-end;
  gap: 7px;
  background: none;
  border: 0;
  cursor: pointer;
}
.header__burger span { display: block; height: 2px; background: #fff; transition: width .3s ease; }
.header__burger span:nth-child(1) { width: 40px; }
.header__burger span:nth-child(2) { width: 28px; }
.header__burger span:nth-child(3) { width: 40px; }
.header__burger:hover span { width: 40px; }

@media (max-width: 600px) {
  .header__logo { height: 42px; }
  .header__lang-btn { font-size: .85rem; padding: 6px 5px; }
}
</style>
