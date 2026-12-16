import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Inertial smooth scrolling (disabled for users who prefer reduced motion).
// Lenis is driven by GSAP's ticker so ScrollTrigger and the scroll stay in sync.
export const lenis = reducedMotion
  ? null
  : new Lenis({ duration: 1.25, anchors: { offset: 0 }, autoRaf: false })

if (lenis) {
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((time) => lenis.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)
}

export function scrollToTarget(target, options = {}) {
  if (lenis) {
    lenis.scrollTo(target, { duration: 1.6, force: true, ...options })
  } else {
    const el = typeof target === 'string' ? document.querySelector(target) : target
    if (el) el.scrollIntoView()
    else if (typeof target === 'number') window.scrollTo(0, target)
  }
}

export function lockScroll(locked) {
  if (!lenis) return
  if (locked) lenis.stop()
  else lenis.start()
}
