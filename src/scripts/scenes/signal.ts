import * as THREE from 'three'
import { gsap, ScrollTrigger, prefersReducedMotion } from '../smooth'
import { createStage } from '../stage'
import { SNOISE } from '../glsl'

const DISPLAY_FONT = '"Jost Variable"'
const RING_COUNT = 7
/** uRot[RING_COUNT] tourne le cœur, les rayons et la poussière. */
const ROTATIONS = RING_COUNT + 1
const TEXT_WIDTH = 3.2
/** Hauteur max du « SJ » : il doit rester au-dessus du nom en bas du hero. */
const TEXT_HEIGHT = 1.9
const ORB_OUTER = 1.4
const SHARD_HEIGHT = 2.2

const KIND = { ring: 0, core: 1, ray: 2, dust: 3 } as const

const vertexShader = /* glsl */ `
attribute vec3 aTarget;
attribute vec3 aShard;
attribute float aRing;
attribute float aKind;
attribute float aRand;
uniform mat3 uRot[${ROTATIONS}];
uniform float uTime;
uniform float uIntro;
uniform float uMorph;
uniform float uSize;
uniform float uPixelRatio;
uniform float uOrbScale;
uniform float uTextScale;
uniform vec3 uPointer;
varying float vRand;
varying float vGlow;

${SNOISE}

void main() {
  // 1. L'orbe : chaque anneau tourne avec sa propre matrice.
  vec3 orb = uRot[int(aRing + 0.5)] * position;
  if (aKind > 2.5) {
    orb += vec3(
      snoise(position * 0.6 + uTime * 0.05),
      snoise(position * 0.6 + 9.0 + uTime * 0.05),
      snoise(position * 0.6 + 17.0 - uTime * 0.05)
    ) * 0.25;
  }
  orb *= uOrbScale;

  // 2. Intro : tout part de la ligne de lumière verticale. Le cœur d'abord, la poussière en dernier.
  float order = aKind < 0.5 ? 0.25 + aRand * 0.4
              : aKind < 1.5 ? aRand * 0.15
              : aKind < 2.5 ? 0.15 + aRand * 0.3
              : 0.4 + aRand * 0.5;
  float intro = smoothstep(order * 0.6, order * 0.6 + 0.4, uIntro);
  vec3 p = mix(aShard, orb, intro);

  // 3. Scroll : l'orbe se brise en poussière puis se recompose en « SJ ».
  float delay = aRand * 0.35;
  float m = smoothstep(delay, delay + 0.65, uMorph);
  vec3 scatter = vec3(
    snoise(position * 2.0 + 3.1),
    snoise(position * 2.0 + 7.3),
    snoise(position * 2.0 + 11.7)
  );
  p = mix(p, aTarget * uTextScale, m) + scatter * sin(m * 3.14159) * 0.75;

  vec4 world = modelMatrix * vec4(p, 1.0);
  vec2 away = world.xy - uPointer.xy;
  world.xy += normalize(away + 1e-5) * smoothstep(0.8, 0.0, length(away)) * 0.3;

  vec4 mv = viewMatrix * world;
  gl_Position = projectionMatrix * mv;

  float kindSize = aKind < 0.5 ? 1.0 : aKind < 1.5 ? 1.5 : aKind < 2.5 ? 0.9 : 0.7;
  gl_PointSize = uSize * uPixelRatio * mix(kindSize, 1.0, m) * (0.6 + aRand * 0.8) / -mv.z;

  float twinkle = 0.75 + 0.25 * sin(uTime * (1.5 + aRand * 3.0) + aRand * 40.0);
  float coreBoost = (aKind > 0.5 && aKind < 1.5) ? 1.25 : 1.0;
  vGlow = twinkle * mix(coreBoost, 1.0, m) * (0.3 + 0.7 * intro);
  vRand = aRand;
}
`

const fragmentShader = /* glsl */ `
uniform vec3 uLight;
uniform vec3 uFrost;
uniform vec3 uGold;
varying float vRand;
varying float vGlow;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d2 = dot(c, c);
  if (d2 > 0.25) discard;
  // L'or reste rare : environ 3 % des particules.
  vec3 color = vRand > 0.972 ? uGold : (vRand < 0.3 ? uFrost : uLight);
  gl_FragColor = vec4(color * exp(-d2 * 22.0) * vGlow * 0.5, 1.0);
  #include <colorspace_fragment>
}
`

/** Croix de lumière (star-cross) posée sur le cœur de l'orbe. */
const flareFragment = /* glsl */ `
uniform vec3 uColor;
uniform float uIntensity;
varying vec2 vUv;

void main() {
  vec2 p = (vUv - 0.5) * 2.0;
  float cross = exp(-abs(p.y) * 80.0) * exp(-abs(p.x) * 3.2)
              + exp(-abs(p.x) * 80.0) * exp(-abs(p.y) * 2.8);
  float diagonal = (exp(-abs(p.x - p.y) * 90.0) + exp(-abs(p.x + p.y) * 90.0)) * exp(-length(p) * 5.0) * 0.4;
  float glow = exp(-dot(p, p) * 10.0) * 0.5;
  // Les traits s'éteignent avant le bord du plan : jamais de coupure nette.
  float edge = (1.0 - smoothstep(0.55, 1.0, abs(p.x))) * (1.0 - smoothstep(0.55, 1.0, abs(p.y)));
  gl_FragColor = vec4(uColor * (cross + diagonal + glow) * edge * uIntensity, 1.0);
  #include <colorspace_fragment>
}
`

const flareVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const gaussian = () => {
  // Box-Muller
  const u = 1 - Math.random()
  const v = Math.random()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

interface RingSpec {
  radius: number
  tube: number
  gaps: [number, number][]
  base: THREE.Quaternion
  precessAxis: THREE.Vector3
  precessSpeed: number
  spinSpeed: number
}

function makeRings(): RingSpec[] {
  return Array.from({ length: RING_COUNT }, (_, i) => {
    const gaps: [number, number][] = []
    const gapCount = 1 + Math.floor(Math.random() * 3)
    for (let g = 0; g < gapCount; g++) gaps.push([Math.random() * Math.PI * 2, 0.3 + Math.random() * 0.8])
    return {
      radius: 0.7 + i * 0.1,
      tube: 0.01 + Math.random() * 0.02,
      gaps,
      base: new THREE.Quaternion().setFromEuler(
        new THREE.Euler(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI),
      ),
      precessAxis: new THREE.Vector3(gaussian(), gaussian(), gaussian()).normalize(),
      precessSpeed: (Math.random() - 0.5) * 0.25,
      spinSpeed: (Math.random() < 0.5 ? -1 : 1) * (0.08 + Math.random() * 0.2),
    }
  })
}

const inGap = (theta: number, gaps: [number, number][]) =>
  gaps.some(([start, length]) => {
    const d = (theta - start + Math.PI * 4) % (Math.PI * 2)
    return d < length
  })

/** Positions de l'orbe (repère local de chaque anneau), du type de particule et de la ligne d'intro. */
function buildOrb(count: number, rings: RingSpec[]) {
  const local = new Float32Array(count * 3)
  const ring = new Float32Array(count)
  const kind = new Float32Array(count)
  const shard = new Float32Array(count * 3)
  const rays = Array.from({ length: 9 }, () =>
    new THREE.Vector3(gaussian() * 0.6, 0.4 + Math.random(), gaussian() * 0.6).normalize(),
  )

  for (let i = 0; i < count; i++) {
    const r = Math.random()
    let x: number
    let y: number
    let z: number
    if (r < 0.78) {
      const k = i % RING_COUNT
      const spec = rings[k]
      let theta = Math.random() * Math.PI * 2
      for (let tries = 0; tries < 12 && inGap(theta, spec.gaps); tries++) theta = Math.random() * Math.PI * 2
      const rr = spec.radius + gaussian() * spec.tube
      x = Math.cos(theta) * rr
      y = Math.sin(theta) * rr
      z = gaussian() * spec.tube
      ring[i] = k
      kind[i] = KIND.ring
    } else if (r < 0.84) {
      x = gaussian() * 0.09
      y = gaussian() * 0.09
      z = gaussian() * 0.09
      ring[i] = RING_COUNT
      kind[i] = KIND.core
    } else if (r < 0.9) {
      const dir = rays[i % rays.length]
      const t = 0.15 + Math.random() ** 2 * (1.6 + Math.random() * 0.8)
      x = dir.x * t + gaussian() * 0.01
      y = dir.y * t + gaussian() * 0.01
      z = dir.z * t + gaussian() * 0.01
      ring[i] = RING_COUNT
      kind[i] = KIND.ray
    } else {
      const v = new THREE.Vector3(gaussian(), gaussian(), gaussian()).normalize()
      v.multiplyScalar(1.5 + Math.random() * 1.2)
      x = v.x
      y = v.y
      z = v.z
      ring[i] = RING_COUNT
      kind[i] = KIND.dust
    }
    local[i * 3] = x
    local[i * 3 + 1] = y
    local[i * 3 + 2] = z

    shard[i * 3] = gaussian() * 0.006
    shard[i * 3 + 1] = (Math.random() * 2 - 1) * SHARD_HEIGHT
    shard[i * 3 + 2] = 0
  }
  return { local, ring, kind, shard }
}

/**
 * Tire `count` points au hasard dans les pixels d'un texte dessiné sur un canvas 2D.
 * Le texte tient dans `width` × `height` unités de scène.
 */
function sampleText(text: string, count: number, width: number, height: number): Float32Array | null {
  const canvas = document.createElement('canvas')
  canvas.width = 1400
  canvas.height = 700
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return null

  ctx.font = `600 520px ${DISPLAY_FONT}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  const metrics = ctx.measureText(text)
  const baseline =
    canvas.height / 2 + (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2
  ctx.fillText(text, canvas.width / 2, baseline)

  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const pixels: number[] = []
  for (let y = 0; y < canvas.height; y += 2) {
    for (let x = 0; x < canvas.width; x += 2) {
      if (data[(y * canvas.width + x) * 4 + 3] > 128) pixels.push(x, y)
    }
  }
  if (pixels.length === 0) return null

  const scale = Math.min(
    width / (metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight),
    height / (metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent),
  )
  const out = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const k = Math.floor(Math.random() * (pixels.length / 2)) * 2
    out[i * 3] = (pixels[k] - canvas.width / 2 + Math.random() * 2) * scale
    out[i * 3 + 1] = -(pixels[k + 1] - canvas.height / 2 + Math.random() * 2) * scale
    out[i * 3 + 2] = (Math.random() - 0.5) * 0.2
  }
  return out
}

/** Effet « décodage » : les lettres défilent puis se fixent de gauche à droite. */
function scramble(el: HTMLElement, duration = 1.1) {
  const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789◆◇/<>'
  const final = el.textContent ?? ''
  const start = performance.now()
  const step = (now: number) => {
    const p = Math.min((now - start) / (duration * 1000), 1)
    const fixed = Math.floor(p * final.length)
    el.textContent = [...final]
      .map((ch, i) => (i < fixed || ch === ' ' ? ch : glyphs[(Math.random() * glyphs.length) | 0]))
      .join('')
    if (p < 1) requestAnimationFrame(step)
    else el.textContent = final
  }
  requestAnimationFrame(step)
}

const wrapAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

function startClock() {
  const el = document.querySelector<HTMLElement>('[data-clock]')
  if (!el) return
  const format = new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Europe/Paris',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
  const tick = () => (el.textContent = format.format(new Date()))
  tick()
  setInterval(tick, 1000)
}

export function initSignal() {
  const hero = document.querySelector<HTMLElement>('[data-hero]')
  const canvas = hero?.querySelector<HTMLCanvasElement>('[data-stage]')
  if (!hero || !canvas) return

  const reduced = prefersReducedMotion()
  const state = { intro: reduced ? 1 : 0, morph: 0 }
  startClock()

  // Canvas opaque : la lumière additive ne doit jamais rendre le canvas « troué » sur la page.
  const stage = createStage(canvas, { animate: !reduced, alpha: false })
  if (!stage) {
    hero.classList.add('no-webgl')
  } else {
    stage.renderer.setClearColor('#050506', 1)
    const count = window.innerWidth < 768 ? 9000 : 18000
    const rings = makeRings()
    const orb = buildOrb(count, rings)

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(orb.local, 3))
    geometry.setAttribute('aRing', new THREE.BufferAttribute(orb.ring, 1))
    geometry.setAttribute('aKind', new THREE.BufferAttribute(orb.kind, 1))
    geometry.setAttribute('aShard', new THREE.BufferAttribute(orb.shard, 3))
    const rand = new Float32Array(count)
    for (let i = 0; i < count; i++) rand[i] = Math.random()
    geometry.setAttribute('aRand', new THREE.BufferAttribute(rand, 1))
    // En attendant la police, la cible du morph = l'orbe lui-même.
    geometry.setAttribute('aTarget', new THREE.BufferAttribute(orb.local.slice(), 3))

    const uniforms = {
      uRot: { value: Array.from({ length: ROTATIONS }, () => new THREE.Matrix3()) },
      uTime: { value: 0 },
      uIntro: { value: state.intro },
      uMorph: { value: 0 },
      uSize: { value: 15 },
      uPixelRatio: { value: stage.renderer.getPixelRatio() },
      uOrbScale: { value: 1 },
      uTextScale: { value: 1 },
      uPointer: { value: new THREE.Vector3(99, 99, 0) },
      uLight: { value: new THREE.Color('#DCE8FF') },
      uFrost: { value: new THREE.Color('#7FA3C4') },
      uGold: { value: new THREE.Color('#E0A84A') },
    }
    const points = new THREE.Points(
      geometry,
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    )
    points.position.y = 0.12
    stage.scene.add(points)

    const flareUniforms = {
      uColor: { value: new THREE.Color('#E6F0FF') },
      uIntensity: { value: 0 },
    }
    const flare = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.ShaderMaterial({
        uniforms: flareUniforms,
        vertexShader: flareVertex,
        fragmentShader: flareFragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    )
    flare.position.set(0, points.position.y, 0.3)
    stage.scene.add(flare)

    document.fonts.load(`600 100px ${DISPLAY_FONT}`).finally(() => {
      const target = sampleText('SJ', count, TEXT_WIDTH, TEXT_HEIGHT)
      if (target) {
        geometry.setAttribute('aTarget', new THREE.BufferAttribute(target, 3))
        stage.render()
      }
    })

    let halfHeight = 1
    let flareSize = 4.6
    stage.onResize(() => {
      halfHeight = Math.tan(THREE.MathUtils.degToRad(stage.camera.fov / 2)) * stage.camera.position.z
      const visibleWidth = 2 * halfHeight * stage.camera.aspect
      const orbScale = Math.min(1, (visibleWidth * 0.92) / (ORB_OUTER * 2))
      uniforms.uOrbScale.value = orbScale
      uniforms.uTextScale.value = Math.min(1, (visibleWidth * 0.86) / TEXT_WIDTH)
      uniforms.uPixelRatio.value = stage.renderer.getPixelRatio()
      flareSize = 4.6 * orbScale
    })

    // Pas de répulsion tant que la souris n'a pas bougé (sinon trou au centre).
    let hasPointer = false
    window.addEventListener('pointermove', () => (hasPointer = true), { once: true, passive: true })

    const fpsEl = document.querySelector<HTMLElement>('[data-fps]')
    const q = new THREE.Quaternion()
    const spinQ = new THREE.Quaternion()
    const precessQ = new THREE.Quaternion()
    const zAxis = new THREE.Vector3(0, 0, 1)
    const yAxis = new THREE.Vector3(0, 1, 0)
    const m4 = new THREE.Matrix4()
    let spin = 0
    let frames = 0
    let fpsTime = 0

    stage.onFrame((time, delta) => {
      const free = 1 - state.morph
      uniforms.uTime.value = time
      uniforms.uIntro.value = state.intro
      uniforms.uMorph.value = state.morph

      rings.forEach((ring, i) => {
        precessQ.setFromAxisAngle(ring.precessAxis, time * ring.precessSpeed)
        spinQ.setFromAxisAngle(zAxis, time * ring.spinSpeed)
        q.copy(precessQ).multiply(ring.base).multiply(spinQ)
        uniforms.uRot.value[i].setFromMatrix4(m4.makeRotationFromQuaternion(q))
      })
      q.setFromAxisAngle(yAxis, time * 0.05)
      uniforms.uRot.value[RING_COUNT].setFromMatrix4(m4.makeRotationFromQuaternion(q))

      // L'orbe tourne lentement, puis se remet face caméra à mesure que le « SJ » se forme.
      spin += delta * 0.12 * free ** 2
      points.rotation.y = (wrapAngle(spin) + stage.pointer.x * 0.35) * free
      points.rotation.x = -stage.pointer.y * 0.2 * free

      const pulse = 0.85 + 0.15 * Math.sin(time * 1.3)
      flareUniforms.uIntensity.value = Math.max(0, state.intro * 1.4 - 0.4) * free * pulse
      flare.scale.setScalar(flareSize * (0.9 + 0.1 * pulse))

      if (hasPointer) {
        uniforms.uPointer.value.set(
          stage.pointer.x * halfHeight * stage.camera.aspect,
          stage.pointer.y * halfHeight,
          0,
        )
      }

      frames++
      fpsTime += delta
      if (fpsTime >= 0.5 && fpsEl) {
        fpsEl.textContent = String(Math.round(frames / fpsTime)).padStart(2, '0')
        frames = 0
        fpsTime = 0
      }
    })
    stage.start()
  }

  if (reduced) {
    document.documentElement.classList.add('intro-done')
    return
  }

  // ---------- Intro : la ligne de lumière, puis l'éclatement ----------
  gsap
    .timeline({ onComplete: () => document.documentElement.classList.add('intro-done') })
    .fromTo('[data-shard]', { scaleY: 0 }, { scaleY: 1, duration: 1, ease: 'expo.out' })
    .to(state, { intro: 1, duration: 2.6, ease: 'power2.out' }, 0.45)
    .to('[data-shard]', { opacity: 0.28, duration: 1.2, ease: 'power2.out' }, 1.2)
    .fromTo(
      '[data-reveal]',
      { opacity: 0, y: 8 },
      { opacity: 1, y: 0, duration: 0.8, stagger: 0.06, ease: 'power2.out' },
      0.9,
    )
    .add(() => document.querySelectorAll<HTMLElement>('[data-scramble]').forEach((el) => scramble(el)), 1.1)

  // ---------- Scroll du hero ----------
  gsap
    .timeline({
      scrollTrigger: { trigger: hero, start: 'top top', end: '+=200%', scrub: 1, pin: true },
    })
    .to(state, { morph: 1, ease: 'power1.inOut', duration: 0.7 }, 0)
    .to('[data-shard]', { opacity: 0, duration: 0.4 }, 0)
    .to({}, { duration: 0.3 })

  const scrollEl = document.querySelector<HTMLElement>('[data-scroll]')
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (self) => {
      if (scrollEl) scrollEl.textContent = String(Math.round(self.progress * 100)).padStart(3, '0')
    },
  })
}
