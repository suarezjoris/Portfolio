import * as THREE from 'three'

export type FrameFn = (time: number, delta: number) => void
export type ResizeFn = (width: number, height: number) => void

export interface Stage {
  renderer: THREE.WebGLRenderer
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  /** Position du pointeur lissée, de -1 à 1 sur chaque axe. */
  pointer: { x: number; y: number }
  onFrame(fn: FrameFn): void
  onResize(fn: ResizeFn): void
  /** Dessine une image tout de suite (utile en mode sans animation). */
  render(): void
  start(): void
}

interface StageOptions {
  /** false = une image fixe, redessinée seulement au redimensionnement. */
  animate: boolean
  alpha?: boolean
  fov?: number
  cameraZ?: number
  maxPixelRatio?: number
}

/**
 * Renderer Three.js attaché à un <canvas> : redimensionnement, pointeur lissé,
 * et boucle en pause quand le canvas sort de l'écran.
 * Renvoie null si WebGL n'est pas disponible.
 */
export function createStage(canvas: HTMLCanvasElement, options: StageOptions): Stage | null {
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: options.alpha ?? true,
      powerPreference: 'high-performance',
    })
  } catch {
    return null
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, options.maxPixelRatio ?? 2))

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(options.fov ?? 35, 1, 0.1, 100)
  camera.position.set(0, 0, options.cameraZ ?? 6)

  const frameFns: FrameFn[] = []
  const resizeFns: ResizeFn[] = []
  const target = { x: 0, y: 0 }
  const pointer = { x: 0, y: 0 }

  let last = performance.now()
  let elapsed = 0
  let started = false
  let visible = true

  const tick = (now: number) => {
    const delta = Math.min((now - last) / 1000, 0.1)
    last = now
    elapsed += delta
    const k = 1 - Math.exp(-delta * 5)
    pointer.x += (target.x - pointer.x) * k
    pointer.y += (target.y - pointer.y) * k
    for (const fn of frameFns) fn(elapsed, delta)
    renderer.render(scene, camera)
  }

  const syncLoop = () => {
    const run = started && visible && options.animate
    if (run) last = performance.now()
    renderer.setAnimationLoop(run ? tick : null)
  }

  const resize = () => {
    const width = canvas.clientWidth || 1
    const height = canvas.clientHeight || 1
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    for (const fn of resizeFns) fn(width, height)
    if (started && !options.animate) tick(performance.now())
  }

  new ResizeObserver(resize).observe(canvas)
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    syncLoop()
  }).observe(canvas)

  if (options.animate) {
    window.addEventListener(
      'pointermove',
      (event) => {
        target.x = (event.clientX / window.innerWidth) * 2 - 1
        target.y = -((event.clientY / window.innerHeight) * 2 - 1)
      },
      { passive: true },
    )
  }

  return {
    renderer,
    scene,
    camera,
    pointer,
    onFrame: (fn) => void frameFns.push(fn),
    onResize: (fn) => void resizeFns.push(fn),
    render: () => tick(performance.now()),
    start: () => {
      started = true
      resize()
      syncLoop()
      if (!options.animate) tick(performance.now())
    },
  }
}
