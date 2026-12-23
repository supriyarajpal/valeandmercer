'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import * as THREE from 'three'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import type {
  GraphData, GraphNode, Detail, NewHomeDetail, LettingsDetail, CityDetail, BranchDetail, RootDetail, SpecGroup, InfoRow,
} from '@/lib/graphData'

const ForceGraph3D = dynamic(() => import('react-force-graph-3d'), {
  ssr: false,
  loading: () => (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(245,240,232,0.5)', fontFamily: 'var(--font-sans)', fontSize: 12, letterSpacing: '0.22em', textTransform: 'uppercase' }}>Loading map</div>
  ),
})

/* ------------------------------- palette ------------------------------- */
const IVORY = '#F5F0E8'
const GOLD = '#A0845C'
const GOLD_BRIGHT = '#D8B37C'
const SERIF = 'Cormorant Garamond, Georgia, serif'
const BG_HEX = 0x251a11
const ROOT_COLOR = '#F5E6C8'      // ivory-gold centre
const LETTINGS_COLOR = '#9A7B4F'  // cooler umber gold, a distinct group
const NODE_COLOR: Record<string, string> = { root: ROOT_COLOR, branch: GOLD_BRIGHT, city: GOLD_BRIGHT, property: GOLD }
const NODE_RADIUS: Record<string, number> = { root: 9, branch: 5.6, city: 4, property: 2.3 }
const LABEL_HEIGHT: Record<string, number> = { root: 8, branch: 6.6, city: 5.6, property: 3.7 }
function nodeColor(node: GraphNode): string {
  if (node.kind === 'property') return node.subtype === 'lettings' ? LETTINGS_COLOR : GOLD
  return NODE_COLOR[node.kind] ?? GOLD
}
// Intro reveal time (seconds) by level; scaled by the chosen intro length.
const REVEAL_AT: Record<string, number> = { root: 0, branch: 0.16, city: 0.32, property: 0.52 }
// Idle auto-rotate speed, radians per frame. TrackballControls has no built-in
// autoRotate, so the animation loop spins the camera by this much each frame.
const AUTO_ROTATE_SPEED = 0.0008

type BedBucket = '1' | '2' | '3+'
type Stage = 'live' | 'intro' | 'tour'

interface TrackballLike {
  target: THREE.Vector3
  minDistance: number
  maxDistance: number
  rotateSpeed: number
  zoomSpeed: number
  panSpeed: number
  staticMoving: boolean
  dynamicDampingFactor: number
  noRoll?: boolean
  update: () => void
}
interface FGMethods {
  controls: () => TrackballLike
  scene: () => THREE.Scene
  camera: () => THREE.PerspectiveCamera
  renderer: () => { toneMapping: number; toneMappingExposure: number }
  postProcessingComposer: () => { addPass: (p: unknown) => void } | undefined
  cameraPosition: (pos: { x: number; y: number; z: number }, lookAt?: { x: number; y: number; z: number }, ms?: number) => void
  zoomToFit: (ms?: number, px?: number) => void
  pauseAnimation: () => void
  resumeAnimation: () => void
}
interface NodeObj {
  group: THREE.Group; sphere: THREE.Mesh; halo?: THREE.Sprite; glow?: THREE.Sprite; ripple?: THREE.Sprite
  label?: THREE.Sprite; redrawLabel?: () => void; kind: string; dim: number
}

/* ----------------------------- three helpers ---------------------------- */
function makeLabelSprite(text: string, kind: string): { sprite: THREE.Sprite; redraw: () => void } {
  const upper = kind === 'branch' || kind === 'city' || kind === 'root'
  const h = LABEL_HEIGHT[kind] ?? 3.4
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false, opacity: 0, fog: false }))
  const draw = () => {
    const dpr = 2, fontPx = 34 * dpr
    const str = upper ? text.toUpperCase() : text
    const m = document.createElement('canvas').getContext('2d')!
    m.font = `400 ${fontPx}px ${SERIF}`; if (upper) m.letterSpacing = `${3 * dpr}px`
    const tw = Math.ceil(m.measureText(str).width), padX = 10 * dpr
    const cw = tw + padX * 2, ch = Math.ceil(fontPx * 1.5)
    const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch
    const ctx = cv.getContext('2d')!
    ctx.font = `400 ${fontPx}px ${SERIF}`; if (upper) ctx.letterSpacing = `${3 * dpr}px`
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.shadowColor = 'rgba(20,15,10,0.85)'; ctx.shadowBlur = 10; ctx.fillStyle = IVORY
    ctx.fillText(str, cw / 2 + (upper ? 1.5 * dpr : 0), ch / 2)
    const tex = new THREE.CanvasTexture(cv); tex.anisotropy = 4; tex.needsUpdate = true
    const mat = sprite.material as THREE.SpriteMaterial
    if (mat.map) mat.map.dispose()
    mat.map = tex; mat.needsUpdate = true
    sprite.scale.set(h * (cw / ch), h, 1)
  }
  draw()
  return { sprite, redraw: draw }
}

let GLOW_TEX: THREE.CanvasTexture | null = null
function glowTexture() {
  if (GLOW_TEX) return GLOW_TEX
  const cv = document.createElement('canvas'); cv.width = cv.height = 128
  const ctx = cv.getContext('2d')!
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(216,179,124,0.8)'); g.addColorStop(1, 'rgba(216,179,124,0)')
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128)
  GLOW_TEX = new THREE.CanvasTexture(cv); return GLOW_TEX
}
let HALO_TEX: THREE.CanvasTexture | null = null
function haloTexture() {
  if (HALO_TEX) return HALO_TEX
  const cv = document.createElement('canvas'); cv.width = cv.height = 128
  const ctx = cv.getContext('2d')!
  ctx.strokeStyle = 'rgba(216,179,124,0.9)'; ctx.lineWidth = 4
  ctx.beginPath(); ctx.arc(64, 64, 52, 0, Math.PI * 2); ctx.stroke()
  HALO_TEX = new THREE.CanvasTexture(cv); return HALO_TEX
}
function makeStarfield(count: number): THREE.Points {
  const geo = new THREE.BufferGeometry()
  const pos = new Float32Array(count * 3), col = new Float32Array(count * 3)
  const gold = new THREE.Color('#D8B37C'), ivory = new THREE.Color('#F5F0E8')
  for (let i = 0; i < count; i++) {
    const r = 320 + Math.random() * 520, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1)
    pos[i * 3] = r * Math.sin(ph) * Math.cos(th); pos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th); pos[i * 3 + 2] = r * Math.cos(ph)
    const c = Math.random() < 0.5 ? gold : ivory
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
  const mat = new THREE.PointsMaterial({ size: 2.4, sizeAttenuation: true, vertexColors: true, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })
  const pts = new THREE.Points(geo, mat); pts.renderOrder = -1; return pts
}

function parsePounds(s: string): number | null {
  const m = s.match(/£\s?([\d,]+)/); if (!m) return null
  const n = parseInt(m[1].replace(/[^\d]/g, ''), 10); return Number.isFinite(n) ? n : null
}
const gbp = (n: number) => '£' + n.toLocaleString('en-GB')

/* --------------------------------- main --------------------------------- */
export default function PropertyGraph({ data }: { data: GraphData }) {
  const fgRef = useRef<FGMethods | undefined>(undefined)
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const nodeObjs = useRef<Map<string, NodeObj>>(new Map())
  const starfieldRef = useRef<THREE.Points | null>(null)
  const bgGlowRef = useRef<THREE.Sprite | null>(null)
  const bloomRef = useRef<{ strength: number } | null>(null)
  const rafRef = useRef<number | null>(null)
  const clockRef = useRef(0)
  const introStartRef = useRef(0)
  const sceneReadyRef = useRef(false)
  const flyingUntilRef = useRef(0)   // suppress idle auto-rotate during camera tweens
  const lastInteractRef = useRef(0)  // last user camera interaction

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [hoverId, setHoverId] = useState<string | null>(null)
  const [dims, setDims] = useState({ w: 0, h: 0 })
  const [reduced, setReduced] = useState(false)
  const [lowPower, setLowPower] = useState(false)

  const [stage, setStage] = useState<Stage>('live')
  const [introPhase, setIntroPhase] = useState<'bloom' | 'caption'>('bloom')
  const [tourIndex, setTourIndex] = useState(0)
  const [tourPaused, setTourPaused] = useState(false)

  const [showNewHomes, setShowNewHomes] = useState(true)
  const [showLettings, setShowLettings] = useState(true)
  const [activeCity, setActiveCity] = useState<string | null>(null)
  const [beds, setBeds] = useState<Set<BedBucket>>(new Set())
  const [labelsOn, setLabelsOn] = useState(true)
  const [autoRotate, setAutoRotate] = useState(true)
  const [particlesOn, setParticlesOn] = useState(true)
  const [controlsOpen, setControlsOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [interacted, setInteracted] = useState(false)

  const graph = useMemo(() => ({
    nodes: data.nodes.map(n => ({ ...n, x: n.kind === 'root' ? 0 : (Math.random() - 0.5) * 8, y: n.kind === 'root' ? 0 : (Math.random() - 0.5) * 8, z: n.kind === 'root' ? 0 : (Math.random() - 0.5) * 8 })),
    links: data.links.map(l => ({ ...l })),
  }), [data])

  const { neighbors, parentOf, childrenOf } = useMemo(() => {
    const neighbors = new Map<string, Set<string>>(), parentOf = new Map<string, string>(), childrenOf = new Map<string, string[]>()
    for (const n of data.nodes) neighbors.set(n.id, new Set())
    for (const l of data.links) {
      neighbors.get(l.source)?.add(l.target); neighbors.get(l.target)?.add(l.source)
      parentOf.set(l.target, l.source)
      const arr = childrenOf.get(l.source) ?? []; arr.push(l.target); childrenOf.set(l.source, arr)
    }
    return { neighbors, parentOf, childrenOf }
  }, [data])

  const cities = useMemo(() => (data.details['root'] as RootDetail).cities, [data])
  const nodeById = useMemo(() => new Map(graph.nodes.map(n => [n.id, n])), [graph])

  // Portfolio stats for the intro caption, derived from the same data.
  const stats = useMemo(() => {
    let min = Infinity, max = -Infinity, props = 0
    for (const n of data.nodes) {
      if (n.kind !== 'property') continue
      props++
      if (n.subtype === 'newhome') { const d = data.details[n.id] as NewHomeDetail; const p = parsePounds(d.fromPrice); if (p != null) { min = Math.min(min, p); max = Math.max(max, p) } }
    }
    return { props, cities: cities.length, priceMin: Number.isFinite(min) ? min : 0, priceMax: Number.isFinite(max) ? max : 0 }
  }, [data, cities])

  // Ordered city nodes for the guided tour.
  const tourCities = useMemo(() => {
    const order = childrenOf.get('branch:new-homes') ?? []
    return order.filter(id => nodeById.get(id)?.kind === 'city')
  }, [childrenOf, nodeById])

  // Property/filter active set.
  const activeIds = useMemo(() => {
    const bedMatch = (b?: number[]) => {
      if (beds.size === 0) return true
      if (!b || b.length === 0) return true
      return b.some(n => (beds.has('1') && n === 1) || (beds.has('2') && n === 2) || (beds.has('3+') && n >= 3))
    }
    const set = new Set<string>()
    for (const n of data.nodes) {
      if (n.kind === 'root') { set.add(n.id); continue }
      if (n.id === 'branch:new-homes') { if (showNewHomes) set.add(n.id); continue }
      if (n.id === 'branch:lettings') { if (showLettings) set.add(n.id); continue }
      if (n.kind === 'city') { if (showNewHomes && (!activeCity || n.name === activeCity)) set.add(n.id); continue }
      if (n.subtype === 'newhome') { if (showNewHomes && (!activeCity || n.city === activeCity) && bedMatch(n.beds)) set.add(n.id); continue }
      if (n.subtype === 'lettings') { if (showLettings && !activeCity && bedMatch(n.beds)) set.add(n.id) }
    }
    return set
  }, [data, showNewHomes, showLettings, activeCity, beds])

  // Tour focus active set: the focused city, its properties, the hub and root.
  const tourActive = useMemo(() => {
    if (stage !== 'tour') return null
    const cid = tourCities[tourIndex]
    if (!cid) return null
    const s = new Set<string>(['root', 'branch:new-homes', cid])
    for (const ch of childrenOf.get(cid) ?? []) s.add(ch)
    return s
  }, [stage, tourCities, tourIndex, childrenOf])

  const hoverRef = useRef<string | null>(null); hoverRef.current = hoverId
  const selectRef = useRef<string | null>(null); selectRef.current = selectedId
  const activeRef = useRef(activeIds); activeRef.current = activeIds
  const tourActiveRef = useRef(tourActive); tourActiveRef.current = tourActive
  const labelsRef = useRef(labelsOn); labelsRef.current = labelsOn
  const particlesRef = useRef(particlesOn && !reduced); particlesRef.current = particlesOn && !reduced
  const reducedRef = useRef(reduced); reducedRef.current = reduced
  const autoRotateRef = useRef(autoRotate); autoRotateRef.current = autoRotate
  const stageRef = useRef(stage); stageRef.current = stage
  const introLenRef = useRef(7)

  /* --------- viewport / reduced motion / low power --------- */
  useEffect(() => {
    const read = () => setDims({ w: window.innerWidth, h: window.innerHeight })
    read(); window.addEventListener('resize', read); return () => window.removeEventListener('resize', read)
  }, [])
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const read = () => { setReduced(mq.matches); if (mq.matches) { setParticlesOn(false); setAutoRotate(false) } }
    read(); mq.addEventListener('change', read); return () => mq.removeEventListener('change', read)
  }, [])
  useEffect(() => {
    const touch = matchMedia('(pointer: coarse)').matches
    const cores = navigator.hardwareConcurrency || 8
    const low = touch || window.innerWidth < 768 || cores <= 4
    setLowPower(low); introLenRef.current = low ? 5 : 7
  }, [])

  /* --------- decide intro once per visit (client only) --------- */
  useEffect(() => {
    try {
      const seen = sessionStorage.getItem('vm-graph-intro')
      const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (!seen && !rm) { sessionStorage.setItem('vm-graph-intro', '1'); setStage('intro'); setIntroPhase('bloom') }
    } catch { /* storage blocked: just skip the intro */ }
  }, [])

  /* --------- deep link via hash --------- */
  useEffect(() => { const id = decodeURIComponent(window.location.hash.replace(/^#/, '')); if (id && data.details[id]) { setSelectedId(id); setStage('live') } }, [data])
  useEffect(() => {
    if (selectedId) history.replaceState(null, '', `#${encodeURIComponent(selectedId)}`)
    else if (window.location.hash) history.replaceState(null, '', window.location.pathname + window.location.search)
  }, [selectedId])

  /* --------- camera controller (trackball: free orbit + roll + dolly) --------- */
  const configControls = useCallback(() => {
    const c = fgRef.current?.controls(); if (!c) return
    c.minDistance = 40; c.maxDistance = 650
    c.rotateSpeed = 1.1; c.zoomSpeed = 1.1; c.panSpeed = 0.5
    c.staticMoving = false; c.dynamicDampingFactor = 0.12
    if ('noRoll' in c) c.noRoll = false
  }, [])

  // Centroid of the laid-out graph (the "centre of the graph", never a hub).
  const graphCentre = useCallback(() => {
    let x = 0, y = 0, z = 0, n = 0
    for (const nd of graph.nodes as Array<{ x?: number; y?: number; z?: number }>) { if (nd.x != null) { x += nd.x; y += nd.y ?? 0; z += nd.z ?? 0; n++ } }
    return n ? { x: x / n, y: y / n, z: z / n } : { x: 0, y: 0, z: 0 }
  }, [graph])

  // Low-level camera ops used by the on-screen pad (operate on the live camera
  // + trackball target; free in all axes, with the controls' damping).
  const cam = useMemo(() => ({
    orbit(dAz: number, dPol: number) {
      const fg = fgRef.current; if (!fg) return
      const c = fg.camera(), ctr = fg.controls(), t = ctr.target
      const offset = c.position.clone().sub(t)
      const dir = offset.clone().normalize()
      const right = dir.clone().cross(c.up).normalize()
      const q = new THREE.Quaternion().setFromAxisAngle(c.up.clone().normalize(), dAz).multiply(new THREE.Quaternion().setFromAxisAngle(right, dPol))
      offset.applyQuaternion(q); c.up.applyQuaternion(new THREE.Quaternion().setFromAxisAngle(right, dPol))
      c.position.copy(t).add(offset); c.lookAt(t); ctr.update()
      lastInteractRef.current = performance.now()
    },
    roll(d: number) {
      const fg = fgRef.current; if (!fg) return
      const c = fg.camera(), ctr = fg.controls()
      const dir = ctr.target.clone().sub(c.position).normalize()
      c.up.applyQuaternion(new THREE.Quaternion().setFromAxisAngle(dir, d)); c.lookAt(ctr.target); ctr.update()
      lastInteractRef.current = performance.now()
    },
    dolly(factor: number) {
      const fg = fgRef.current; if (!fg) return
      const c = fg.camera(), ctr = fg.controls()
      const offset = c.position.clone().sub(ctr.target)
      const len = Math.max(ctr.minDistance || 40, Math.min(ctr.maxDistance || 650, offset.length() * factor))
      offset.setLength(len); c.position.copy(ctr.target).add(offset); ctr.update()
      lastInteractRef.current = performance.now()
    },
  }), [])

  // Fit the whole graph with ~15% margin, looking at the graph centre.
  const fitView = useCallback((ms = 900) => {
    const fg = fgRef.current; if (!fg) return
    flyingUntilRef.current = performance.now() + ms + 250
    const pad = Math.round(Math.min(window.innerWidth, window.innerHeight) * 0.12)
    fg.zoomToFit(ms, pad)
  }, [])

  useEffect(() => {
    if (dims.w === 0 || sceneReadyRef.current) return
    let raf = 0, tries = 0
    const wait = () => {
      const fg = fgRef.current
      if (fg?.scene?.() && fg.camera?.()) { setupScene(fg); return }
      if (tries++ < 600) raf = requestAnimationFrame(wait)
    }
    const setupScene = (fg: FGMethods) => {
      sceneReadyRef.current = true
      const scene = fg.scene()
      scene.background = new THREE.Color(BG_HEX)
      scene.fog = new THREE.Fog(BG_HEX, 190, 620)
      // Tone mapping compresses highlights so colours never clip to white.
      try { const r = fg.renderer(); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05 } catch { /* keep default */ }
      // Faint umber glow behind the centre (in-scene so it parallaxes). Kept low
      // so it reads as depth, not as a flare.
      const bg = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: '#5A4128', transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }))
      bg.scale.set(620, 620, 1); bg.position.set(0, 0, -60); scene.add(bg); bgGlowRef.current = bg
      // Very soft bloom with a high luminance threshold: only the brightest
      // things (the ivory centre, and a hovered/selected node) glow. Gold
      // properties and cities stay below the threshold and do not bloom.
      try {
        const composer = fg.postProcessingComposer()
        if (composer) {
          const strength = lowPower ? 0.22 : 0.32
          const bloom = new UnrealBloomPass(new THREE.Vector2(dims.w, dims.h), strength, 0.32, 0.82)
          composer.addPass(bloom)
          composer.addPass(new OutputPass())
          bloomRef.current = { strength }
        }
      } catch { /* bloom is optional; the additive glow sprites still read as glow */ }
      configControls()
      if (stageRef.current === 'intro') startIntro()
      else fitView(700)
    }
    wait()
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dims.w])

  /* --------- starfield toggle --------- */
  useEffect(() => {
    const scene = fgRef.current?.scene(); if (!scene) return
    const want = particlesOn && !reduced
    if (want && !starfieldRef.current) { const sf = makeStarfield(lowPower ? 80 : 170); scene.add(sf); starfieldRef.current = sf }
    else if (!want && starfieldRef.current) { scene.remove(starfieldRef.current); starfieldRef.current.geometry.dispose(); (starfieldRef.current.material as THREE.Material).dispose(); starfieldRef.current = null }
  }, [particlesOn, reduced, lowPower, dims])

  /* --------- node objects --------- */
  const nodeThreeObject = useCallback((node: GraphNode) => {
    const existing = nodeObjs.current.get(node.id); if (existing) return existing.group
    const group = new THREE.Group()
    const r = NODE_RADIUS[node.kind] ?? 2.3, color = nodeColor(node)
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 16), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1, fog: true, toneMapped: true }))
    group.add(sphere)
    const obj: NodeObj = { group, sphere, kind: node.kind, dim: 1 }
    // Thin halo ring on the centre / hubs / cities (gold, not bright enough to bloom).
    if (node.kind !== 'property') {
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTexture(), color: GOLD_BRIGHT, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.NormalBlending, fog: false }))
      halo.scale.set(r * 3.1, r * 3.1, 1); halo.renderOrder = 1; group.add(halo); obj.halo = halo
    }
    // Soft glow: only the centre, and (on demand) a hovered/selected node, glow.
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: node.kind === 'root' ? ROOT_COLOR : GOLD_BRIGHT, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }))
    glow.scale.set(r * 4, r * 4, 1); glow.renderOrder = 1; group.add(glow); obj.glow = glow
    // ripple (only animated when selected)
    const ripple = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTexture(), color: GOLD_BRIGHT, transparent: true, opacity: 0, depthWrite: false, blending: THREE.NormalBlending, fog: false }))
    ripple.scale.set(r * 3, r * 3, 1); ripple.renderOrder = 2; group.add(ripple); obj.ripple = ripple
    const { sprite, redraw } = makeLabelSprite(node.name, node.kind)
    sprite.position.set(0, r + (LABEL_HEIGHT[node.kind] ?? 3.4) * 0.72, 0); sprite.renderOrder = 30; group.add(sprite); obj.label = sprite; obj.redrawLabel = redraw
    nodeObjs.current.set(node.id, obj)
    return group
  }, [])

  useEffect(() => { let d = false; document.fonts?.ready.then(() => { if (!d) nodeObjs.current.forEach(o => o.redrawLabel?.()) }); return () => { d = true } }, [])

  /* --------- camera helpers --------- */
  const nodePos = useCallback((id: string) => {
    const n = nodeById.get(id) as (GraphNode & { x?: number; y?: number; z?: number }) | undefined
    return n && n.x != null ? { x: n.x, y: n.y ?? 0, z: n.z ?? 0 } : null
  }, [nodeById])

  const flyTo = useCallback((id: string, ms = 1400) => {
    const pos = nodePos(id), fg = fgRef.current; if (!pos || !fg) return
    const d = Math.hypot(pos.x, pos.y, pos.z) || 1, ratio = 1 + 70 / d
    fg.cameraPosition({ x: pos.x * ratio, y: pos.y * ratio, z: pos.z * ratio }, pos, ms)
  }, [nodePos])

  useEffect(() => { if (selectedId && stageRef.current === 'live') { const t = setTimeout(() => flyTo(selectedId), 30); return () => clearTimeout(t) } }, [selectedId, flyTo])

  /* --------- intro --------- */
  const startIntro = useCallback(() => {
    const fg = fgRef.current; if (!fg) return
    introStartRef.current = performance.now()
    const len = introLenRef.current
    // Auto-rotate is gated to the live stage in the animation loop, so the
    // intro stage already suppresses it; no control flag to clear here.
    fg.cameraPosition({ x: 0, y: 0, z: 46 }, { x: 0, y: 0, z: 0 }, 0)
    // glide the camera back out as the graph blooms open
    setTimeout(() => fgRef.current?.cameraPosition({ x: 0, y: 36, z: 330 }, { x: 0, y: 0, z: 0 }, len * 1000), 60)
    // caption + buttons appear near the end
    setTimeout(() => { if (stageRef.current === 'intro') setIntroPhase('caption') }, (len - 1.4) * 1000)
  }, [])

  const finishIntro = useCallback((toTour = false) => {
    if (stageRef.current !== 'intro') return
    if (toTour) { startTourRef.current?.() ; return }
    setStage('live')
    fgRef.current?.zoomToFit(1100, 80)
    // Let the fit tween settle before the idle auto-rotate resumes (the loop
    // reads the live autoRotate/reduced state via refs).
    flyingUntilRef.current = performance.now() + 1100 + 250
  }, [])

  // skip intro with any click/key
  useEffect(() => {
    if (stage !== 'intro') return
    const skip = () => finishIntro(false)
    const onKey = () => skip()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [stage, finishIntro])

  /* --------- guided tour --------- */
  const startTourRef = useRef<(() => void) | null>(null)
  const tourTimer = useRef<number | null>(null)
  const goToTourCity = useCallback((i: number) => {
    const fg = fgRef.current; if (!fg || tourCities.length === 0) return
    const cid = tourCities[i % tourCities.length]
    const pos = nodePos(cid); if (!pos) return
    // orbit position around the centre at the city's azimuth, curving city to city
    const ang = Math.atan2(pos.z, pos.x)
    const dist = 150
    fg.cameraPosition({ x: Math.cos(ang) * dist + pos.x * 0.3, y: 70, z: Math.sin(ang) * dist + pos.z * 0.3 }, pos, 2600)
  }, [tourCities, nodePos])

  const startTour = useCallback(() => {
    if (tourCities.length === 0) { finishIntro(false); return }
    setSelectedId(null); setStage('tour'); setTourIndex(0); setTourPaused(false)
    // Tour stage suppresses idle auto-rotate (gated to the live stage in the loop).
    setTimeout(() => goToTourCity(0), 60)
  }, [tourCities, finishIntro, goToTourCity])
  startTourRef.current = startTour

  const exitTour = useCallback(() => {
    if (tourTimer.current) { clearTimeout(tourTimer.current); tourTimer.current = null }
    setStage('live')
    fgRef.current?.zoomToFit(1100, 80)
    // Let the fit tween settle before the idle auto-rotate resumes.
    flyingUntilRef.current = performance.now() + 1100 + 250
  }, [])

  // advance the tour on a timer (unless paused)
  useEffect(() => {
    if (stage !== 'tour' || tourPaused) return
    goToTourCity(tourIndex)
    tourTimer.current = window.setTimeout(() => {
      if (tourIndex + 1 >= tourCities.length) exitTour()
      else setTourIndex(i => i + 1)
    }, 4200)
    return () => { if (tourTimer.current) { clearTimeout(tourTimer.current); tourTimer.current = null } }
  }, [stage, tourPaused, tourIndex, tourCities.length, goToTourCity, exitTour])

  /* --------- first interaction (fades the hint) --------- */
  useEffect(() => {
    if (interacted) return
    const mark = () => setInteracted(true)
    window.addEventListener('pointerdown', mark, { once: true }); window.addEventListener('wheel', mark, { once: true, passive: true })
    return () => { window.removeEventListener('pointerdown', mark); window.removeEventListener('wheel', mark) }
  }, [interacted])

  /* --------- Esc closes panel / exits tour --------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { if (stageRef.current === 'tour') exitTour(); else setSelectedId(null) } }
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey)
  }, [exitTour])

  /* --------- animation loop --------- */
  useEffect(() => {
    const vec = new THREE.Vector3()
    const tick = () => {
      rafRef.current = requestAnimationFrame(tick)
      clockRef.current += 0.016
      const t = clockRef.current
      const cam = fgRef.current?.camera(); if (!cam) return
      // Idle auto-rotate. TrackballControls has no autoRotate property, so spin
      // the camera about its own up axis (which preserves free rotation in all
      // directions, including roll) when enabled, in the live stage, outside
      // reduced motion, and not during a camera tween or shortly after the user
      // moved the view.
      if (autoRotateRef.current && !reducedRef.current && stageRef.current === 'live') {
        const now = performance.now()
        if (now > flyingUntilRef.current && now - lastInteractRef.current > 1200) {
          const ctr = fgRef.current?.controls()
          if (ctr) {
            const off = cam.position.clone().sub(ctr.target)
            off.applyQuaternion(new THREE.Quaternion().setFromAxisAngle(cam.up.clone().normalize(), AUTO_ROTATE_SPEED))
            cam.position.copy(ctr.target).add(off)
            ctr.update()
          }
        }
      }
      if (starfieldRef.current && particlesRef.current) starfieldRef.current.rotation.y += 0.00022
      if (bgGlowRef.current) { const m = bgGlowRef.current.material as THREE.SpriteMaterial; m.opacity += (0.2 - m.opacity) * 0.05 }
      const pulse = reducedRef.current ? 0 : Math.sin(t * 1.0)

      const hid = hoverRef.current, sid = selectRef.current, focus = hid ?? sid
      const stg = stageRef.current
      const inIntro = stg === 'intro'
      const introT = inIntro ? (performance.now() - introStartRef.current) / 1000 : 0
      const introLen = introLenRef.current
      const effActive = stg === 'tour' ? tourActiveRef.current : activeRef.current
      const labelsEnabled = labelsRef.current && stg === 'live'

      nodeObjs.current.forEach((o, id) => {
        // intro staged reveal
        let reveal = 1
        if (inIntro) { const at = (REVEAL_AT[o.kind] ?? 0.52) * introLen; reveal = THREE.MathUtils.clamp((introT - at) / 1.1, 0, 1) }
        const isActive = !effActive || effActive.has(id)
        const inHi = !focus || id === focus || !!neighbors.get(focus)?.has(id)
        const base = (isActive ? 1 : 0.14) * (inHi ? 1 : 0.32)
        const target = base * reveal
        o.dim += (target - o.dim) * (inIntro ? 0.1 : 0.15)
        ;(o.sphere.material as THREE.MeshBasicMaterial).opacity = o.dim
        // Subtle centre pulse: scale only, no brightness flare.
        const rootPulse = o.kind === 'root' && !inIntro ? 1 + pulse * 0.035 : 1
        o.sphere.scale.setScalar((inIntro ? 0.4 + 0.6 * reveal : 1) * rootPulse)
        if (o.halo) {
          const hm = o.halo.material as THREE.SpriteMaterial
          hm.opacity = 0.4 * o.dim
          const hb = (NODE_RADIUS[o.kind] ?? 2.3) * 3.1
          o.halo.scale.setScalar(o.kind === 'root' ? hb * (1 + pulse * 0.08) : hb)
        }

        o.group.getWorldPosition(vec)
        const dist = cam.position.distanceTo(vec)

        if (o.glow) {
          const gm = o.glow.material as THREE.SpriteMaterial
          // Only the centre (constant, no flare) and a hovered/selected node glow.
          if (o.kind === 'root') gm.opacity = 0.3 * Math.max(o.dim, inIntro ? reveal : 0)
          else if (o.kind === 'property') { const on = id === hid || id === sid; gm.opacity += ((on ? 0.55 : 0) - gm.opacity) * 0.2 }
          else { const on = id === hid || id === sid; gm.opacity += ((on ? 0.5 : 0) - gm.opacity) * 0.2 }
        }
        // ripple on the selected node
        if (o.ripple) {
          const rm = o.ripple.material as THREE.SpriteMaterial
          if (id === sid && !reducedRef.current && stg === 'live') {
            const ph = (t * 0.6) % 1
            const base3 = NODE_RADIUS[o.kind] ?? 2.3
            o.ripple.scale.setScalar(base3 * (3 + ph * 6))
            rm.opacity = (1 - ph) * 0.5
          } else rm.opacity += (0 - rm.opacity) * 0.2
        }
        if (o.label) {
          const lm = o.label.material as THREE.SpriteMaterial
          const close = dist < 150
          let show = labelsEnabled && isActive
          if (o.kind === 'property') show = labelsEnabled && isActive && (id === hid || id === sid || (focus ? !!neighbors.get(focus)?.has(id) : false) || close)
          const distFade = THREE.MathUtils.clamp(1 - (dist - 260) / 760, 0.1, 1)
          const targetOp = show ? distFade * Math.max(o.dim, 0.35) : 0
          lm.opacity += (targetOp - lm.opacity) * 0.2
          o.label.visible = lm.opacity > 0.02
        }
      })
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }
  }, [neighbors])

  /* --------- pause when tab hidden --------- */
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) { fgRef.current?.pauseAnimation(); if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null } }
      else { fgRef.current?.resumeAnimation(); if (!rafRef.current) rafRef.current = requestAnimationFrame(function l() { rafRef.current = requestAnimationFrame(l) }) }
    }
    document.addEventListener('visibilitychange', onVis); return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  /* --------- link accessors --------- */
  const linkColor = useCallback((l: { source: string | { id: string }; target: string | { id: string } }) => {
    const s = typeof l.source === 'object' ? l.source.id : l.source, tg = typeof l.target === 'object' ? l.target.id : l.target
    const focus = hoverId ?? selectedId
    const eff = stage === 'tour' ? tourActive : activeIds
    const activeLink = !eff || (eff.has(s) && eff.has(tg))
    if (focus && (s === focus || tg === focus)) return 'rgba(232,199,142,0.95)'
    if (!activeLink) return 'rgba(216,179,124,0.05)'
    if (focus) return 'rgba(216,179,124,0.1)'
    return 'rgba(216,179,124,0.22)'
  }, [hoverId, selectedId, activeIds, stage, tourActive])
  const linkWidth = useCallback((l: { source: string | { id: string }; target: string | { id: string } }) => {
    const s = typeof l.source === 'object' ? l.source.id : l.source, tg = typeof l.target === 'object' ? l.target.id : l.target
    const focus = hoverId ?? selectedId
    return focus && (s === focus || tg === focus) ? 1.1 : 0.4
  }, [hoverId, selectedId])
  const linkParticles = useCallback((l: { source: string | { id: string }; target: string | { id: string } }) => {
    if (reduced || !particlesOn) return 0
    const s = typeof l.source === 'object' ? l.source.id : l.source, tg = typeof l.target === 'object' ? l.target.id : l.target
    const focus = hoverId ?? selectedId
    if (focus && (s === focus || tg === focus)) return 3
    const eff = stage === 'tour' ? tourActive : activeIds
    return !eff || (eff.has(s) && eff.has(tg)) ? (lowPower ? 1 : 1) : 0
  }, [reduced, particlesOn, hoverId, selectedId, activeIds, stage, tourActive, lowPower])

  /* --------- handlers --------- */
  const onNodeClick = useCallback((n: GraphNode) => { if (stageRef.current === 'intro') { finishIntro(false); return } if (stageRef.current === 'tour') return; setSelectedId(n.id) }, [finishIntro])
  const onNodeHover = useCallback((n: GraphNode | null) => { setHoverId(n ? n.id : null); if (wrapRef.current) wrapRef.current.style.cursor = n ? 'pointer' : 'grab' }, [])
  const resetView = useCallback(() => { setSelectedId(null); setActiveCity(null); setBeds(new Set()); setShowNewHomes(true); setShowLettings(true); setQuery(''); fgRef.current?.zoomToFit(900, 80) }, [])
  const toggleFullscreen = useCallback(() => { const el = wrapRef.current; if (!el) return; if (!document.fullscreenElement) el.requestFullscreen?.(); else document.exitFullscreen?.() }, [])
  const runSearch = useCallback(() => {
    const q = query.trim().toLowerCase(); if (!q) return
    const hit = data.nodes.find(n => { if (n.kind !== 'property') return false; const d = data.details[n.id] as NewHomeDetail | LettingsDetail; const hay = d.kind === 'newhome' ? `${d.heading} ${d.city}` : `${d.street} ${d.area}`; return hay.toLowerCase().includes(q) })
    if (hit) { setStage('live'); setSelectedId(hit.id); setControlsOpen(false) }
  }, [query, data])
  const toggleBed = useCallback((b: BedBucket) => setBeds(prev => { const n = new Set(prev); if (n.has(b)) n.delete(b); else n.add(b); return n }), [])

  const siblings = useCallback((id: string): string[] => { const p = parentOf.get(id); if (!p) return []; return (childrenOf.get(p) ?? []).filter(cid => nodeById.get(cid)?.kind === 'property') }, [parentOf, childrenOf, nodeById])
  const stepProperty = useCallback((dir: 1 | -1) => { if (!selectedId) return; const sib = siblings(selectedId); if (sib.length < 2) return; const i = sib.indexOf(selectedId); setSelectedId(sib[(i + dir + sib.length) % sib.length]) }, [selectedId, siblings])

  const selected: Detail | null = selectedId ? data.details[selectedId] ?? null : null
  const selSiblings = selectedId && selected && (selected.kind === 'newhome' || selected.kind === 'lettings') ? siblings(selectedId) : []

  // tour caption
  const tourCityDetail = stage === 'tour' ? (data.details[tourCities[tourIndex]] as CityDetail | undefined) : undefined
  const tourRange = tourCityDetail ? priceRangeOf(tourCityDetail) : null

  const overlayActive = stage === 'intro' || stage === 'tour'

  return (
    <div ref={wrapRef} style={{ position: 'fixed', inset: 0, zIndex: 0, overflow: 'hidden', cursor: 'grab', fontFamily: 'var(--font-sans)', background: '#241a12' }}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div aria-hidden className="vm-g-grain" />
      <div aria-hidden className="vm-g-vignette" />

      {/* wordmark + hint */}
      <div style={{ position: 'absolute', top: 'clamp(24px,3vw,30px)', left: 'clamp(24px,4vw,36px)', zIndex: 6, pointerEvents: 'none', opacity: overlayActive ? 0 : 1, transition: 'opacity 0.8s cubic-bezier(0.22,1,0.36,1)' }}>
        <div style={{ fontFamily: 'var(--font-serif)', fontWeight: 300, fontSize: 'clamp(18px,2.3vw,25px)', letterSpacing: '0.02em', color: IVORY }}>Vale <span style={{ color: GOLD_BRIGHT, fontStyle: 'italic' }}>&amp;</span> Mercer</div>
        <div style={{ fontSize: 10, letterSpacing: '0.24em', textTransform: 'uppercase', color: 'rgba(245,240,232,0.5)', marginTop: 6 }}>Portfolio map</div>
        <div className="vm-g-hint" style={{ opacity: interacted ? 0 : 1 }}>Drag to orbit, scroll or pinch to zoom, tap a node to open it.</div>
      </div>

      {/* controls (hidden during intro/tour) */}
      {stage === 'live' && (
        <ControlsPanel open={controlsOpen} setOpen={setControlsOpen} showNewHomes={showNewHomes} setShowNewHomes={setShowNewHomes} showLettings={showLettings} setShowLettings={setShowLettings} cities={cities} activeCity={activeCity} setActiveCity={setActiveCity} beds={beds} toggleBed={toggleBed} labelsOn={labelsOn} setLabelsOn={setLabelsOn} autoRotate={autoRotate} setAutoRotate={setAutoRotate} reduced={reduced} particlesOn={particlesOn} setParticlesOn={setParticlesOn} query={query} setQuery={setQuery} runSearch={runSearch} resetView={resetView} toggleFullscreen={toggleFullscreen} />
      )}

      {/* legend */}
      <div className="vm-g-legend" aria-hidden style={{ opacity: overlayActive ? 0 : 1, transition: 'opacity 0.8s cubic-bezier(0.22,1,0.36,1)' }}>
        {[[ROOT_COLOR, 'Centre'], [GOLD_BRIGHT, 'City'], [GOLD, 'Property'], [LETTINGS_COLOR, 'Lettings']].map(([c, l]) => (
          <span key={l} style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}><span style={{ width: 9, height: 9, borderRadius: '50%', background: c as string, boxShadow: `0 0 8px ${c}` }} />{l}</span>
        ))}
      </div>

      {dims.w > 0 && (
        <ForceGraph3D
          ref={fgRef as never}
          graphData={graph}
          width={dims.w}
          height={dims.h}
          backgroundColor="#241a12"
          showNavInfo={false}
          nodeThreeObject={nodeThreeObject as never}
          nodeThreeObjectExtend={false}
          nodeLabel={(() => '') as never}
          linkColor={linkColor as never}
          linkWidth={linkWidth as never}
          linkOpacity={0.6}
          linkDirectionalParticles={linkParticles as never}
          linkDirectionalParticleWidth={1.4}
          linkDirectionalParticleSpeed={0.006}
          linkDirectionalParticleColor={(() => 'rgba(242,228,196,0.9)') as never}
          enableNodeDrag={false}
          controlType="trackball"
          warmupTicks={0}
          cooldownTime={reduced ? 1500 : (lowPower ? 4000 : 5200)}
          onNodeClick={onNodeClick as never}
          onNodeHover={onNodeHover as never}
          onBackgroundClick={(() => { if (stageRef.current === 'intro') finishIntro(false); else setSelectedId(null) }) as never}
          onEngineStop={() => { if (stageRef.current === 'live') { fgRef.current?.zoomToFit(800, 80); flyingUntilRef.current = performance.now() + 800 + 250 } configControls() }}
        />
      )}

      {/* INTRO overlay */}
      {stage === 'intro' && (
        <div className="vm-g-intro" onClick={() => finishIntro(false)}>
          <div className="vm-g-intro-inner" onClick={e => e.stopPropagation()} style={{ pointerEvents: introPhase === 'caption' ? 'auto' : 'none' }}>
            <div className="vm-g-intro-title">Vale <span style={{ color: GOLD_BRIGHT, fontStyle: 'italic' }}>&amp;</span> Mercer</div>
            <div className="vm-g-intro-sub">Est. London</div>
            {introPhase === 'caption' && (
              <div className="vm-g-intro-caption">
                <div className="vm-g-intro-stats">
                  <Stat value={stats.props} label="Properties" />
                  <Stat value={stats.cities} label="Cities" />
                  <Stat value={stats.priceMin} prefix="From " money label="New homes from" />
                </div>
                <div className="vm-g-intro-range">New homes from <CountUp to={stats.priceMin} money /> to <CountUp to={stats.priceMax} money /></div>
                <div className="vm-g-intro-actions">
                  <button type="button" className="vm-g-btn-gold" onClick={() => finishIntro(true)}>Take the tour</button>
                  <button type="button" className="vm-g-btn-ghost" onClick={() => finishIntro(false)}>Explore</button>
                </div>
              </div>
            )}
          </div>
          {introPhase === 'bloom' && <div className="vm-g-skip">Click or press any key to skip</div>}
        </div>
      )}

      {/* TOUR overlay */}
      {stage === 'tour' && tourCityDetail && (
        <div className="vm-g-tour">
          <div className="vm-g-tour-card">
            <div className="vm-g-tour-eyebrow">Guided tour · {tourIndex + 1} / {tourCities.length}</div>
            <div className="vm-g-tour-city">{tourCityDetail.name}</div>
            <div className="vm-g-tour-caption">{tourCityDetail.properties.length} {tourCityDetail.properties.length === 1 ? 'development' : 'developments'}{tourRange ? ` · ${tourRange}` : ''}</div>
            <div className="vm-g-tour-progress"><span style={{ width: `${((tourIndex + 1) / tourCities.length) * 100}%` }} /></div>
            <div className="vm-g-tour-actions">
              <button type="button" onClick={() => setTourPaused(p => !p)}>{tourPaused ? 'Resume' : 'Pause'}</button>
              <button type="button" onClick={exitTour}>Exit</button>
            </div>
          </div>
        </div>
      )}

      {selected && stage === 'live' && (
        <>
          <div className="vm-g-scrim" onClick={() => setSelectedId(null)} aria-hidden />
          <aside className="vm-g-panel" role="dialog" aria-modal="false" aria-label="Details">
            <button type="button" className="vm-g-close" aria-label="Close" onClick={() => setSelectedId(null)}><span aria-hidden>×</span></button>
            <div className="vm-g-panel-scroll">
              <PanelBody detail={selected} />
              {selSiblings.length > 1 && (
                <div className="vm-g-stepper">
                  <button type="button" onClick={() => stepProperty(-1)} aria-label="Previous property">← Previous</button>
                  <button type="button" onClick={() => stepProperty(1)} aria-label="Next property">Next →</button>
                </div>
              )}
            </div>
          </aside>
        </>
      )}
    </div>
  )
}

function priceRangeOf(c: CityDetail): string | null {
  const nums = c.properties.map(p => parsePounds(p.price)).filter((n): n is number => n != null)
  if (nums.length === 0) return null
  const min = Math.min(...nums), max = Math.max(...nums)
  return min === max ? `From ${gbp(min)}` : `From ${gbp(min)} to ${gbp(max)}`
}

/* ----------------------------- count-up ------------------------------ */
function CountUp({ to, money, prefix }: { to: number; money?: boolean; prefix?: string }) {
  const [v, setV] = useState(0)
  useEffect(() => {
    let raf = 0; const start = performance.now(); const dur = 1500
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / dur); const e = 1 - Math.pow(1 - p, 3)
      setV(Math.round(to * e)); if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf)
  }, [to])
  return <>{prefix ?? ''}{money ? gbp(v) : v.toLocaleString('en-GB')}</>
}
function Stat({ value, label, money, prefix }: { value: number; label: string; money?: boolean; prefix?: string }) {
  return (
    <div className="vm-g-stat">
      <div className="vm-g-stat-num"><CountUp to={value} money={money} prefix={prefix} /></div>
      <div className="vm-g-stat-label">{label}</div>
    </div>
  )
}

/* ------------------------------ controls UI ------------------------------ */
interface ControlsProps {
  open: boolean; setOpen: (v: boolean) => void
  showNewHomes: boolean; setShowNewHomes: (v: boolean) => void
  showLettings: boolean; setShowLettings: (v: boolean) => void
  cities: string[]; activeCity: string | null; setActiveCity: (v: string | null) => void
  beds: Set<BedBucket>; toggleBed: (b: BedBucket) => void
  labelsOn: boolean; setLabelsOn: (v: boolean) => void
  autoRotate: boolean; setAutoRotate: (v: boolean) => void; reduced: boolean
  particlesOn: boolean; setParticlesOn: (v: boolean) => void
  query: string; setQuery: (v: string) => void; runSearch: () => void
  resetView: () => void; toggleFullscreen: () => void
}
function ControlsPanel(p: ControlsProps) {
  return (
    <div className="vm-g-controls" data-open={p.open ? 'true' : 'false'}>
      <button type="button" className="vm-g-controls-toggle" aria-label="Controls" aria-expanded={p.open} onClick={() => p.setOpen(!p.open)}><span aria-hidden>{p.open ? '×' : '☰'}</span><span className="vm-g-controls-toggle-label">Controls</span></button>
      <div className="vm-g-controls-body">
        <form onSubmit={e => { e.preventDefault(); p.runSearch() }} className="vm-g-search">
          <input value={p.query} onChange={e => p.setQuery(e.target.value)} placeholder="Search street or city" aria-label="Search" inputMode="search" />
          <button type="submit" aria-label="Search">→</button>
        </form>
        <CGroup label="Show"><Toggle on={p.showNewHomes} onClick={() => p.setShowNewHomes(!p.showNewHomes)}>New Homes</Toggle><Toggle on={p.showLettings} onClick={() => p.setShowLettings(!p.showLettings)}>Lettings</Toggle></CGroup>
        <CGroup label="City"><div className="vm-g-chips">{p.cities.map(c => <button key={c} type="button" className="vm-g-chip" data-on={p.activeCity === c ? 'true' : 'false'} onClick={() => p.setActiveCity(p.activeCity === c ? null : c)}>{c}</button>)}</div></CGroup>
        <CGroup label="Bedrooms"><div className="vm-g-chips">{(['1', '2', '3+'] as BedBucket[]).map(b => <button key={b} type="button" className="vm-g-chip" data-on={p.beds.has(b) ? 'true' : 'false'} onClick={() => p.toggleBed(b)}>{b}</button>)}</div></CGroup>
        <CGroup label="Display"><Toggle on={p.labelsOn} onClick={() => p.setLabelsOn(!p.labelsOn)}>Labels</Toggle><Toggle on={p.autoRotate} onClick={() => p.setAutoRotate(!p.autoRotate)} disabled={p.reduced}>Auto rotate</Toggle><Toggle on={p.particlesOn} onClick={() => p.setParticlesOn(!p.particlesOn)} disabled={p.reduced}>Particles</Toggle></CGroup>
        <div className="vm-g-controls-actions"><button type="button" onClick={p.resetView}>Reset view</button><button type="button" onClick={p.toggleFullscreen}>Fullscreen</button></div>
      </div>
    </div>
  )
}
function CGroup({ label, children }: { label: string; children: React.ReactNode }) { return <div className="vm-g-group"><div className="vm-g-group-label">{label}</div><div className="vm-g-group-body">{children}</div></div> }
function Toggle({ on, onClick, children, disabled }: { on: boolean; onClick: () => void; children: React.ReactNode; disabled?: boolean }) { return <button type="button" className="vm-g-toggle" data-on={on ? 'true' : 'false'} disabled={disabled} onClick={onClick} aria-pressed={on}><span className="vm-g-toggle-dot" />{children}</button> }

/* -------------------------------- panel ---------------------------------- */
function PanelBody({ detail }: { detail: Detail }) {
  switch (detail.kind) {
    case 'newhome': return <NewHomePanel d={detail} />
    case 'lettings': return <LettingsPanel d={detail} />
    case 'city': return <CityPanel d={detail} />
    case 'branch': return <BranchPanel d={detail} />
    case 'root': return <RootPanel d={detail} />
  }
}
function NewHomePanel({ d }: { d: NewHomeDetail }) {
  return (
    <>
      {d.gallery[0] && <Hero src={d.gallery[0]} alt={d.heading} />}
      <Eyebrow>New Homes{d.city ? ` · ${d.city}` : ''}</Eyebrow>
      <PanelTitle>{d.heading}</PanelTitle>
      <Price>{d.fromPrice}</Price>
      <ChipRow>{d.bedrooms && <Chip>{d.bedrooms}</Chip>}{d.tenure && <Chip>{d.tenure}</Chip>}{d.completion && <Chip>Completion {d.completion}</Chip>}{d.sizeRange && <Chip>{d.sizeRange}</Chip>}</ChipRow>
      {d.keyFacts.length > 0 && <Collapsible title="Key facts" open><Bullets items={d.keyFacts} /></Collapsible>}
      {d.info.length > 0 && <Collapsible title="Property information"><Rows rows={d.info} /></Collapsible>}
      {(d.headline || d.description) && <Collapsible title="Description" open>{d.headline && <Lead>{d.headline}</Lead>}{d.description && <Prose text={d.description} />}</Collapsible>}
      {(d.amenityGroups || d.amenities) && <Collapsible title="Amenities">{d.amenityGroups ? d.amenityGroups.map(g => <GroupBlock key={g.heading} group={g} />) : d.amenities && <Bullets items={d.amenities} />}</Collapsible>}
      {d.specification && <Collapsible title="Specification">{d.specification.map(g => <GroupBlock key={g.heading} group={g} />)}</Collapsible>}
      {(d.locationNotes || d.nearestStation) && <Collapsible title="Location and transport">{d.locationNotes && <Prose text={d.locationNotes} />}{d.nearestStation && <Rows rows={[{ label: 'Nearest station', value: d.nearestStation.detail ? `${d.nearestStation.name} · ${d.nearestStation.detail}` : d.nearestStation.name }]} />}</Collapsible>}
      {d.lifestyle && <Collapsible title={d.lifestyle.heading}><Prose text={d.lifestyle.body} /></Collapsible>}
      {d.marketDetails && <Collapsible title={d.marketDetails.heading}><Prose text={d.marketDetails.body} /></Collapsible>}
      {d.paymentPlan && <Collapsible title="Payment plan"><Prose text={d.paymentPlan} /></Collapsible>}
      {d.warranty && <Collapsible title="Warranty"><Prose text={d.warranty} /></Collapsible>}
      {d.faqs && <Collapsible title="Questions">{d.faqs.map(f => (<div key={f.q} style={{ marginBottom: 14 }}><div style={{ color: IVORY, fontSize: 14, marginBottom: 5 }}>{f.q}</div><div style={{ color: 'rgba(245,240,232,0.68)', fontSize: 13.5, lineHeight: 1.7 }}>{f.a}</div></div>))}</Collapsible>}
      {d.gallery.length > 0 && <Collapsible title="Gallery"><Thumbs images={d.gallery} alt={d.heading} /></Collapsible>}
      <OpenPage href={d.openHref} label="Open property page" />
    </>
  )
}
function LettingsPanel({ d }: { d: LettingsDetail }) {
  const facts: InfoRow[] = [{ label: 'Rent', value: `${d.rent}${d.rentPW ? ` · ${d.rentPW}` : ''}` }, { label: 'Bedrooms', value: String(d.beds) }, { label: 'Bathrooms', value: String(d.baths) }]
  if (d.sqft != null) facts.push({ label: 'Size', value: `${d.sqft.toLocaleString('en-GB')} sq ft` })
  if (d.floor) facts.push({ label: 'Floor', value: d.floor })
  facts.push({ label: 'Available', value: d.available }); if (d.epc) facts.push({ label: 'EPC', value: d.epc })
  if (d.compliance?.councilTax) facts.push({ label: 'Council tax', value: d.compliance.councilTax })
  facts.push({ label: 'Holding deposit', value: d.holdingDeposit }); facts.push({ label: 'Security deposit', value: d.securityDeposit })
  const income: InfoRow[] = [{ label: 'Rent (pcm)', value: d.income.rentPM }, { label: 'UK income', value: d.income.ukIncome }, { label: 'UK guarantor', value: d.income.ukGuarantor }, { label: 'Overseas guarantor', value: d.income.foreignGuarantor }, { label: 'Adverse credit', value: d.income.adverseCredit }]
  return (
    <>
      {d.gallery[0] && <Hero src={d.gallery[0]} alt={d.street} />}
      <Eyebrow>Lettings · {d.listingType}</Eyebrow>
      <PanelTitle>{d.street}</PanelTitle>
      <Price>{d.rent}{d.rentPW ? <span style={{ color: 'rgba(245,240,232,0.55)', fontSize: 15 }}>{`  ${d.rentPW}`}</span> : null}</Price>
      <ChipRow><Chip>{d.area}</Chip><Chip>{d.beds} bed</Chip><Chip>{d.baths} bath</Chip></ChipRow>
      {d.keyFeatures.length > 0 && <Collapsible title="Key facts" open><Bullets items={d.keyFeatures} /></Collapsible>}
      <Collapsible title="Property information"><Rows rows={facts} /></Collapsible>
      {(d.headline || d.description) && <Collapsible title="Description" open>{d.headline && <Lead>{d.headline}</Lead>}{d.description && <Prose text={d.description} />}</Collapsible>}
      {(d.tags.length > 0 || d.amenities) && <Collapsible title="Amenities">{d.tags.length > 0 && <ChipRow>{d.tags.map(t => <Chip key={t}>{t}</Chip>)}</ChipRow>}{d.amenities && <div style={{ marginTop: d.tags.length ? 14 : 0 }}><Prose text={d.amenities} /></div>}</Collapsible>}
      {(d.location || d.nearby.length > 0) && <Collapsible title="Location and transport">{d.location && <Prose text={d.location} />}{d.nearby.length > 0 && <Rows rows={d.nearby.map(n => ({ label: n.kind, value: `${n.name} · ${n.distance}` }))} />}</Collapsible>}
      <Collapsible title="Income requirements"><Rows rows={income} /></Collapsible>
      {d.gallery.length > 0 && <Collapsible title="Gallery"><Thumbs images={d.gallery} alt={d.street} /></Collapsible>}
      <OpenPage href={d.openHref} label="Open property page" />
    </>
  )
}
function CityPanel({ d }: { d: CityDetail }) {
  return (<>
    <Eyebrow>New Homes · City</Eyebrow><PanelTitle>{d.name}</PanelTitle>{d.fromPrice && <Price>{d.fromPrice}</Price>}
    <Lead>{d.properties.length} {d.properties.length === 1 ? 'development' : 'developments'} in {d.name}.</Lead>
    <Collapsible title="Developments" open><LinkList items={d.properties.map(x => ({ title: x.title, subtitle: x.price, href: x.href }))} /></Collapsible>
    {d.openHref && <OpenPage href={d.openHref} label={`Open ${d.name} page`} />}
  </>)
}
function BranchPanel({ d }: { d: BranchDetail }) {
  return (<><Eyebrow>Branch</Eyebrow><PanelTitle>{d.name}</PanelTitle><Lead>{d.summary}</Lead><Collapsible title="Properties" open><LinkList items={d.properties.map(x => ({ title: x.title, subtitle: x.subtitle, href: x.href }))} /></Collapsible><OpenPage href={d.openHref} label={`Open ${d.name} page`} /></>)
}
function RootPanel({ d }: { d: RootDetail }) {
  return (<><Eyebrow>Portfolio</Eyebrow><PanelTitle>{d.name}</PanelTitle><Lead>{d.summary}</Lead><Collapsible title="At a glance" open><Rows rows={[{ label: 'New homes', value: String(d.newHomesCount) }, { label: 'Lettings', value: String(d.lettingsCount) }, { label: 'Cities', value: d.cities.join(', ') }]} /></Collapsible><OpenPage href={d.openHref} label="Open home page" /></>)
}

/* ------------------------------ primitives ------------------------------- */
function Hero({ src, alt }: { src: string; alt: string }) { /* eslint-disable-next-line @next/next/no-img-element */ return <div className="vm-g-hero"><img src={src} alt={alt} loading="lazy" decoding="async" /></div> }
function Eyebrow({ children }: { children: React.ReactNode }) { return <div className="vm-g-eyebrow">{children}</div> }
function PanelTitle({ children }: { children: React.ReactNode }) { return <h2 className="vm-g-title">{children}</h2> }
function Price({ children }: { children: React.ReactNode }) { return <div className="vm-g-price">{children}</div> }
function ChipRow({ children }: { children: React.ReactNode }) { return <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16, padding: '0 clamp(20px,3.2vw,30px)' }}>{children}</div> }
function Chip({ children }: { children: React.ReactNode }) { return <span className="vm-g-pill">{children}</span> }
function Lead({ children }: { children: React.ReactNode }) { return <p style={{ fontSize: 15, lineHeight: 1.75, color: 'rgba(245,240,232,0.86)', margin: '0 0 12px' }}>{children}</p> }
function Prose({ text }: { text: string }) { return <>{text.split(/\n{2,}|\n/).filter(s => s.trim()).map((para, i) => <p key={i} style={{ fontSize: 14, lineHeight: 1.8, color: 'rgba(245,240,232,0.74)', margin: i === 0 ? 0 : '12px 0 0' }}>{para.trim()}</p>)}</> }
function Bullets({ items }: { items: string[] }) { return <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>{items.map((it, i) => <li key={i} style={{ position: 'relative', paddingLeft: 18, fontSize: 14, lineHeight: 1.7, color: 'rgba(245,240,232,0.78)', marginBottom: 9 }}><span aria-hidden style={{ position: 'absolute', left: 0, top: 9, width: 5, height: 5, borderRadius: '50%', background: GOLD }} />{it}</li>)}</ul> }
function GroupBlock({ group }: { group: SpecGroup }) { return <div style={{ marginBottom: 18 }}><div style={{ fontSize: 12.5, letterSpacing: '0.04em', color: GOLD_BRIGHT, marginBottom: 8 }}>{group.heading}</div><Bullets items={group.items} /></div> }
function Rows({ rows }: { rows: InfoRow[] }) { return <div>{rows.map((r, i) => <div key={r.label + i} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,140px) minmax(0,1fr)', gap: 14, padding: '11px 0', borderTop: i === 0 ? 'none' : '0.5px solid rgba(216,179,124,0.14)', fontSize: 13.5 }}><span style={{ color: 'rgba(245,240,232,0.5)' }}>{r.label}</span><span style={{ color: 'rgba(245,240,232,0.86)', lineHeight: 1.6 }}>{r.value}</span></div>)}</div> }
function LinkList({ items }: { items: { title: string; subtitle?: string; href: string }[] }) { return <div>{items.map((it, i) => <Link key={it.href + i} href={it.href} className="vm-g-linkrow"><span style={{ color: IVORY, fontSize: 14 }}>{it.title}</span>{it.subtitle && <span style={{ color: 'rgba(245,240,232,0.5)', fontSize: 12.5 }}>{it.subtitle}</span>}</Link>)}</div> }
function Thumbs({ images, alt }: { images: string[]; alt: string }) { return <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 7 }}>{images.map((src, i) => (/* eslint-disable-next-line @next/next/no-img-element */ <img key={src + i} src={src} alt={`${alt}, image ${i + 1}`} loading="lazy" decoding="async" style={{ width: '100%', aspectRatio: '1 / 1', objectFit: 'cover', borderRadius: 7, display: 'block', background: 'rgba(216,179,124,0.08)' }} />))}</div> }
function OpenPage({ href, label }: { href: string; label: string }) { return <div style={{ marginTop: 26 }}><Link href={href} className="vm-g-openpage">{label}<span aria-hidden style={{ fontSize: 14 }}>→</span></Link></div> }
function Collapsible({ title, children, open = false }: { title: string; children: React.ReactNode; open?: boolean }) {
  const [isOpen, setOpen] = useState(open)
  return (
    <section className="vm-g-section">
      <button type="button" className="vm-g-section-head" aria-expanded={isOpen} onClick={() => setOpen(o => !o)}><span>{title}</span><span className="vm-g-section-chev" data-open={isOpen ? 'true' : 'false'} aria-hidden>▾</span></button>
      <div className="vm-g-section-wrap" data-open={isOpen ? 'true' : 'false'}><div className="vm-g-section-inner">{children}</div></div>
    </section>
  )
}

/* --------------------------------- styles -------------------------------- */
const CSS = `
.vm-g-grain { position: absolute; inset: 0; z-index: 1; pointer-events: none; opacity: 0.05; background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.6 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>"); background-repeat: repeat; }
.vm-g-vignette { position: absolute; inset: 0; z-index: 1; pointer-events: none; background: radial-gradient(120% 120% at 50% 45%, rgba(0,0,0,0) 54%, rgba(16,11,7,0.6) 100%); }
.vm-g-hint { font-size: 11px; letter-spacing: 0.06em; color: rgba(245,240,232,0.42); margin-top: 10px; max-width: 240px; line-height: 1.6; transition: opacity 1.1s cubic-bezier(0.22,1,0.36,1); }
.vm-g-legend { position: absolute; left: 50%; transform: translateX(-50%); bottom: max(24px, env(safe-area-inset-bottom)); z-index: 6; display: flex; gap: 18px; flex-wrap: wrap; justify-content: center; max-width: calc(100vw - 48px); font-size: 11px; letter-spacing: 0.04em; color: rgba(245,240,232,0.68); pointer-events: none; }

/* controls */
.vm-g-controls { position: absolute; top: clamp(14px,3vw,24px); right: clamp(14px,3vw,24px); z-index: 7; width: 248px; max-width: calc(100vw - 28px); color: #F5F0E8; font-family: var(--font-sans); }
.vm-g-controls-toggle { display: none; align-items: center; gap: 8px; width: 100%; justify-content: flex-end; background: rgba(36,28,21,0.92); color: #F5F0E8; border: 1px solid rgba(216,179,124,0.4); border-radius: 999px; padding: 10px 16px; font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; cursor: pointer; min-height: 44px; }
.vm-g-controls-body { background: rgba(36,28,21,0.9); border: 1px solid rgba(216,179,124,0.28); border-radius: 14px; padding: 14px; box-shadow: 0 20px 50px -30px rgba(0,0,0,0.7); }
.vm-g-search { display: flex; gap: 8px; margin-bottom: 14px; }
.vm-g-search input { flex: 1; min-width: 0; background: rgba(245,240,232,0.05); border: 1px solid rgba(216,179,124,0.28); border-radius: 10px; color: #F5F0E8; padding: 10px 12px; font-size: 13px; font-family: var(--font-sans); outline: none; min-height: 44px; }
.vm-g-search input::placeholder { color: rgba(245,240,232,0.4); }
.vm-g-search input:focus { border-color: rgba(216,179,124,0.6); }
.vm-g-search button { flex-shrink: 0; width: 44px; min-height: 44px; border-radius: 10px; background: rgba(216,179,124,0.18); border: 1px solid rgba(216,179,124,0.4); color: #F5F0E8; cursor: pointer; font-size: 16px; }
.vm-g-group { margin-bottom: 13px; }
.vm-g-group-label { font-size: 9.5px; letter-spacing: 0.2em; text-transform: uppercase; color: rgba(245,240,232,0.5); margin-bottom: 8px; }
.vm-g-group-body, .vm-g-chips { display: flex; flex-wrap: wrap; gap: 7px; }
.vm-g-chip, .vm-g-toggle { background: rgba(245,240,232,0.04); border: 1px solid rgba(216,179,124,0.28); color: rgba(245,240,232,0.82); border-radius: 999px; padding: 8px 13px; font-size: 12px; cursor: pointer; min-height: 36px; font-family: var(--font-sans); transition: background 0.3s, border-color 0.3s, color 0.3s; }
.vm-g-toggle { display: inline-flex; align-items: center; gap: 8px; }
.vm-g-toggle-dot { width: 8px; height: 8px; border-radius: 50%; background: rgba(245,240,232,0.25); transition: background 0.3s, box-shadow 0.3s; }
.vm-g-chip[data-on='true'], .vm-g-toggle[data-on='true'] { background: rgba(216,179,124,0.22); border-color: rgba(216,179,124,0.6); color: #F5F0E8; }
.vm-g-toggle[data-on='true'] .vm-g-toggle-dot { background: #D8B37C; box-shadow: 0 0 8px rgba(216,179,124,0.8); }
.vm-g-toggle:disabled { opacity: 0.4; cursor: not-allowed; }
.vm-g-controls-actions { display: flex; gap: 8px; margin-top: 4px; }
.vm-g-controls-actions button { flex: 1; background: rgba(245,240,232,0.04); border: 1px solid rgba(216,179,124,0.28); color: rgba(245,240,232,0.85); border-radius: 10px; padding: 10px; font-size: 11.5px; letter-spacing: 0.04em; cursor: pointer; min-height: 44px; font-family: var(--font-sans); }
.vm-g-controls-actions button:hover { border-color: rgba(216,179,124,0.55); }

/* intro */
.vm-g-intro { position: fixed; inset: 0; z-index: 20; display: flex; align-items: center; justify-content: center; text-align: center; color: #F5F0E8; }
.vm-g-intro-inner { max-width: 560px; padding: 24px; animation: vm-g-rise 1.2s cubic-bezier(0.22,1,0.36,1) both; }
.vm-g-intro-title { font-family: var(--font-serif); font-weight: 300; font-size: clamp(34px, 7vw, 64px); letter-spacing: 0.02em; }
.vm-g-intro-sub { font-size: 11px; letter-spacing: 0.34em; text-transform: uppercase; color: rgba(245,240,232,0.55); margin-top: 12px; }
.vm-g-intro-caption { margin-top: 34px; animation: vm-g-rise 0.9s cubic-bezier(0.22,1,0.36,1) both; }
.vm-g-intro-stats { display: flex; justify-content: center; gap: clamp(22px, 6vw, 52px); flex-wrap: wrap; }
.vm-g-stat-num { font-family: var(--font-serif); font-weight: 300; font-size: clamp(28px, 5vw, 42px); color: #D8B37C; line-height: 1; }
.vm-g-stat-label { font-size: 10px; letter-spacing: 0.2em; text-transform: uppercase; color: rgba(245,240,232,0.55); margin-top: 8px; }
.vm-g-intro-range { font-size: 13px; color: rgba(245,240,232,0.6); margin-top: 20px; }
.vm-g-intro-actions { display: flex; gap: 12px; justify-content: center; margin-top: 28px; flex-wrap: wrap; }
.vm-g-btn-gold { background: #D8B37C; color: #2A211A; border: none; border-radius: 999px; padding: 14px 26px; font-size: 11px; letter-spacing: 0.18em; text-transform: uppercase; font-weight: 600; cursor: pointer; min-height: 44px; font-family: var(--font-sans); transition: background 0.35s, transform 0.35s; }
.vm-g-btn-gold:hover { background: #E7C78E; transform: translateY(-1px); }
.vm-g-btn-ghost { background: transparent; color: #F5F0E8; border: 1px solid rgba(216,179,124,0.5); border-radius: 999px; padding: 14px 26px; font-size: 11px; letter-spacing: 0.18em; text-transform: uppercase; cursor: pointer; min-height: 44px; font-family: var(--font-sans); transition: border-color 0.35s, background 0.35s; }
.vm-g-btn-ghost:hover { border-color: #D8B37C; background: rgba(216,179,124,0.12); }
.vm-g-skip { position: fixed; bottom: clamp(18px,4vw,34px); left: 0; right: 0; text-align: center; font-size: 10.5px; letter-spacing: 0.2em; text-transform: uppercase; color: rgba(245,240,232,0.4); z-index: 21; animation: vm-g-fade 1.2s 0.8s both; }

/* tour */
.vm-g-tour { position: fixed; left: 0; right: 0; bottom: clamp(18px,4vw,36px); z-index: 20; display: flex; justify-content: center; pointer-events: none; }
.vm-g-tour-card { pointer-events: auto; background: rgba(36,28,21,0.92); border: 1px solid rgba(216,179,124,0.3); border-radius: 16px; padding: 20px 26px; min-width: 300px; max-width: 90vw; text-align: center; color: #F5F0E8; box-shadow: 0 24px 60px -30px rgba(0,0,0,0.7); animation: vm-g-rise 0.6s cubic-bezier(0.22,1,0.36,1) both; }
.vm-g-tour-eyebrow { font-size: 10px; letter-spacing: 0.22em; text-transform: uppercase; color: #D8B37C; }
.vm-g-tour-city { font-family: var(--font-serif); font-weight: 300; font-size: clamp(26px,4vw,36px); margin-top: 8px; }
.vm-g-tour-caption { font-size: 13px; color: rgba(245,240,232,0.68); margin-top: 6px; }
.vm-g-tour-progress { height: 2px; background: rgba(216,179,124,0.18); border-radius: 2px; margin: 16px auto 0; max-width: 260px; overflow: hidden; }
.vm-g-tour-progress span { display: block; height: 100%; background: #D8B37C; transition: width 0.6s cubic-bezier(0.22,1,0.36,1); }
.vm-g-tour-actions { display: flex; gap: 10px; justify-content: center; margin-top: 16px; }
.vm-g-tour-actions button { background: rgba(245,240,232,0.05); border: 1px solid rgba(216,179,124,0.3); color: #F5F0E8; border-radius: 999px; padding: 10px 20px; font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; cursor: pointer; min-height: 44px; font-family: var(--font-sans); }
.vm-g-tour-actions button:hover { border-color: rgba(216,179,124,0.6); }

/* panel */
.vm-g-scrim { position: fixed; inset: 0; z-index: 10; background: rgba(26,21,16,0.3); animation: vm-g-fade 0.4s cubic-bezier(0.22,1,0.36,1) both; }
.vm-g-panel { position: fixed; z-index: 11; top: 0; right: 0; bottom: 0; width: min(430px, 96vw); background: #241C15; border-left: 1px solid rgba(216,179,124,0.22); box-shadow: -24px 0 60px -30px rgba(0,0,0,0.6); display: flex; flex-direction: column; color: #F5F0E8; animation: vm-g-slide-x 0.5s cubic-bezier(0.22,1,0.36,1) both; }
.vm-g-panel-scroll { overflow-y: auto; -webkit-overflow-scrolling: touch; height: 100%; padding-bottom: 36px; }
.vm-g-close { position: absolute; top: 14px; right: 14px; z-index: 3; width: 44px; height: 44px; border-radius: 999px; display: flex; align-items: center; justify-content: center; background: rgba(26,21,16,0.55); color: #F5F0E8; border: 1px solid rgba(216,179,124,0.35); cursor: pointer; font-size: 22px; line-height: 1; transition: background 0.3s, border-color 0.3s; }
.vm-g-close:hover { background: rgba(216,179,124,0.22); }
.vm-g-hero { width: 100%; aspect-ratio: 16 / 10; overflow: hidden; background: rgba(216,179,124,0.08); }
.vm-g-hero img { width: 100%; height: 100%; object-fit: cover; display: block; }
.vm-g-eyebrow { font-size: 10px; letter-spacing: 0.24em; text-transform: uppercase; color: #D8B37C; padding: 28px clamp(20px,3.2vw,30px) 0; }
.vm-g-hero + .vm-g-eyebrow { padding-top: 22px; }
.vm-g-title { font-family: var(--font-serif); font-weight: 300; font-size: clamp(24px,3.2vw,32px); line-height: 1.12; letter-spacing: -0.01em; color: #F5F0E8; margin: 12px 0 0; padding: 0 clamp(20px,3.2vw,30px); }
.vm-g-price { font-family: var(--font-serif); font-weight: 300; font-size: 22px; color: #D8B37C; margin-top: 10px; padding: 0 clamp(20px,3.2vw,30px); }
.vm-g-pill { font-size: 12px; color: rgba(245,240,232,0.82); border: 1px solid rgba(216,179,124,0.32); border-radius: 999px; padding: 5px 12px; }
.vm-g-section { margin: 0 clamp(20px,3.2vw,30px); border-top: 0.5px solid rgba(216,179,124,0.18); }
.vm-g-section:first-of-type { margin-top: 22px; }
.vm-g-section-head { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 12px; background: transparent; border: none; padding: 18px 0; cursor: pointer; color: #D8B37C; font-size: 10.5px; letter-spacing: 0.2em; text-transform: uppercase; font-family: var(--font-sans); }
.vm-g-section-chev { color: #D8B37C; font-size: 12px; transition: transform 0.4s cubic-bezier(0.22,1,0.36,1); }
.vm-g-section-chev[data-open='true'] { transform: rotate(180deg); }
.vm-g-section-wrap { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 0.45s cubic-bezier(0.22,1,0.36,1); }
.vm-g-section-wrap[data-open='true'] { grid-template-rows: 1fr; }
.vm-g-section-inner { overflow: hidden; }
.vm-g-section-wrap[data-open='true'] .vm-g-section-inner { padding-bottom: 20px; }
.vm-g-linkrow { display: flex; align-items: baseline; justify-content: space-between; gap: 14px; padding: 12px 0; border-top: 0.5px solid rgba(216,179,124,0.14); text-decoration: none; transition: padding-left 0.3s cubic-bezier(0.22,1,0.36,1); }
.vm-g-linkrow:first-child { border-top: none; }
.vm-g-linkrow:hover { padding-left: 6px; }
.vm-g-openpage { display: inline-flex; align-items: center; gap: 10px; margin: 0 clamp(20px,3.2vw,30px); font-size: 11px; letter-spacing: 0.18em; text-transform: uppercase; color: #2A211A; background: #D8B37C; text-decoration: none; padding: 14px 24px; border-radius: 999px; font-weight: 600; min-height: 44px; transition: background 0.35s, transform 0.35s; }
.vm-g-openpage:hover { background: #E7C78E; transform: translateY(-1px); }
.vm-g-stepper { display: flex; gap: 10px; margin: 20px clamp(20px,3.2vw,30px) 0; }
.vm-g-stepper button { flex: 1; background: rgba(245,240,232,0.04); border: 1px solid rgba(216,179,124,0.28); color: rgba(245,240,232,0.85); border-radius: 10px; padding: 12px; font-size: 12px; letter-spacing: 0.04em; cursor: pointer; min-height: 44px; font-family: var(--font-sans); }
.vm-g-stepper button:hover { border-color: rgba(216,179,124,0.55); }

@keyframes vm-g-fade { from { opacity: 0 } to { opacity: 1 } }
@keyframes vm-g-rise { from { opacity: 0; transform: translateY(16px) } to { opacity: 1; transform: translateY(0) } }
@keyframes vm-g-slide-x { from { transform: translateX(100%) } to { transform: translateX(0) } }
@keyframes vm-g-slide-y { from { transform: translateY(100%) } to { transform: translateY(0) } }

@media (max-width: 767px) {
  .vm-g-controls { width: auto; }
  .vm-g-controls-toggle { display: inline-flex; width: auto; }
  .vm-g-controls-body { display: none; margin-top: 10px; width: 248px; max-width: calc(100vw - 28px); }
  .vm-g-controls[data-open='true'] .vm-g-controls-body { display: block; }
  .vm-g-legend { font-size: 10px; gap: 12px; bottom: 10px; }
  .vm-g-panel { top: auto; left: 0; right: 0; bottom: 0; width: 100%; max-height: 84dvh; max-height: 84vh; border-left: none; border-top: 1px solid rgba(216,179,124,0.22); border-radius: 18px 18px 0 0; box-shadow: 0 -24px 60px -30px rgba(0,0,0,0.6); animation: vm-g-slide-y 0.5s cubic-bezier(0.22,1,0.36,1) both; }
  .vm-g-hero { aspect-ratio: 16 / 9; }
}
@media (prefers-reduced-motion: reduce) {
  .vm-g-scrim, .vm-g-panel, .vm-g-section-wrap, .vm-g-hint, .vm-g-intro-inner, .vm-g-intro-caption, .vm-g-tour-card { animation-duration: 0.001ms; transition-duration: 0.001ms; }
}
`
