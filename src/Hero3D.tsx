// The hero picture: a member's phone with their single-use QR code, a dumbbell circling it,
// all in three.js through React Three Fiber. Follows the pointer, turns a little with the scroll.
import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, type ThreeElements } from '@react-three/fiber'
import { ContactShadows, Float, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import type { Dict } from './App'

const ORANGE = '#FF4D2E'
const INK = '#111315'
const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** The phone screen, drawn once on a canvas: the member app with a QR code. */
function useScreenTexture(ph: Dict['phone']) {
  return useMemo(() => {
    const W = 600, H = 1200
    const c = document.createElement('canvas'); c.width = W; c.height = H
    const g = c.getContext('2d')!
    g.fillStyle = '#F3F4F1'; g.fillRect(0, 0, W, H)
    // header
    g.fillStyle = ORANGE; roundRect(g, 48, 70, 64, 64, 16); g.fill()
    g.fillStyle = INK; g.font = '800 40px Manrope, Inter, sans-serif'; g.fillText('Roster', 128, 116)
    g.fillStyle = '#6B6F68'; g.font = '500 28px Inter, sans-serif'; g.fillText(ph.hello, 48, 210)
    g.fillStyle = INK; g.font = '800 54px Manrope, Inter, sans-serif'; g.fillText(ph.member, 48, 272)
    // QR card
    g.fillStyle = '#FFFFFF'; roundRect(g, 48, 320, W - 96, W - 96, 36); g.fill()
    const n = 25, size = W - 176, cell = size / n, ox = 88, oy = 360
    let seed = 7
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280)
    g.fillStyle = INK
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const finder = (x < 7 && y < 7) || (x > n - 8 && y < 7) || (x < 7 && y > n - 8)
      if (finder) continue
      if (rnd() > 0.52) g.fillRect(ox + x * cell, oy + y * cell, cell + 0.5, cell + 0.5)
    }
    for (const [fx, fy] of [[0, 0], [n - 7, 0], [0, n - 7]]) {
      g.fillStyle = INK; g.fillRect(ox + fx * cell, oy + fy * cell, cell * 7, cell * 7)
      g.fillStyle = '#FFFFFF'; g.fillRect(ox + (fx + 1) * cell, oy + (fy + 1) * cell, cell * 5, cell * 5)
      g.fillStyle = INK; g.fillRect(ox + (fx + 2) * cell, oy + (fy + 2) * cell, cell * 3, cell * 3)
    }
    // the code's lifetime
    g.fillStyle = '#E4E6E0'; roundRect(g, 48, 860, W - 96, 14, 7); g.fill()
    g.fillStyle = ORANGE; roundRect(g, 48, 860, (W - 96) * 0.62, 14, 7); g.fill()
    g.fillStyle = '#6B6F68'; g.font = '500 28px Inter, sans-serif'; g.fillText(ph.once, 48, 924)
    // membership pill
    g.fillStyle = '#E5F4E4'; roundRect(g, 48, 980, W - 96, 120, 28); g.fill()
    g.fillStyle = '#1E7A3C'; g.font = '700 32px Manrope, Inter, sans-serif'; g.fillText(ph.active, 84, 1036)
    g.font = '500 26px Inter, sans-serif'; g.fillText(ph.until, 84, 1078)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    return t
  }, [ph])
}

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r)
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath()
}

function Phone({ ph }: { ph: Dict['phone'] }) {
  const tex = useScreenTexture(ph)
  return (
    <group>
      <RoundedBox args={[1.7, 3.4, 0.16]} radius={0.2} smoothness={6}>
        <meshPhysicalMaterial color="#1B1E22" metalness={0.6} roughness={0.25} clearcoat={1} clearcoatRoughness={0.15} />
      </RoundedBox>
      <mesh position={[0, 0, 0.082]}>
        <planeGeometry args={[1.56, 3.12]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      {/* the scan line, moving over the code */}
      <ScanLine />
    </group>
  )
}

function ScanLine() {
  const ref = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (!ref.current) return
    const t = reduced ? 0.5 : (Math.sin(clock.elapsedTime * 1.6) + 1) / 2
    ref.current.position.y = 0.95 - t * 1.3
    ;(ref.current.material as THREE.MeshBasicMaterial).opacity = 0.35 + 0.3 * Math.sin(clock.elapsedTime * 3.2) ** 2
  })
  return (
    <mesh ref={ref} position={[0, 0.3, 0.09]}>
      <planeGeometry args={[1.3, 0.035]} />
      <meshBasicMaterial color={ORANGE} transparent opacity={0.5} toneMapped={false} />
    </mesh>
  )
}

function Dumbbell(props: ThreeElements['group']) {
  const metal = <meshPhysicalMaterial color={ORANGE} metalness={0.35} roughness={0.3} clearcoat={0.8} />
  const dark = <meshPhysicalMaterial color="#2A2E33" metalness={0.8} roughness={0.35} />
  return (
    <group {...props}>
      <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.06, 0.06, 1.3, 24]} />{dark}</mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 0.48, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.3, 0.3, 0.16, 40]} />{metal}</mesh>
          <mesh position={[s * 0.62, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.22, 0.22, 0.12, 40]} />{metal}</mesh>
        </group>
      ))}
    </group>
  )
}

function Scene({ ph }: { ph: Dict['phone'] }) {
  const rig = useRef<THREE.Group>(null)
  const orbit = useRef<THREE.Group>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const scroll = useRef(0)
  useEffect(() => {
    const move = (e: PointerEvent) => { pointer.current = { x: e.clientX / innerWidth - 0.5, y: e.clientY / innerHeight - 0.5 } }
    const sc = () => { scroll.current = Math.min(1, scrollY / innerHeight) }
    addEventListener('pointermove', move); addEventListener('scroll', sc, { passive: true })
    return () => { removeEventListener('pointermove', move); removeEventListener('scroll', sc) }
  }, [])
  useFrame((_, dt) => {
    if (rig.current) {
      const tx = -0.35 + pointer.current.x * 0.5 + scroll.current * 0.9
      const ty = pointer.current.y * 0.3
      rig.current.rotation.y += (tx - rig.current.rotation.y) * Math.min(1, dt * 3)
      rig.current.rotation.x += (ty - rig.current.rotation.x) * Math.min(1, dt * 3)
    }
    if (orbit.current && !reduced) orbit.current.rotation.y += dt * 0.6
  })
  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 4, 5]} intensity={2.2} />
      <pointLight position={[-3, -1, 2]} color={ORANGE} intensity={18} distance={9} />
      <pointLight position={[2.5, 2, -2]} color="#8FB8FF" intensity={8} distance={8} />
      <group ref={rig}>
        <Float speed={reduced ? 0 : 1.4} rotationIntensity={0.25} floatIntensity={0.6}>
          <Phone ph={ph} />
        </Float>
        <group ref={orbit} rotation={[0.35, 0, 0.15]}>
          <Float speed={reduced ? 0 : 2} rotationIntensity={1.2} floatIntensity={0.4}>
            <Dumbbell position={[2.35, 0.4, 0]} rotation={[0.4, 0.6, 0.8]} scale={0.55} />
          </Float>
        </group>
        <Sparks />
      </group>
      <ContactShadows position={[0, -2.15, 0]} opacity={0.55} scale={7} blur={2.6} far={3} color="#000000" />
    </>
  )
}

/** Small glowing squares drifting around: the codes of the day. */
function Sparks() {
  const ref = useRef<THREE.InstancedMesh>(null)
  const pts = useMemo(() => Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2, r = 2.2 + ((i * 37) % 10) / 10
    return { a, r, y: ((i * 53) % 30) / 10 - 1.5, s: 0.03 + ((i * 17) % 5) / 100, v: 0.15 + ((i * 29) % 7) / 40 }
  }), [])
  const m = useMemo(() => new THREE.Object3D(), [])
  useFrame(({ clock }) => {
    if (!ref.current) return
    const t = reduced ? 0 : clock.elapsedTime
    pts.forEach((p, i) => {
      const a = p.a + t * p.v
      m.position.set(Math.cos(a) * p.r, p.y + Math.sin(t * 0.8 + i) * 0.12, Math.sin(a) * p.r * 0.6)
      m.rotation.set(t * 0.5 + i, t * 0.4, 0)
      m.scale.setScalar(p.s * 4)
      m.updateMatrix(); ref.current!.setMatrixAt(i, m.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, pts.length]}>
      <boxGeometry args={[0.25, 0.25, 0.25]} />
      <meshStandardMaterial color={ORANGE} emissive={ORANGE} emissiveIntensity={0.8} roughness={0.4} />
    </instancedMesh>
  )
}

export default function Hero3D({ t }: { t: Dict }) {
  // draw only while the hero is on screen and the tab is visible; otherwise the GPU and CPU rest
  const box = useRef<HTMLDivElement>(null)
  const [live, setLive] = useState(true)
  useEffect(() => {
    const el = box.current; if (!el) return
    let seen = true
    const upd = () => setLive(seen && document.visibilityState === 'visible')
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; upd() })
    io.observe(el); document.addEventListener('visibilitychange', upd)
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', upd) }
  }, [])
  return (
    <div ref={box} className="hero-canvas">
      <Canvas className="hero-canvas" dpr={[1, 1.5]} camera={{ position: [0, 0, 7.2], fov: 38 }} gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
        frameloop={reduced || !live ? 'demand' : 'always'} aria-label={t.canvas}>
        <Scene ph={t.phone} />
      </Canvas>
    </div>
  )
}
