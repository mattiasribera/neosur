<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import ScrollHint from '../components/ScrollHint.vue'
import { useLang } from '../composables/useLang'
import { headerTone } from '../composables/useTone'
import { scrollToTarget } from '../lib/smoothScroll'

gsap.registerPlugin(ScrollTrigger)

const { t } = useLang()
const chapters = computed(() => t.value.sections)

const root = ref(null)
const canvas = ref(null)
const loading = ref(true)
const progress = ref(0)

// Timeline length in "units"; each unit is one screen of scroll.
const TOTAL = 8
// Where each chapter is fully visible (menu anchors and the chapter indicator)
const anchors = { inicio: 0, destinos: 1.2, experiencia: 2.6, flota: 4.1, nosotros: 5.7, contacto: 7.2 }
const anchorList = Object.values(anchors)

const activeChapter = computed(() => {
  const at = progress.value * TOTAL
  let index = 0
  anchorList.forEach((a, i) => {
    if (at >= a - 0.45) index = i
  })
  return index
})

// Big figures count up while they come in: "40" → 0..40, "24/7" → 0..24 + "/7"
const counters = reactive({ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 })
const figure = (text, i) => {
  const match = /^(\d+)(.*)$/.exec(text)
  if (!match) return text
  return Math.round(Number(match[1]) * counters[i]) + match[2]
}

// Values animated by GSAP and read every frame by the 3D scene
const state = {
  cx: -17.6, cy: 2.7, cz: 7.6, lx: -2.4, ly: 1.4, lz: -3.6,
  px: 0, py: 0, pz: 0, rx: 0, ry: 0, rz: 0,
  ground: 1, clouds: 0, speed: 0, bob: 0,
}

let scene = null
let ctx = null
let visibility = null

function buildTimeline() {
  const ch = (i) => `.chapter-${i}`
  gsap.set('.chapter:not(.chapter-0)', { autoAlpha: 0 })
  gsap.set('.chapter:not(.chapter-0) .line > span', { yPercent: 115 })
  gsap.set('.chapter:not(.chapter-0) .chapter__label', { '--line': 0 })
  gsap.set(['.bg-sky', '.bg-dusk', '.veil', '.sun'], { autoAlpha: 0 })

  const tl = gsap.timeline({
    defaults: { ease: 'power1.inOut' },
    scrollTrigger: {
      trigger: root.value,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1.2,
      onUpdate: (self) => {
        progress.value = self.progress
        headerTone.value = self.progress > 0.84 ? 'light' : 'dark'
      },
      onLeave: () => (headerTone.value = 'light'),
    },
  })

  // Text lines slide up from behind a mask; the label line draws itself
  const textIn = (i, at) => {
    tl.set(ch(i), { autoAlpha: 1 }, at)
    tl.to(`${ch(i)} .line > span`, { yPercent: 0, duration: 0.4, stagger: 0.07, ease: 'power3.out' }, at)
    tl.to(`${ch(i)} .chapter__label`, { '--line': 1, duration: 0.5, ease: 'power2.inOut' }, at)
    tl.to(counters, { [i]: 1, duration: 0.55, ease: 'power2.out' }, at + 0.05)
  }
  const textOut = (i, at) => {
    tl.to(`${ch(i)} .line > span`, { yPercent: -115, duration: 0.3, stagger: 0.04, ease: 'power2.in' }, at)
    tl.to(`${ch(i)} .chapter__label`, { '--line': 0, duration: 0.3 }, at)
    tl.set(ch(i), { autoAlpha: 0 }, at + 0.45)
  }

  // 0 → 1.2 · Hangar → top view (40 destinations)
  tl.to('.chapter-0', { autoAlpha: 0, y: -60, duration: 0.35, ease: 'power2.in' }, 0.12)
  tl.to('.stage__hint', { autoAlpha: 0, duration: 0.2 }, 0.05)
  tl.to(state, { cx: 0, cy: 26, cz: 0.6, lx: -3.2, ly: 0, lz: 0, duration: 1.1 }, 0)
  tl.to(state, { ry: Math.PI * 0.18, duration: 1.6, ease: 'none' }, 0.2)
  textIn(1, 0.8)

  // 1.6 → 2.6 · Close-up of the wing (15 years)
  textOut(1, 1.6)
  tl.to(state, { cx: -1.4, cy: 3.4, cz: -4.4, lx: -4.2, ly: 1.5, lz: 1.6, ry: 0, duration: 1 }, 1.6)
  textIn(2, 2.2)

  // 3.0 → 4.1 · Take-off into the sky (fleet)
  textOut(2, 3.0)
  tl.to('.bg-sky', { autoAlpha: 1, duration: 0.6 }, 3.1)
  tl.to(state, { ground: 0, duration: 0.4 }, 3.0)
  // The plane keeps climbing until the veil covers it, so it never freezes on screen
  tl.to(state, { cx: -14, cy: 1, cz: -6, lx: 0, ly: 4, lz: 12, duration: 1.8, ease: 'sine.inOut' }, 3.0)
  tl.to(state, { pz: 30, py: 9, rx: -0.22, duration: 1.8, ease: 'power1.in' }, 3.0)
  tl.to(state, { clouds: 0.55, speed: 0.4, duration: 0.8 }, 3.3)
  textIn(3, 3.65)

  // 4.5 → 5.7 · Through the clouds, the plane comes at us (100%)
  textOut(3, 4.5)
  tl.to('.veil', { autoAlpha: 1, duration: 0.3 }, 4.5)
  tl.set(state, { px: 0, py: 0, pz: -45, rx: 0, ry: 0, rz: 0, cx: 0, cy: 1.4, cz: 15, lx: 3.6, ly: 0.8, lz: 0 }, 4.8)
  tl.to('.veil', { autoAlpha: 0, duration: 0.4 }, 4.85)
  tl.to(state, { pz: 0, bob: 1, speed: 1, clouds: 0.75, duration: 1, ease: 'power2.out' }, 4.85)
  textIn(4, 5.25)

  // 6.1 → 7.2 · Banking away into the sunset (24/7)
  textOut(4, 6.1)
  tl.to('.bg-dusk', { autoAlpha: 1, duration: 0.8 }, 6.1)
  tl.to('.sun', { autoAlpha: 1, yPercent: -18, duration: 1.1 }, 6.2)
  // Drifts away until the very end of the scroll instead of stopping and holding
  tl.to(state, { rz: -0.6, ry: -0.5, px: 14, py: 5, pz: 6, clouds: 0.25, duration: 1.9, ease: 'power1.in' }, 6.1)
  tl.to(state, { cx: -3, cy: 0.5, lx: 2, ly: 2, duration: 1.9, ease: 'sine.inOut' }, 6.1)
  textIn(5, 6.75)
}

const goTo = (id) => scrollToTarget(`#${id}`)

onMounted(async () => {
  headerTone.value = 'dark'
  // The custom progress line replaces the browser scrollbar on this page
  document.documentElement.classList.add('no-scrollbar')
  ctx = gsap.context(buildTimeline, root.value)

  // Load Three.js only on the client, after the text is already on screen
  const { createPlaneScene } = await import('../three/planeScene.js')
  const interactive = window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches
  scene = createPlaneScene(canvas.value, state, { interactive })
  scene.ready.then(() => (loading.value = false))

  // Stop rendering when the 3D stage is off screen (e.g. at the footer)
  visibility = new IntersectionObserver(([entry]) => scene?.setRunning(entry.isIntersecting))
  visibility.observe(root.value)
})

onBeforeUnmount(() => {
  document.documentElement.classList.remove('no-scrollbar')
  ctx?.revert()
  visibility?.disconnect()
  scene?.dispose()
  headerTone.value = 'light'
})
</script>

<template>
  <div ref="root" class="immersive" :style="{ height: `${TOTAL * 100 + 100}svh` }">
    <!-- Anchors so the menu can jump to each chapter -->
    <span v-for="(at, id) in anchors" :id="id" :key="id" class="anchor" :style="{ top: `${at * 100}svh` }"></span>

    <div class="stage" :class="{ 'stage--dusk': activeChapter === 5 }">
      <div class="bg bg-studio" aria-hidden="true"></div>
      <div class="bg bg-sky" aria-hidden="true"></div>
      <div class="bg bg-dusk" aria-hidden="true"></div>
      <div class="sun" aria-hidden="true"></div>

      <canvas ref="canvas" class="stage__canvas" aria-hidden="true"></canvas>
      <div class="veil" aria-hidden="true"></div>
      <div class="vignette" aria-hidden="true"></div>
      <div class="grain" aria-hidden="true"></div>

      <p v-if="loading" class="stage__loading" role="status">{{ t.common.loading }}</p>

      <!-- Chapter 0: hero -->
      <div class="chapter chapter-0 chapter--hero">
        <h1 class="hero__title">{{ t.hero.title }}</h1>
        <p class="hero__subtitle">{{ t.hero.subtitle }}</p>
        <RouterLink :to="{ name: 'destinations' }" class="btn btn--primary hero__cta">{{ t.hero.cta }} →</RouterLink>
      </div>

      <!-- Chapters 1..5 -->
      <section
        v-for="(c, i) in chapters"
        :key="c.id"
        class="chapter"
        :class="[`chapter-${i + 1}`, `chapter--${c.align}`, { 'chapter--light': i === chapters.length - 1 }]"
        :aria-labelledby="`${c.id}-title`"
      >
        <p class="chapter__label">{{ c.label }}</p>
        <h2 :id="`${c.id}-title`" class="chapter__title">
          <span class="sr-only">{{ c.pre }} {{ c.big }} {{ c.post }}</span>
          <span class="line chapter__pre" aria-hidden="true"><span>{{ c.pre }}</span></span>
          <span class="line chapter__big" aria-hidden="true"><span>{{ figure(c.big, i + 1) }}</span></span>
          <span class="line chapter__post" aria-hidden="true"><span>{{ c.post }}</span></span>
        </h2>
      </section>

      <!-- Chapter indicator: 01 / 05 -->
      <nav class="indicator" :aria-label="t.menu.title">
        <span class="indicator__count" aria-hidden="true">
          <span class="indicator__current">{{ String(activeChapter).padStart(2, '0') }}</span>
          <span class="indicator__total">/ {{ String(chapters.length).padStart(2, '0') }}</span>
        </span>
        <ul class="indicator__dots">
          <li v-for="(c, i) in chapters" :key="c.id">
            <button
              type="button"
              :class="{ 'is-active': activeChapter === i + 1 }"
              :aria-label="c.label"
              :aria-current="activeChapter === i + 1 ? 'step' : undefined"
              @click="goTo(c.id)"
            ></button>
          </li>
        </ul>
      </nav>
      <div class="progress" aria-hidden="true"><span :style="{ transform: `scaleY(${progress})` }"></span></div>

      <ScrollHint target="#destinos" :label="t.hero.scroll" class="stage__hint" />
    </div>
  </div>
</template>

<style scoped>
.immersive { position: relative; }
.anchor { position: absolute; left: 0; width: 1px; height: 1px; }

.stage {
  --ink: var(--navy);
  --ink-soft: var(--navy-soft);
  position: sticky;
  top: 0;
  height: 100svh;
  overflow: hidden;
  isolation: isolate;
}
.stage--dusk { --ink: #fff; --ink-soft: rgba(255, 255, 255, .75); }

.bg { position: absolute; inset: 0; z-index: -3; }
.bg-studio { background: radial-gradient(ellipse at 55% 42%, #ffffff 0%, #eef1f5 42%, #c9d1db 100%); }
.bg-sky { background: linear-gradient(180deg, #2f6fbe 0%, #7fb2e3 45%, #e3eef8 100%); }
.bg-dusk { background: linear-gradient(180deg, #07111f 0%, #1c3260 40%, #b8605a 80%, #f2a865 100%); }
.sun {
  position: absolute;
  z-index: -3;
  left: 62%;
  top: 72%;
  width: 46vmax;
  height: 46vmax;
  translate: -50% -50%;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 236, 190, .95) 0%, rgba(255, 180, 110, .55) 18%, rgba(255, 140, 90, 0) 62%);
}

.stage__canvas { position: absolute; inset: 0; width: 100%; height: 100%; z-index: -2; opacity: 0; }
.veil { position: absolute; inset: 0; z-index: -1; background: #f4f8fc; pointer-events: none; }

/* Cinematic finish: soft vignette and a hint of film grain */
.vignette {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(ellipse at center, rgba(0, 0, 0, 0) 55%, rgba(7, 17, 31, .22) 100%);
}
.grain {
  position: absolute;
  inset: -50%;
  pointer-events: none;
  opacity: .07;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  animation: grain 1s steps(6) infinite;
}
@keyframes grain {
  0% { transform: translate(0, 0); }
  20% { transform: translate(-3%, 2%); }
  40% { transform: translate(2%, -3%); }
  60% { transform: translate(-2%, -1%); }
  80% { transform: translate(3%, 3%); }
  100% { transform: translate(0, 0); }
}

.stage__loading {
  position: absolute;
  right: 24px;
  bottom: 20px;
  margin: 0;
  font-size: .85rem;
  color: var(--navy-soft);
}
.stage__hint { color: var(--navy); }

/* ---------- Text chapters ---------- */
.chapter {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: calc(var(--header-h) + 10px) clamp(20px, 9vw, 130px) 80px;
  color: var(--navy);
  pointer-events: none;
}
.chapter--right { align-items: flex-end; text-align: right; }
.chapter--light { color: #fff; }

/* Masked lines: the inner span slides in from below */
.line { display: block; overflow: hidden; padding-bottom: .06em; }
.line > span { display: inline-block; will-change: transform; }

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.chapter--hero { justify-content: flex-end; padding-bottom: 18vh; }
.hero__title {
  margin: 0;
  max-width: 13ch;
  font-size: clamp(2.6rem, 6.2vw, 5.4rem);
  font-weight: 200;
  line-height: 1.02;
  animation: rise 1.2s cubic-bezier(.2, .7, .2, 1) both;
}
.hero__subtitle {
  margin: 20px 0 0;
  padding-left: 16px;
  border-left: 2px solid var(--accent);
  font-size: clamp(1rem, 1.5vw, 1.2rem);
  color: var(--navy-soft);
  animation: rise 1.2s .3s cubic-bezier(.2, .7, .2, 1) both;
}
.hero__cta {
  align-self: flex-start;
  margin-top: 28px;
  pointer-events: auto;
  animation: rise 1.2s .5s cubic-bezier(.2, .7, .2, 1) both;
}
@keyframes rise { from { opacity: 0; transform: translateY(40px); } }

.chapter__label {
  --line: 1;
  position: relative;
  margin: 0 0 14px;
  font-size: .78rem;
  font-weight: 700;
  letter-spacing: .14em;
  text-transform: uppercase;
}
.chapter__label::before {
  content: '';
  position: absolute;
  top: 50%;
  width: 100vw;
  height: 1px;
  background: currentColor;
  transform: scaleX(var(--line));
}
.chapter--left .chapter__label::before { right: calc(100% + 18px); transform-origin: right; }
.chapter--right .chapter__label::before { left: calc(100% + 18px); transform-origin: left; }

.chapter__title { margin: 0; font-weight: 300; }
.chapter__pre, .chapter__post { font-size: clamp(1.4rem, 2.6vw, 2.2rem); line-height: 1.15; }
.chapter__big {
  font-size: clamp(7rem, 19vw, 17rem);
  font-weight: 100;
  line-height: .95;
  letter-spacing: -.03em;
  margin: 4px 0 6px -.04em;
  font-variant-numeric: tabular-nums;
}

/* ---------- Chapter indicator and progress ---------- */
.indicator {
  position: absolute;
  left: clamp(20px, 9vw, 130px);
  bottom: 30px;
  display: flex;
  align-items: center;
  gap: 22px;
  color: var(--ink);
  transition: color .5s ease;
}
.indicator__count { font-variant-numeric: tabular-nums; letter-spacing: .08em; }
.indicator__current { font-size: 1.3rem; font-weight: 600; }
.indicator__total { font-size: .8rem; color: var(--ink-soft); margin-left: 4px; }
.indicator__dots { display: flex; gap: 6px; list-style: none; margin: 0; padding: 0; }
.indicator__dots button {
  display: block;
  width: 26px;
  height: 24px;
  padding: 0;
  border: 0;
  background: linear-gradient(currentColor, currentColor) center / 100% 2px no-repeat;
  color: var(--ink);
  opacity: .35;
  cursor: pointer;
  transition: width .4s ease, opacity .4s ease, color .4s ease;
}
.indicator__dots button:hover { opacity: .8; }
.indicator__dots button.is-active { width: 48px; opacity: 1; color: var(--accent); }

.progress {
  position: absolute;
  right: 0;
  top: 0;
  width: 3px;
  height: 100%;
  background: rgba(11, 26, 51, .08);
}
.progress span {
  display: block;
  height: 100%;
  background: var(--accent);
  transform-origin: top;
}

@media (max-width: 700px) {
  .chapter, .chapter--hero { justify-content: flex-start; padding-top: calc(var(--header-h) + 4vh); }
  .indicator { bottom: 22px; }
  .stage__hint { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .grain { display: none; }
}
</style>
