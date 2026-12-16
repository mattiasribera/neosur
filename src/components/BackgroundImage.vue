<script setup>
// Full-bleed responsive background photo with a dark overlay for text contrast.
defineProps({
  name: { type: String, required: true }, // file name in /public/img (without extension)
  eager: { type: Boolean, default: false },
  overlay: { type: String, default: 'left' }, // 'left' | 'right' | 'bottom'
})
</script>

<template>
  <div class="bg" :class="`bg--${overlay}`" aria-hidden="true">
    <img
      :src="`/img/${name}.webp`"
      :srcset="`/img/${name}-sm.webp 960w, /img/${name}.webp 1920w`"
      sizes="100vw"
      alt=""
      width="1920"
      height="1280"
      :loading="eager ? 'eager' : 'lazy'"
      :fetchpriority="eager ? 'high' : 'auto'"
      decoding="async"
    />
  </div>
</template>

<style scoped>
.bg { position: absolute; inset: 0; overflow: hidden; z-index: -1; background: var(--navy); }
.bg img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scale(1.08);
  transition: transform 6s ease-out;
}
/* Slow "Ken Burns" zoom when the parent section is visible */
:global(.is-visible) > .bg img,
:global(.is-visible) .bg img { transform: scale(1); }

.bg::after { content: ''; position: absolute; inset: 0; }
.bg--left::after { background: linear-gradient(90deg, rgba(11, 26, 51, .78) 0%, rgba(11, 26, 51, .35) 55%, rgba(11, 26, 51, .15) 100%); }
.bg--right::after { background: linear-gradient(270deg, rgba(11, 26, 51, .78) 0%, rgba(11, 26, 51, .35) 55%, rgba(11, 26, 51, .15) 100%); }
.bg--bottom::after { background: linear-gradient(0deg, rgba(11, 26, 51, .85) 0%, rgba(11, 26, 51, .25) 55%, rgba(11, 26, 51, .35) 100%); }

@media (max-width: 700px) {
  .bg--left::after, .bg--right::after { background: rgba(11, 26, 51, .55); }
}
</style>
