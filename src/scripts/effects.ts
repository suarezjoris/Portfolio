import { gsap, ScrollTrigger, prefersReducedMotion } from './smooth'

/**
 * Effets communs à toutes les pages :
 * - [data-line]  : trait de lumière qui se trace à l'entrée ;
 * - [data-light] : phrase dont les mots (.w) s'allument au scroll ;
 * - [data-rise]  : éléments qui montent en fondu, par lots ;
 * - le viseur qui suit la souris.
 */
export function initEffects() {
  if (prefersReducedMotion()) return

  gsap.utils.toArray<HTMLElement>('[data-line]').forEach((line) =>
    gsap.fromTo(
      line,
      { scaleX: 0 },
      { scaleX: 1, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: line, start: 'top 92%' } },
    ),
  )

  gsap.utils.toArray<HTMLElement>('[data-light]').forEach((block) =>
    gsap.fromTo(
      block.querySelectorAll('.w'),
      { color: '#33363d', textShadow: '0 0 0 rgba(200, 220, 255, 0)' },
      {
        color: '#E8ECF2',
        textShadow: '0 0 22px rgba(200, 220, 255, 0.35)',
        stagger: 0.1,
        ease: 'none',
        scrollTrigger: { trigger: block, start: 'top 82%', end: 'bottom 50%', scrub: true },
      },
    ),
  )

  const rise = gsap.utils.toArray<HTMLElement>('[data-rise]')
  if (rise.length) {
    gsap.set(rise, { opacity: 0, y: 24 })
    ScrollTrigger.batch(rise, {
      start: 'top 92%',
      onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, stagger: 0.07, duration: 0.8, ease: 'power3.out' }),
    })
  }

  const cross = document.querySelector<HTMLElement>('[data-cross]')
  const label = cross?.querySelector<HTMLElement>('[data-cross-label]')
  if (cross && window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener(
      'pointermove',
      (event) => {
        cross.style.setProperty('--x', `${event.clientX}px`)
        cross.style.setProperty('--y', `${event.clientY}px`)
        cross.classList.add('on')
        if (label) label.textContent = `X ${event.clientX} · Y ${event.clientY}`
      },
      { passive: true },
    )
    document.documentElement.addEventListener('pointerleave', () => cross.classList.remove('on'))
  }
}
