<script setup>
import { ref } from 'vue'
import NeoSurLogo from './NeoSurLogo.vue'
import { useLang } from '../composables/useLang'
import { imageCredits } from '../i18n/messages'

const { t } = useLang()
const showCredits = ref(false)
const year = new Date().getFullYear()

const socials = [
  { name: 'Instagram', href: 'https://instagram.com', path: 'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Zm5.25-3.25a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z' },
  { name: 'Facebook', href: 'https://facebook.com', path: 'M14 8V6.5c0-.8.2-1.5 1.5-1.5H17V2h-2.6C11.6 2 11 3.8 11 6v2H9v3h2v11h3V11h2.6l.4-3h-3Z' },
  { name: 'LinkedIn', href: 'https://linkedin.com', path: 'M4 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm-1.7 6h3.4v12H2.3V9Zm6 0h3.2v1.7h.1c.5-.9 1.6-1.9 3.4-1.9 3.6 0 4.3 2.4 4.3 5.4V21h-3.4v-5.9c0-1.4 0-3.2-2-3.2s-2.2 1.5-2.2 3.1v6H8.3V9Z' },
]
</script>

<template>
  <footer class="footer snap">
    <RouterLink to="/#inicio" class="footer__top" :aria-label="t.footer.top">
      <svg viewBox="0 0 40 20" width="40" height="20" aria-hidden="true">
        <polyline points="1,19 20,1 39,19" fill="none" stroke="currentColor" stroke-width="1.6" />
      </svg>
    </RouterLink>

    <div class="footer__inner">
      <div class="footer__brand">
        <div class="footer__logo"><NeoSurLogo /></div>
        <p>{{ t.footer.tagline }}</p>
      </div>

      <nav v-for="col in t.footer.columns" :key="col.title" class="footer__col" :aria-label="col.title">
        <h2>{{ col.title }}</h2>
        <ul>
          <li v-for="link in col.links" :key="link.label">
            <RouterLink v-if="link.to" :to="link.to">{{ link.label }}</RouterLink>
            <span v-else class="footer__text">{{ link.label }}</span>
          </li>
        </ul>
      </nav>

      <div class="footer__col">
        <h2>{{ t.footer.follow }}</h2>
        <ul class="footer__social">
          <li v-for="s in socials" :key="s.name">
            <a :href="s.href" target="_blank" rel="noopener" :aria-label="s.name">
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path :d="s.path" fill="currentColor" /></svg>
            </a>
          </li>
        </ul>
      </div>
    </div>

    <div class="footer__bottom">
      <p>© {{ year }} NeoSur Airlines · {{ t.footer.disclaimer }}</p>
      <button type="button" class="footer__credits-btn" :aria-expanded="showCredits" @click="showCredits = !showCredits">
        {{ t.footer.credits }}
      </button>
    </div>
    <ul v-if="showCredits" class="footer__credits">
      <li v-for="c in imageCredits" :key="c.name">
        <a :href="c.source" target="_blank" rel="noopener">{{ c.name }}</a> — {{ c.author }} ({{ c.license }})
      </li>
    </ul>
  </footer>
</template>

<style scoped>
.footer {
  position: relative;
  background: var(--navy-deep);
  color: rgba(255, 255, 255, .82);
  padding: 90px clamp(20px, 9vw, 130px) 36px;
}
.footer__top {
  position: absolute;
  top: 34px;
  right: clamp(20px, 9vw, 130px);
  color: #fff;
  padding: 8px;
  transition: transform .3s ease;
}
.footer__top:hover { transform: translateY(-4px); }

.footer__inner {
  display: grid;
  grid-template-columns: 1.4fr repeat(4, 1fr);
  gap: 40px;
  padding-top: 30px;
}
.footer__logo { height: 50px; margin-bottom: 16px; }
.footer__brand p { margin: 0; font-size: .9rem; max-width: 26ch; line-height: 1.5; }

.footer__col h2 {
  margin: 0 0 16px;
  font-size: .82rem;
  font-weight: 700;
  letter-spacing: .12em;
  text-transform: uppercase;
  color: #fff;
}
.footer__col ul { list-style: none; margin: 0; padding: 0; }
.footer__col li { margin-bottom: 10px; }
.footer__col a {
  color: rgba(255, 255, 255, .82);
  text-decoration: none;
  font-size: .85rem;
  text-transform: uppercase;
  letter-spacing: .04em;
}
.footer__col a:hover { color: var(--accent); }
.footer__text { font-size: .85rem; text-transform: uppercase; letter-spacing: .04em; color: rgba(255, 255, 255, .6); }
.footer__col::after { content: ''; display: block; width: 26px; height: 1px; background: rgba(255, 255, 255, .5); margin-top: 18px; }

.footer__social { display: flex; gap: 14px; }
.footer__social a { display: grid; place-items: center; width: 36px; height: 36px; border: 1px solid rgba(255, 255, 255, .35); border-radius: 50%; }

.footer__bottom {
  margin-top: 60px;
  padding-top: 22px;
  border-top: 1px solid rgba(255, 255, 255, .15);
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  font-size: .8rem;
}
.footer__bottom p { margin: 0; }
.footer__credits-btn { background: none; border: 0; color: inherit; font: inherit; text-decoration: underline; cursor: pointer; padding: 0; }
.footer__credits { margin: 14px 0 0; padding-left: 18px; font-size: .78rem; line-height: 1.7; }
.footer__credits a { color: var(--accent); }

@media (max-width: 600px) {
  .footer__top { top: auto; bottom: 28px; }
}

@media (max-width: 900px) {
  .footer__inner { grid-template-columns: 1fr 1fr; }
  .footer__brand { grid-column: 1 / -1; }
}
</style>
