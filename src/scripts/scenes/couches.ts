import * as THREE from 'three'
import { gsap, prefersReducedMotion } from '../smooth'
import { createStage } from '../stage'
import { SNOISE } from '../glsl'

const vertexShader = /* glsl */ `
uniform float uTime;
uniform float uAmp;
uniform float uFreq;
varying vec3 vNormal;
varying vec3 vView;
varying float vNoise;

${SNOISE}

float displace(vec3 p) {
  float n = snoise(p * uFreq + vec3(0.0, uTime * 0.22, uTime * 0.12));
  n += 0.22 * snoise(p * uFreq * 2.1 - vec3(uTime * 0.18));
  return n * uAmp;
}

void main() {
  // Repère tangent (t, b, n) direct : t x b = n.
  vec3 n = normalize(position);
  vec3 helper = abs(n.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
  vec3 t = normalize(cross(n, helper));
  vec3 b = cross(n, t);

  // Normale recalculée par différences finies sur la surface déformée.
  float eps = 0.008;
  float d0 = displace(position);
  vec3 p0 = position + n * d0;
  vec3 q1 = position + t * eps;
  q1 += normalize(q1) * displace(q1);
  vec3 q2 = position + b * eps;
  q2 += normalize(q2) * displace(q2);

  vNoise = d0 / max(uAmp, 0.001);
  vNormal = normalize(normalMatrix * normalize(cross(q1 - p0, q2 - p0)));
  vec4 mv = modelViewMatrix * vec4(p0, 1.0);
  vView = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}
`

const fragmentShader = /* glsl */ `
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uRim;
uniform float uTime;
varying vec3 vNormal;
varying vec3 vView;
varying float vNoise;

void main() {
  vec3 n = normalize(vNormal);
  vec3 v = normalize(vView);
  float fresnel = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 2.2);

  float bands = 0.5 + 0.5 * sin(vNoise * 3.2 + n.y * 2.4 + uTime * 0.4);
  vec3 color = mix(uColorA, uColorB, bands);

  vec3 light = normalize(vec3(-0.5, 0.9, 0.7));
  color *= 0.45 + 0.75 * clamp(dot(n, light), 0.0, 1.0);
  color = mix(color, uRim, fresnel * 0.9);
  color += pow(clamp(dot(n, normalize(light + v)), 0.0, 1.0), 80.0) * 0.9;

  gl_FragColor = vec4(color, 1.0);
  #include <colorspace_fragment>
}
`

export function initCouches() {
  const hero = document.querySelector<HTMLElement>('[data-hero]')
  const canvas = hero?.querySelector<HTMLCanvasElement>('[data-stage]')
  const title = hero?.querySelector<HTMLElement>('[data-title]')
  if (!hero || !canvas || !title) return

  const reduced = prefersReducedMotion()
  const state = { amp: 0.2, spin: 0, scale: 1, sink: 0 }

  const stage = createStage(canvas, { animate: !reduced })
  if (!stage) {
    hero.classList.add('no-webgl')
  } else {
    const uniforms = {
      uTime: { value: 0 },
      uAmp: { value: state.amp },
      uFreq: { value: 0.95 },
      uColorA: { value: new THREE.Color('#C8FF2E') },
      uColorB: { value: new THREE.Color('#8A93FF') },
      uRim: { value: new THREE.Color('#FF6BB5') },
    }
    const blob = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.1, 48),
      new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader }),
    )
    stage.scene.add(blob)

    // Sur un écran étroit, le blob rétrécit pour rester dans la largeur.
    let fit = 1
    stage.onResize(() => {
      fit = Math.min(1, stage.camera.aspect * 1.45)
    })

    stage.onFrame((time) => {
      uniforms.uTime.value = time
      uniforms.uAmp.value = state.amp
      blob.rotation.y = time * 0.15 + state.spin + stage.pointer.x * 0.4
      blob.rotation.x = -stage.pointer.y * 0.3
      blob.scale.setScalar(fit * state.scale)
      blob.position.y = -0.3 - state.sink
    })
    stage.start()
  }

  if (reduced) return

  const words = gsap.utils.toArray<HTMLElement>('[data-word]', hero)
  const offset = (el: HTMLElement) => Number(el.dataset.side) * (60 + Number(el.dataset.i) * 40)

  gsap
    .timeline({
      scrollTrigger: { trigger: hero, start: 'top top', end: '+=120%', scrub: 0.8, pin: true },
    })
    .to(state, { amp: 0.34, spin: Math.PI, scale: 1.25, sink: 0.12, ease: 'none', duration: 1 }, 0)
    .to(title, { '--drop': 0.075, ease: 'none', duration: 1 }, 0)
    .fromTo(
      words,
      { x: (_i: number, el: HTMLElement) => offset(el), opacity: 0.35 },
      { x: 0, opacity: 1, ease: 'none', duration: 1 },
      0,
    )

  gsap.fromTo(
    '[data-statement] .w',
    { opacity: 0.14 },
    {
      opacity: 1,
      stagger: 0.1,
      ease: 'none',
      scrollTrigger: { trigger: '[data-statement]', start: 'top 80%', end: 'bottom 55%', scrub: true },
    },
  )
}
