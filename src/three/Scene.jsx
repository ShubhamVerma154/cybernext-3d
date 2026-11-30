import { useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Float, Lightformer, MeshDistortMaterial } from '@react-three/drei'
import * as THREE from 'three'
import { sceneState } from '../sceneState'

const { damp, clamp, smoothstep } = THREE.MathUtils

const PALETTE = {
  dark: {
    core: new THREE.Color('#fe4a23'),
    line: new THREE.Color('#ffffff'),
    particles: new THREE.Color('#ffb8a3'),
    shapes: ['#f4f1ec', '#fe4a23', '#7c5cff', '#3a3a40'].map((c) => new THREE.Color(c)),
    ambient: 0.35,
  },
  light: {
    core: new THREE.Color('#fe4a23'),
    line: new THREE.Color('#141416'),
    particles: new THREE.Color('#fe4a23'),
    shapes: ['#17171a', '#fe4a23', '#7c5cff', '#d9d2c7'].map((c) => new THREE.Color(c)),
    ambient: 0.9,
  },
}

/*
 * Scroll choreography: as each section's top reaches mid-viewport the core
 * glides to a new pose. Positions are read from the DOM every frame, so it
 * stays correct with Lenis, pinned sections and resizes.
 */
const KEYS = [
  { id: null, pos: [3.1, 0.3, -0.5], scale: 0.95, spin: 0 },
  { id: 'services', pos: [-3.4, 0.6, -1.5], scale: 0.62, spin: 1 },
  { id: 'process', pos: [0, -0.2, -2.5], scale: 1.25, spin: 2 },
  { id: 'stats', pos: [4.6, -2.1, -2], scale: 0.55, spin: 3 },
  { id: 'work', pos: [-3.8, -0.4, -2], scale: 0.55, spin: 4 },
  { id: 'testimonials', pos: [3.4, 0.8, -2], scale: 0.6, spin: 5 },
  { id: 'contact', pos: [2.6, 0, 0], scale: 0.95, spin: 6 },
]

// The canvas sits behind the page and receives every pointer event, so
// ignore events whose real DOM target is interactive UI on top of it.
const UI = 'a, button, input, textarea, select, label, form, .service-card, .t-card, .proc-panel, .work-row, .faq-item'
const overUI = (e) => !!e.nativeEvent?.target?.closest?.(UI)

const tmpA = new THREE.Vector3()
const tmpB = new THREE.Vector3()

function scrollPose(out, mobile) {
  const y = window.scrollY
  const vh = window.innerHeight
  const win = vh * 0.6
  let i = 0
  let t = 1
  for (let k = 1; k < KEYS.length; k++) {
    const el = document.getElementById(KEYS[k].id)
    if (!el) continue
    const anchor = el.getBoundingClientRect().top + y - vh * 0.25
    if (y >= anchor - win) {
      i = k
      t = smoothstep(clamp((y - (anchor - win)) / win, 0, 1), 0, 1)
    }
  }
  const from = KEYS[Math.max(0, i - 1)]
  const to = KEYS[i]
  tmpA.fromArray(from.pos)
  tmpB.fromArray(to.pos)
  out.pos.lerpVectors(tmpA, tmpB, i === 0 ? 1 : t)
  out.scale = THREE.MathUtils.lerp(from.scale, to.scale, i === 0 ? 1 : t)
  out.spin = THREE.MathUtils.lerp(from.spin, to.spin, i === 0 ? 1 : t)
  if (mobile) {
    out.pos.x *= 0.28
    out.pos.y = out.pos.y * 0.5 + (i === 0 ? 1.5 : 0)
    out.scale *= 0.72
  }
  return out
}

function Core() {
  const group = useRef()
  const mesh = useRef()
  const mat = useRef()
  const shell = useRef()
  const shellMat = useRef()
  const rings = useRef()
  const ringMats = useRef([])
  const hover = useRef(0)
  const [hovered, setHovered] = useState(false)
  const pose = useMemo(() => ({ pos: new THREE.Vector3(), scale: 1, spin: 0 }), [])
  const { size } = useThree()

  useFrame((state, dt) => {
    const p = PALETTE[sceneState.theme]
    const mobile = size.width < 768
    scrollPose(pose, mobile)

    const g = group.current
    const k = sceneState.reducedMotion ? 1 : 1 - Math.exp(-dt * 3.2)
    g.position.lerp(pose.pos, k)
    const s = pose.scale * (0.2 + 0.8 * sceneState.intro)
    g.scale.setScalar(damp(g.scale.x, s, 3.5, dt))
    g.rotation.y = damp(g.rotation.y, pose.spin * 0.9 + sceneState.mouse.x * 0.35, 3, dt)
    g.rotation.x = damp(g.rotation.x, -sceneState.mouse.y * 0.25, 3, dt)

    hover.current = damp(hover.current, hovered ? 1 : 0, 5, dt)
    sceneState.burst = damp(sceneState.burst, 0, 1.6, dt)

    mesh.current.rotation.y += dt * (0.18 + sceneState.burst * 7)
    mesh.current.rotation.z += dt * 0.05
    mesh.current.scale.setScalar(1 + hover.current * 0.14 + sceneState.burst * 0.1)
    mat.current.distort = 0.3 + hover.current * 0.28 + sceneState.burst * 0.2
    mat.current.color.lerp(p.core, 0.08)

    shell.current.rotation.y -= dt * 0.12
    shell.current.rotation.x += dt * 0.05
    shell.current.scale.setScalar(1 + hover.current * 0.2)
    shellMat.current.color.lerp(p.line, 0.08)
    shellMat.current.opacity = 0.12 + hover.current * 0.2

    rings.current.rotation.z += dt * (0.25 + hover.current * 1.2)
    ringMats.current.forEach((m) => m && m.color.lerp(p.line, 0.08))
  })

  const over = (e) => {
    e.stopPropagation()
    if (overUI(e)) return
    setHovered(true)
    document.documentElement.dataset.cursor = 'core'
  }
  const out = () => {
    setHovered(false)
    delete document.documentElement.dataset.cursor
  }

  return (
    <group ref={group}>
      <mesh
        ref={mesh}
        onPointerOver={over}
        onPointerOut={out}
        onPointerMove={(e) => hovered && overUI(e) && out()}
        onClick={(e) => !overUI(e) && (sceneState.burst = 1)}
      >
        <icosahedronGeometry args={[1.3, 40]} />
        <MeshDistortMaterial
          ref={mat}
          color="#fe4a23"
          roughness={0.14}
          metalness={0.45}
          clearcoat={1}
          clearcoatRoughness={0.15}
          distort={0.3}
          speed={1.8}
          envMapIntensity={1.4}
        />
      </mesh>

      <mesh ref={shell}>
        <icosahedronGeometry args={[2.05, 1]} />
        <meshBasicMaterial ref={shellMat} wireframe transparent opacity={0.14} color="#ffffff" />
      </mesh>

      <group ref={rings}>
        {[
          [Math.PI / 2.3, 0.3, 2.65],
          [Math.PI / 1.7, -0.5, 3.05],
        ].map(([rx, ry, r], i) => (
          <group key={i} rotation={[rx, ry, 0]}>
            <mesh>
              <torusGeometry args={[r, 0.008, 12, 220]} />
              <meshBasicMaterial ref={(m) => (ringMats.current[i] = m)} transparent opacity={0.35} color="#ffffff" />
            </mesh>
            <mesh position={[r, 0, 0]}>
              <sphereGeometry args={[0.07, 24, 24]} />
              <meshStandardMaterial color="#fe4a23" emissive="#fe4a23" emissiveIntensity={1.5} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}

const SHAPES = [
  { geo: 'torusKnot', pos: [-6.2, 2.6, -4], scale: 0.42, c: 1, speed: 0.35 },
  { geo: 'octa', pos: [6.4, 2.8, -5], scale: 0.62, c: 0, speed: 0.5 },
  { geo: 'torus', pos: [-6.6, -2.8, -5], scale: 0.5, c: 2, speed: 0.6 },
  { geo: 'box', pos: [6.8, -2.4, -4.5], scale: 0.48, c: 3, speed: 0.45 },
  { geo: 'ico', pos: [-9, 0.2, -8], scale: 0.7, c: 0, speed: 0.25 },
  { geo: 'dodeca', pos: [2.4, 4.2, -8], scale: 0.55, c: 2, speed: 0.3 },
  { geo: 'sphere', pos: [1.2, -4, -6], scale: 0.3, c: 1, speed: 0.7 },
  { geo: 'cone', pos: [9.5, 0.4, -8], scale: 0.55, c: 1, speed: 0.4 },
]

function Geometry({ type }) {
  switch (type) {
    case 'torusKnot': return <torusKnotGeometry args={[1, 0.32, 160, 24]} />
    case 'octa': return <octahedronGeometry args={[1, 0]} />
    case 'torus': return <torusGeometry args={[1, 0.38, 32, 96]} />
    case 'box': return <boxGeometry args={[1.3, 1.3, 1.3]} />
    case 'ico': return <icosahedronGeometry args={[1, 0]} />
    case 'dodeca': return <dodecahedronGeometry args={[1, 0]} />
    case 'cone': return <coneGeometry args={[0.9, 1.6, 4]} />
    default: return <sphereGeometry args={[1, 48, 48]} />
  }
}

function Shape({ geo, pos, scale, c, speed }) {
  const ref = useRef()
  const mat = useRef()
  const hover = useRef(0)
  const isHover = useRef(false)
  const span = 13

  useFrame((_, dt) => {
    const p = PALETTE[sceneState.theme]
    const scrollY = window.scrollY / window.innerHeight
    // wrap vertically so shapes drift past endlessly while scrolling
    const y = ((((pos[1] + scrollY * speed * 2.2 + span / 2) % span) + span) % span) - span / 2
    ref.current.position.set(pos[0], y, pos[2])
    hover.current = damp(hover.current, isHover.current ? 1 : 0, 6, dt)
    ref.current.rotation.x += dt * (0.2 + hover.current * 3)
    ref.current.rotation.y += dt * (0.3 + hover.current * 3)
    ref.current.scale.setScalar(scale * (1 + hover.current * 0.35) * (0.001 + sceneState.intro))
    mat.current.color.lerp(p.shapes[c], 0.06)
    mat.current.emissiveIntensity = hover.current * 0.6
  })

  return (
    <Float speed={1.4} rotationIntensity={0.6} floatIntensity={0.8}>
      <mesh
        ref={ref}
        onPointerOver={(e) => {
          e.stopPropagation()
          if (overUI(e)) return
          isHover.current = true
          document.documentElement.dataset.cursor = 'core'
        }}
        onPointerOut={() => {
          isHover.current = false
          delete document.documentElement.dataset.cursor
        }}
      >
        <Geometry type={geo} />
        <meshPhysicalMaterial
          ref={mat}
          roughness={0.18}
          metalness={0.6}
          clearcoat={1}
          emissive="#fe4a23"
          emissiveIntensity={0}
          flatShading={geo !== 'sphere' && geo !== 'torus' && geo !== 'torusKnot'}
        />
      </mesh>
    </Float>
  )
}

function Particles({ count = 1400 }) {
  const ref = useRef()
  const mat = useRef()
  const positions = useMemo(() => {
    const a = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const r = 6 + Math.random() * 10
      const th = Math.random() * Math.PI * 2
      const ph = Math.acos(2 * Math.random() - 1)
      a[i * 3] = r * Math.sin(ph) * Math.cos(th)
      a[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th)
      a[i * 3 + 2] = r * Math.cos(ph) - 4
    }
    return a
  }, [count])

  useFrame((_, dt) => {
    const scroll = window.scrollY / window.innerHeight
    ref.current.rotation.y += dt * 0.02
    ref.current.rotation.x = damp(ref.current.rotation.x, scroll * 0.15 + sceneState.mouse.y * 0.05, 2, dt)
    mat.current.color.lerp(PALETTE[sceneState.theme].particles, 0.06)
    mat.current.opacity = (sceneState.theme === 'dark' ? 0.75 : 0.45) * sceneState.intro
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial ref={mat} size={0.035} sizeAttenuation transparent depthWrite={false} />
    </points>
  )
}

function Rig() {
  const amb = useRef()
  useFrame((state, dt) => {
    const { camera } = state
    camera.position.x = damp(camera.position.x, sceneState.mouse.x * 0.5, 2.5, dt)
    camera.position.y = damp(camera.position.y, sceneState.mouse.y * 0.35, 2.5, dt)
    camera.lookAt(0, 0, -1)
    amb.current.intensity = damp(amb.current.intensity, PALETTE[sceneState.theme].ambient, 3, dt)
  })
  return (
    <>
      <ambientLight ref={amb} intensity={0.4} />
      <directionalLight position={[5, 6, 4]} intensity={1.6} />
      <pointLight position={[-6, -2, 2]} intensity={30} color="#7c5cff" />
      <pointLight position={[4, -4, 3]} intensity={25} color="#fe4a23" />
    </>
  )
}

export default function Scene() {
  return (
    <Canvas
      className="webgl"
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 8], fov: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      eventSource={document.getElementById('root')}
      eventPrefix="client"
    >
      <Rig />
      <Core />
      {SHAPES.map((s, i) => (
        <Shape key={i} {...s} />
      ))}
      <Particles />
      <Environment resolution={256}>
        <group rotation={[-Math.PI / 3, 0, 1]}>
          <Lightformer form="circle" intensity={4} rotation-x={Math.PI / 2} position={[0, 5, -9]} scale={2} />
          <Lightformer form="circle" intensity={2} rotation-y={Math.PI / 2} position={[-5, 1, -1]} scale={2} />
          <Lightformer form="circle" intensity={2} rotation-y={Math.PI / 2} position={[-5, -1, -1]} scale={2} />
          <Lightformer form="ring" color="#fe4a23" intensity={8} rotation-y={-Math.PI / 2} position={[10, 1, 0]} scale={8} />
          <Lightformer form="ring" color="#7c5cff" intensity={6} rotation-y={Math.PI / 2} position={[-10, 1, 0]} scale={8} />
        </group>
      </Environment>
    </Canvas>
  )
}
