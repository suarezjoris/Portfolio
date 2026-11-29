import { gsap, getLenis, prefersReducedMotion } from './smooth'

/** Menu plein écran (mobile) : focus piégé, Échap pour fermer, scroll bloqué. */
export function initMenu() {
  const panel = document.querySelector<HTMLElement>('[data-menu]')
  const openBtn = document.querySelector<HTMLButtonElement>('[data-menu-open]')
  const closeBtn = panel?.querySelector<HTMLButtonElement>('[data-menu-close]')
  if (!panel || !openBtn || !closeBtn) return

  const focusables = () => [...panel.querySelectorAll<HTMLElement>('a[href], button')]
  const lock = (on: boolean) => {
    const lenis = getLenis()
    if (lenis) on ? lenis.stop() : lenis.start()
    else document.documentElement.style.overflow = on ? 'hidden' : ''
  }

  const open = () => {
    panel.hidden = false
    openBtn.setAttribute('aria-expanded', 'true')
    lock(true)
    if (!prefersReducedMotion()) {
      gsap.fromTo(
        panel.querySelectorAll('li'),
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, stagger: 0.05, duration: 0.6, ease: 'power3.out' },
      )
    }
    const current = panel.querySelector<HTMLElement>('a[aria-current]')
    ;(current ?? focusables()[0])?.focus()
  }

  const close = (restoreFocus = true) => {
    panel.hidden = true
    openBtn.setAttribute('aria-expanded', 'false')
    lock(false)
    if (restoreFocus) openBtn.focus()
  }

  openBtn.addEventListener('click', open)
  closeBtn.addEventListener('click', () => close())
  panel.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => close(false)))

  panel.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      close()
      return
    }
    if (event.key !== 'Tab') return
    const items = focusables()
    const first = items[0]
    const last = items[items.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  })

  // Repassé en grand écran : on ferme.
  window.matchMedia('(min-width: 901px)').addEventListener('change', (e) => {
    if (e.matches && !panel.hidden) close(false)
  })
}
