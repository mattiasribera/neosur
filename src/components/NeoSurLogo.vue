<template>
  <svg class="logo" viewBox="0 0 220 64" role="img" aria-label="NeoSur Airlines">
    <!-- Four-point star: the Southern Cross -->
    <path class="logo__star" d="M24 6 L28 26 L46 30 L28 34 L24 54 L20 34 L2 30 L20 26 Z" />
    <text x="54" y="38" class="logo__word">
      <tspan>NEO</tspan><tspan class="logo__accent">SUR</tspan>
    </text>
    <text x="56" y="56" class="logo__sub">AIRLINES</text>
  </svg>
</template>

<style scoped>
.logo { display: block; height: 100%; width: auto; fill: var(--logo-ink, #fff); transition: fill .4s ease; }
.logo__word { font-family: 'Exo 2 Variable', sans-serif; font-size: 34px; font-weight: 700; letter-spacing: 1px; }
.logo__sub { font-family: 'Exo 2 Variable', sans-serif; font-size: 11px; font-weight: 600; letter-spacing: 7.5px; }
.logo__star, .logo__accent { fill: var(--accent); }
</style>
