import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { gsap, ScrollTrigger, prefersReducedMotion } from '../smooth'
import { createStage } from '../stage'

const BACKGROUND = '#06060A'
/** Le fond déborde du cadre pour que la réfraction ne montre jamais son bord. */
const OVERSCAN = 1.2
const MAX_TEXTURE = 2560

/** Dessine le nom et les halos de couleur que le verre va réfracter. */
function drawBackdrop(canvas: HTMLCanvasElement, width: number, height: number) {
  const dpr = Math.min(window.devicePixelRatio, 2)
  const k = Math.min(1, MAX_TEXTURE / (width * dpr * OVERSCAN))
  const w = Math.round(width * dpr * OVERSCAN * k)
  const h = Math.round(height * dpr * OVERSCAN * k)
  canvas.width = w
  canvas.height = h

  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.fillStyle = BACKGROUND
  ctx.fillRect(0, 0, w, h)

  const glow = (x: number, y: number, r: number, color: string) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color)
    g.addColorStop(1, 'rgba(6, 6, 10, 0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
  }
  const big = Math.max(w, h)
  glow(w * 0.22, h * 0.3, big * 0.42, 'rgba(109, 76, 255, 0.55)')
  glow(w * 0.82, h * 0.72, big * 0.38, 'rgba(17, 197, 181, 0.38)')
  glow(w * 0.62, h * 0.18, big * 0.22, 'rgba(255, 107, 181, 0.22)')

  // « Suarez » fait ~3 em de large : 0.3 × largeur le garde dans le cadre en portrait.
  const size = Math.min(w * 0.3, h * 0.27)
  ctx.fillStyle = '#F4F2FF'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `400 ${size}px "Instrument Serif"`
  ctx.fillText('Joris', w / 2, h / 2 - size * 0.5)
  ctx.font = `italic 400 ${size}px "Instrument Serif"`
  ctx.fillText('Suarez', w / 2, h / 2 + size * 0.38)
}

export function initVerre() {
  const hero = document.querySelector<HTMLElement>('[data-hero]')
  const canvas = hero?.querySelector<HTMLCanvasElement>('[data-stage]')
  if (!hero || !canvas) return

  const reduced = prefersReducedMotion()
  const state = { tilt: 1.05, face: 0, scale: 1 }

  const stage = createStage(canvas, { animate: !reduced, alpha: false })
  if (!stage) {
    hero.classList.add('no-webgl')
  } else {
    const { renderer, scene, camera } = stage
    renderer.setClearColor(BACKGROUND, 1)
    renderer.toneMapping = THREE.ACESFilmicToneMapping

    const pmrem = new THREE.PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    pmrem.dispose()

    // Fond : un plan texturé dans la scène, sinon le verre n'aurait rien à réfracter.
    const backdropCanvas = document.createElement('canvas')
    const texture = new THREE.CanvasTexture(backdropCanvas)
    texture.colorSpace = THREE.SRGBColorSpace
    const backdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }),
    )
    backdrop.position.z = -2.2
    scene.add(backdrop)

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.38, 96, 220),
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        metalness: 0,
        roughness: 0.04,
        transmission: 1,
        thickness: 1.1,
        ior: 1.5,
        dispersion: 4,
        iridescence: 0.35,
        iridescenceIOR: 1.25,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        attenuationColor: new THREE.Color('#dcd6ff'),
        attenuationDistance: 3,
        envMapIntensity: 1.2,
      }),
    )
    scene.add(ring)

    let fontsReady = false
    let fit = 1
    const size = { w: 1, h: 1 }
    const refreshBackdrop = () => {
      if (!fontsReady) return
      drawBackdrop(backdropCanvas, size.w, size.h)
      texture.dispose() // la taille du canvas change : on force une nouvelle texture GPU
      texture.needsUpdate = true
    }

    stage.onResize((w, h) => {
      size.w = w
      size.h = h
      const distance = camera.position.z - backdrop.position.z
      const visibleHeight = 2 * distance * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
      backdrop.scale.set(visibleHeight * camera.aspect * OVERSCAN, visibleHeight * OVERSCAN, 1)
      fit = Math.min(0.85, camera.aspect * 1.25)
      refreshBackdrop()
    })

    stage.onFrame((time) => {
      const free = 1 - state.face
      ring.rotation.x = state.tilt + Math.sin(time * 0.5) * 0.06 * free - stage.pointer.y * 0.25
      ring.rotation.y = Math.sin(time * 0.35) * 0.3 * free + stage.pointer.x * 0.3
      ring.rotation.z = time * 0.12
      ring.scale.setScalar(fit * state.scale)
    })

    Promise.all([
      document.fonts.load('400 100px "Instrument Serif"'),
      document.fonts.load('italic 400 100px "Instrument Serif"'),
    ]).finally(() => {
      fontsReady = true
      refreshBackdrop()
      stage.render()
    })

    stage.start()
  }

  if (reduced) return

  gsap
    .timeline({
      scrollTrigger: { trigger: hero, start: 'top top', end: '+=140%', scrub: 0.8, pin: true },
    })
    .to(state, { tilt: 0, face: 1, scale: 3.2, ease: 'power1.inOut', duration: 1 }, 0)
    .to('[data-fade]', { opacity: 0, y: -24, ease: 'none', duration: 0.35 }, 0)

  const tiles = gsap.utils.toArray<HTMLElement>('[data-tile]')
  gsap.set(tiles, { opacity: 0, y: 48 })
  ScrollTrigger.batch(tiles, {
    start: 'top 88%',
    onEnter: (batch) =>
      gsap.to(batch, { opacity: 1, y: 0, stagger: 0.08, duration: 0.9, ease: 'power3.out' }),
  })
}
