<script setup>
import { ref, watch, nextTick, onBeforeUnmount } from 'vue'
import { useLang } from '../composables/useLang'
import { lockScroll } from '../lib/smoothScroll'

const open = defineModel('open', { type: Boolean, default: false })
const { t } = useLang()
const closeBtn = ref(null)

const close = () => {
  open.value = false
}
const onKey = (e) => {
  if (e.key === 'Escape') close()
}

// Lock page scroll and move focus into the panel while it is open.
watch(open, async (isOpen) => {
  document.body.style.overflow = isOpen ? 'hidden' : ''
  lockScroll(isOpen)
  if (isOpen) {
    window.addEventListener('keydown', onKey)
    await nextTick()
    closeBtn.value?.focus()
  } else {
    window.removeEventListener('keydown', onKey)
  }
})
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <Transition name="fade">
    <div v-if="open" class="backdrop" @click="close"></div>
  </Transition>

  <Transition name="slide">
    <nav v-if="open" id="main-menu" class="panel" :aria-label="t.menu.title">
      <button ref="closeBtn" type="button" class="panel__close" :aria-label="t.menu.close" @click="close">
        <span></span><span></span>
      </button>

      <ul class="panel__list">
        <li v-for="(item, i) in t.nav" :key="item.to" :style="{ '--i': i }" :class="{ 'panel__item--page': item.page }">
          <RouterLink :to="item.to" class="panel__link" @click="close">{{ item.label }}</RouterLink>
        </li>
      </ul>
    </nav>
  </Transition>
</template>

<style scoped>
.backdrop {
  position: fixed;
  inset: 0;
  z-index: 60;
  background: rgba(11, 26, 51, .55);
}

.panel {
  position: fixed;
  inset: 0 0 0 auto;
  z-index: 70;
  width: min(440px, 100%);
  background: var(--paper);
  padding: 36px clamp(28px, 5vw, 56px);
  display: flex;
  flex-direction: column;
}

.panel__close {
  align-self: flex-end;
  position: relative;
  width: 44px;
  height: 44px;
  background: none;
  border: 0;
  cursor: pointer;
}
.panel__close span {
  position: absolute;
  left: 6px;
  top: 21px;
  width: 32px;
  height: 2px;
  background: var(--navy);
  transform: rotate(45deg);
}
.panel__close span + span { transform: rotate(-45deg); }

.panel__list {
  list-style: none;
  margin: 8vh 0 0;
  padding: 0;
  text-align: right;
}
.panel__list li {
  opacity: 0;
  transform: translateX(30px);
  animation: item-in .5s ease forwards;
  animation-delay: calc(var(--i) * 60ms + 150ms);
}
.panel__link {
  display: inline-block;
  padding: 10px 0;
  font-size: clamp(1.5rem, 3.2vw, 1.9rem);
  font-weight: 300;
  color: var(--navy-soft);
  text-decoration: none;
  position: relative;
  transition: color .3s ease;
}
.panel__link::after {
  content: '';
  position: absolute;
  right: 0;
  bottom: 4px;
  width: 0;
  height: 1px;
  background: var(--navy);
  transition: width .35s ease;
}
.panel__link:hover, .panel__link:focus-visible { color: var(--navy); }
.panel__link:hover::after, .panel__link:focus-visible::after { width: calc(100% + 20px); }

/* Links to the app pages (booking) stand out from the section anchors */
.panel__item--page .panel__link { color: #0b7d73; font-weight: 400; }
.panel__list li:not(.panel__item--page) + .panel__item--page { margin-top: 18px; padding-top: 18px; border-top: 1px solid #d6dde6; }

@keyframes item-in { to { opacity: 1; transform: none; } }

.fade-enter-active, .fade-leave-active { transition: opacity .4s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
.slide-enter-active, .slide-leave-active { transition: transform .5s cubic-bezier(.7, 0, .2, 1); }
.slide-enter-from, .slide-leave-to { transform: translateX(100%); }
</style>
