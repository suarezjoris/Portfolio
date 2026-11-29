import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

let lenis: Lenis | null = null

/** Scroll fluide (Lenis) synchronisé avec ScrollTrigger sur le ticker GSAP. */
export function initSmoothScroll() {
  // Les polices changent la mise en page : on recalcule les déclencheurs une fois chargées.
  document.fonts.ready.then(() => ScrollTrigger.refresh())

  if (lenis || prefersReducedMotion()) return lenis

  lenis = new Lenis({ lerp: 0.1 })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((time) => lenis?.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)
  return lenis
}

export const getLenis = () => lenis

export { gsap, ScrollTrigger }
