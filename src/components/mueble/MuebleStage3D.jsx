'use client'

// Escena 3D del espacio completo de "Arma tu Mueble" (VISION.md Parte 3, §27).
//
// Coordenadas: la planta viene de lib/muebleGeometry.js en cm. En la escena 1 unidad = 1 m y el
// espacio se centra en el origen. Cada pared es un <group> rotado; dentro de él las coordenadas
// locales son las mismas que usaba la pared única del MVP (x a lo largo de la pared centrada en 0,
// y hacia arriba desde el piso, z hacia el interior), así que el arrastre y los placeholders
// aprobados se reutilizan tal cual. Ver mueble-3d-lessons en la memoria antes de tocar esto.

import { useRef, useState, useCallback, useMemo, useEffect, useLayoutEffect, Suspense, Component } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, useTexture, useGLTF, Html } from '@react-three/drei'
import * as THREE from 'three'
import { finishTextureUrl } from '@/lib/muebleUtils'
import { clampItem, itemBox, boxesOverlap, placementInfo } from '@/lib/muebleGeometry'

const FOV = 50
const SNAP_CM = 3
const ANIM_SECONDS = 0.6

// ── Materiales (color o textura) ─────────────────────────────────
function TexturedMaterial({ url, repeatX, repeatY, side }) {
  const texture = useTexture(url)
  const map = useMemo(() => {
    const t = texture.clone()
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(repeatX, repeatY)
    t.needsUpdate = true
    return t
  }, [texture, repeatX, repeatY])
  return <meshStandardMaterial map={map} side={side} />
}

function FinishMaterial({ finish, repeatX, repeatY, side = THREE.FrontSide, fallbackColor = '#f7f3ec' }) {
  const url = finishTextureUrl(finish)
  if (url) {
    return (
      <Suspense fallback={<meshStandardMaterial color={finish?.colorHex || fallbackColor} side={side} />}>
        <TexturedMaterial url={url} repeatX={repeatX} repeatY={repeatY} side={side} />
      </Suspense>
    )
  }
  return <meshStandardMaterial color={finish?.colorHex || fallbackColor} side={side} />
}

// ── Mueble: modelo GLB real (si ya existe) ───────────────────────
// `centered` solo para muebles de piso: centra el modelo en su caja para que apoye en el piso.
// Los de pared se dibujan exactamente como en el MVP.
// `tint` = { nombreDelMaterial: '#hex' }: pinta las partes que el cliente eligió (VISION.md Parte 4).
// Cada mueble usa su propia copia del material para no pintar los demás muebles iguales.
function applyTint(root, tint) {
  root.traverse(obj => {
    if (!obj.isMesh || Array.isArray(obj.material)) return
    const base = obj.userData.baseMaterial || (obj.userData.baseMaterial = obj.material)
    const hex = tint?.[base.name]
    if (!hex) { obj.material = base; return }
    const mat = obj.userData.tintMaterial || (obj.userData.tintMaterial = base.clone())
    mat.color.set(hex)
    obj.material = mat
  })
}

// Suspense cubre la descarga. Si useGLTF rechaza el modelo, conservar
// la geometría provisional sin desmontar la escena ni perder el arrastre.
class FurnitureModelBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    const { fallback, children } = this.props
    return this.state.failed ? fallback : <Suspense fallback={fallback}>{children}</Suspense>
  }
}

function GlbFurniturePiece({ design, centered = false, tint }) {
  const { scene } = useGLTF(design.glbUrl)
  const cloned = useMemo(() => scene.clone(true), [scene])
  const tintKey = JSON.stringify(tint || {})
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => applyTint(cloned, tint), [cloned, tintKey])
  const { scale, offset } = useMemo(() => {
    const box = new THREE.Box3().setFromObject(cloned)
    const size = new THREE.Vector3()
    const center = new THREE.Vector3()
    box.getSize(size)
    box.getCenter(center)
    const s = [
      size.x > 0.0001 ? (design.widthCm / 100) / size.x : 1,
      size.y > 0.0001 ? (design.heightCm / 100) / size.y : 1,
      size.z > 0.0001 ? (design.depthCm / 100) / size.z : 1,
    ]
    return { scale: s, offset: [-center.x * s[0], -center.y * s[1], -center.z * s[2]] }
  }, [cloned, design])
  return <primitive object={cloned} scale={scale} position={centered ? offset : undefined} />
}

// ── Mueble: placeholder primitivo (mientras no hay .glb real — ver VISION.md §13) ──
// ⚠️ El cilindro de la repisa circular está APROBADO por Esteban: no cambiar su geometría.
function PrimitiveFurniturePiece({ design }) {
  const w = design.widthCm / 100
  const h = design.heightCm / 100
  const d = design.depthCm / 100
  const isCircular = design.key === 'repisa_circular'

  return isCircular ? (
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[w / 2, w / 2, d, 32]} />
      <meshStandardMaterial color="#c48a52" />
    </mesh>
  ) : (
    <mesh>
      <boxGeometry args={[w, h, d]} />
      <meshStandardMaterial color="#c48a52" />
    </mesh>
  )
}

function measureText(info) {
  if (!info) return ''
  const r = n => Math.round(n)
  if (info.mount === 'floor') {
    return info.walls.map(w => `${w.label}: ${r(w.distCm)} cm`).join(' · ') || 'Piso'
  }
  return `← ${r(info.leftCm)} cm · ${r(info.floorCm)} cm del piso · ${r(info.rightCm)} cm →`
}

// Pieza genérica: zona de agarre invisible + modelo + botones + etiqueta de medidas
function FurniturePiece({ item, design, position, rotationY = 0, centered, drag, selected, info, onPointerDown, onRemove, onRotate, onEditColors }) {
  const canPaint = !!onEditColors && (design.colorParts || []).some(p => p.options?.length)
  const designW = design.widthCm / 100
  const designH = design.heightCm / 100
  const designD = design.depthCm / 100
  const isDragging = drag?.id === item.id
  const tint = useMemo(() => {
    const out = {}
    ;(design.colorParts || []).forEach(p => {
      const opt = p.options?.find(o => o.name === item.colors?.[p.key]) || p.options?.[0]
      if (opt) out[p.key] = opt.hex
    })
    return out
  }, [design.colorParts, item.colors])

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <group
        onPointerDown={e => onPointerDown(e, item)}
        // el clic no debe llegar a la pared de atrás (la pared quita la selección)
        onClick={e => e.stopPropagation()}
        scale={isDragging ? 1.05 : 1}
      >
        {/* Caja invisible del tamaño real del mueble — es la zona de agarre real.
            Un .glb subido puede tener su geometría descentrada del origen; sin esto,
            el rayo del puntero podía fallar el objeto visible y el arrastre se sentía
            "atascado" o saltaba a otro lado. Se pinta en rojo si la posición no es válida. */}
        <mesh>
          <boxGeometry args={[designW || 0.3, designH || 0.3, designD || 0.1]} />
          <meshBasicMaterial
            transparent
            opacity={isDragging && drag.invalid ? 0.45 : 0}
            color="#ed1730"
            depthWrite={false}
          />
        </mesh>
        {design.glbUrl
          ? <FurnitureModelBoundary key={design.glbUrl} fallback={<PrimitiveFurniturePiece design={design} />}><GlbFurniturePiece design={design} centered={centered} tint={tint} /></FurnitureModelBoundary>
          : <PrimitiveFurniturePiece design={design} />
        }
      </group>
      {/* × y ⟳ solo en el mueble seleccionado (si se ven siempre estorban). Van encima del
          mueble, no en su centro, para que el dedo que lo arrastra no toque los botones */}
      {selected && !isDragging && (
      <Html center zIndexRange={[20, 0]} position={[0, designH / 2, 0]} style={{ pointerEvents: 'none' }}>
        <div className="mueble-stage3d__item-actions" style={{ transform: 'translateY(-26px)' }}>
          {canPaint && (
            <button
              type="button"
              className="mueble-stage3d__remove"
              title="Cambiar colores"
              aria-label="Cambiar colores"
              style={{ pointerEvents: 'auto' }}
              onPointerDown={e => e.stopPropagation()}
              onClick={() => onEditColors(item.id)}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
              </svg>
            </button>
          )}
          {onRotate && (
            <button
              type="button"
              className="mueble-stage3d__remove"
              title="Girar 90°"
              style={{ pointerEvents: 'auto' }}
              onPointerDown={e => e.stopPropagation()}
              onClick={() => onRotate(item.id)}
            >
              ⟳
            </button>
          )}
          <button
            type="button"
            className="mueble-stage3d__remove"
            title="Quitar"
            style={{ pointerEvents: 'auto' }}
            onPointerDown={e => e.stopPropagation()}
            onClick={() => onRemove(item.id)}
          >
            ×
          </button>
        </div>
      </Html>
      )}
      {isDragging && info && (
        <Html center zIndexRange={[20, 0]} position={[0, designH / 2 + 0.12, 0]} style={{ pointerEvents: 'none' }}>
          <span className={`mueble-stage3d__measure ${drag.invalid ? 'mueble-stage3d__measure--bad' : ''}`}>
            {drag.invalid ? 'Aquí choca con otro mueble' : measureText(info)}
          </span>
        </Html>
      )}
    </group>
  )
}

// ── Imán: alinea un valor (centro con medio tamaño) a la línea más cercana ──
function snap1D(center, half, lines) {
  let best = null
  for (const line of lines) {
    for (const c of [line, line + half, line - half]) {
      const dist = Math.abs(c - center)
      if (dist <= SNAP_CM && (!best || dist < best.dist)) best = { value: c, dist }
    }
  }
  return best ? best.value : center
}

// ── Escena (dentro del Canvas) ───────────────────────────────────
function Scene({
  space, heightCm, outdoor, wallFinishes, floorFinish, items, designsByKey,
  focusWall, onFocusWall, resetToken, magnet, onMoveItem, onRemoveItem, onRotateItem, onEditColors, apiRef,
  selectedId, onSelect,
}) {
  const { camera, size, gl, scene } = useThree()
  const controlsRef = useRef(null)
  const wallGroupRefs = useRef([])
  const wallMeshRefs = useRef([])
  const dragRef = useRef(null)
  const [drag, setDrag] = useState(null) // { id, invalid }
  const anim = useRef(null)
  const firstPose = useRef(true)

  const H = heightCm / 100
  const world = useMemo(() => {
    const cx = (space.bounds.minX + space.bounds.maxX) / 2
    const cz = (space.bounds.minZ + space.bounds.maxZ) / 2
    return {
      cx, cz,
      toW: (x, z) => [(x - cx) / 100, (z - cz) / 100],
      toCm: (X, Z) => [X * 100 + cx, Z * 100 + cz],
    }
  }, [space])

  const wallInfo = useMemo(() => space.walls.map(w => {
    const L = w.lengthCm / 100
    const [ax, az] = world.toW(w.a[0], w.a[1])
    return {
      wall: w, L, ax, az,
      mx: ax + w.u[0] * L / 2,
      mz: az + w.u[1] * L / 2,
      theta: Math.atan2(w.n[0], w.n[1]),
    }
  }), [space, world])

  // ── Poses de cámara: de frente a una pared o vista general ──
  const overviewDist = useMemo(() => {
    const spanX = (space.bounds.maxX - space.bounds.minX) / 100
    const spanZ = (space.bounds.maxZ - space.bounds.minZ) / 100
    const R = Math.hypot(spanX, spanZ, H) / 2
    return (R / Math.sin(THREE.MathUtils.degToRad(FOV / 2))) * 1.05
  }, [space, H])

  const poseFor = useCallback((focus) => {
    const aspect = size.width / Math.max(1, size.height)
    const vfov = THREE.MathUtils.degToRad(FOV)
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect)
    const wi = focus != null ? wallInfo[focus] : null
    if (wi) {
      const n = wi.wall.n
      const halfW = (wi.L / 2) * 1.12
      const halfH = (H / 2) * 1.25
      const dist = Math.max(halfW / Math.tan(hfov / 2), halfH / Math.tan(vfov / 2), 1.2)
      const target = new THREE.Vector3(wi.mx + n[0] * 0.3, H * 0.42, wi.mz + n[1] * 0.3)
      const pos = target.clone().add(new THREE.Vector3(n[0] * dist, dist * 0.28, n[1] * dist))
      return { pos, target, theta: wi.theta }
    }
    const target = new THREE.Vector3(0, H * 0.25, 0)
    const dir = new THREE.Vector3(0.45, 0.85, 1).normalize()
    // en pantallas angostas hace falta alejarse más para ver todo el ancho
    const dist = overviewDist * Math.max(1, 1.1 / Math.min(1.1, aspect))
    return { pos: target.clone().add(dir.multiplyScalar(dist)), target, theta: null }
  }, [wallInfo, H, size.width, size.height, overviewDist])

  // Oculta las paredes (con sus muebles) que quedan entre la cámara y el interior
  const applyWallVisibility = useCallback(() => {
    wallInfo.forEach((wi, i) => {
      const g = wallGroupRefs.current[i]
      if (!g) return
      const dot = (camera.position.x - wi.mx) * wi.wall.n[0] + (camera.position.z - wi.mz) * wi.wall.n[1]
      g.visible = dot > 0.01
    })
  }, [wallInfo, camera])

  const setAzimuthLimits = useCallback((theta) => {
    const c = controlsRef.current
    if (!c) return
    if (theta == null) { c.minAzimuthAngle = -Infinity; c.maxAzimuthAngle = Infinity }
    else { c.minAzimuthAngle = theta - Math.PI / 3; c.maxAzimuthAngle = theta + Math.PI / 3 }
  }, [])

  // Solo un cambio de pared o "Centrar" mueve la cámara; redimensionar la ventana (p. ej. la barra
  // del navegador del celular al hacer scroll) no debe devolverla a su sitio.
  const poseForRef = useRef(poseFor)
  poseForRef.current = poseFor

  // Al cambiar de pared (o "Centrar") la cámara viaja suavemente a la nueva pose
  useEffect(() => {
    const c = controlsRef.current
    const to = poseForRef.current(focusWall)
    if (!c) return
    setAzimuthLimits(null)
    if (firstPose.current) {
      firstPose.current = false
      camera.position.copy(to.pos)
      c.target.copy(to.target)
      c.update()
      setAzimuthLimits(to.theta)
      return
    }
    anim.current = { fromPos: camera.position.clone(), fromTarget: c.target.clone(), to, t: 0 }
    c.enabled = false
  }, [focusWall, resetToken, camera, setAzimuthLimits])

  useFrame((_, dt) => {
    const c = controlsRef.current
    if (c && anim.current) {
      const a = anim.current
      a.t = Math.min(1, a.t + dt / ANIM_SECONDS)
      const k = 1 - Math.pow(1 - a.t, 3)
      camera.position.lerpVectors(a.fromPos, a.to.pos, k)
      c.target.lerpVectors(a.fromTarget, a.to.target, k)
      c.update()
      if (a.t >= 1) {
        anim.current = null
        setAzimuthLimits(a.to.theta)
        if (!dragRef.current) c.enabled = true
      }
    }
    applyWallVisibility()
  })

  // ── Arrastre ──
  const surfaceHit = useCallback((ray, d) => {
    const point = new THREE.Vector3()
    if (d.mount === 'floor') {
      const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
      if (!ray.intersectPlane(plane, point)) return null
      const [x, z] = world.toCm(point.x, point.z)
      return { a: x, b: z }
    }
    const wi = wallInfo[d.wallIndex]
    const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(
      new THREE.Vector3(wi.wall.n[0], 0, wi.wall.n[1]), new THREE.Vector3(wi.ax, 0, wi.az),
    )
    if (!ray.intersectPlane(plane, point)) return null
    const s = ((point.x - wi.ax) * wi.wall.u[0] + (point.z - wi.az) * wi.wall.u[1]) * 100
    return { a: s, b: point.y * 100 }
  }, [world, wallInfo])

  const snapItem = useCallback((cand, design, others) => {
    if ((design.mount || 'wall') === 'floor') {
      const bx = itemBox(cand, design, space, heightCm)
      const w = bx.maxX - bx.minX
      const d = bx.maxZ - bx.minZ
      const xs = [...new Set(space.floor.map(p => p[0]))]
      const zs = [...new Set(space.floor.map(p => p[1]))]
      others.filter(o => o.mount === 'floor').forEach(o => {
        const ob = itemBox(o, designsByKey.get(o.designKey), space, heightCm)
        if (!ob) return
        xs.push(ob.minX, ob.maxX, (ob.minX + ob.maxX) / 2)
        zs.push(ob.minZ, ob.maxZ, (ob.minZ + ob.maxZ) / 2)
      })
      return { ...cand, floorXCm: snap1D(cand.floorXCm, w / 2, xs), floorZCm: snap1D(cand.floorZCm, d / 2, zs) }
    }
    const wall = space.walls[cand.wallIndex]
    const xs = [0, wall.lengthCm / 2, wall.lengthCm]
    const ys = [0, heightCm]
    others.filter(o => o.mount !== 'floor' && o.wallIndex === cand.wallIndex).forEach(o => {
      const od = designsByKey.get(o.designKey)
      if (!od) return
      xs.push(o.xCm - od.widthCm / 2, o.xCm, o.xCm + od.widthCm / 2)
      ys.push(o.yCm - od.heightCm / 2, o.yCm, o.yCm + od.heightCm / 2)
    })
    return { ...cand, xCm: snap1D(cand.xCm, design.widthCm / 2, xs), yCm: snap1D(cand.yCm, design.heightCm / 2, ys) }
  }, [space, heightCm, designsByKey])

  // El arrastre se sigue con eventos del navegador (no del objeto 3D): así el mueble puede pasar
  // de una pared a otra aunque React lo vuelva a montar dentro del grupo de la otra pared.
  const rayFromClient = useCallback((clientX, clientY) => {
    const rect = gl.domElement.getBoundingClientRect()
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    )
    const raycaster = new THREE.Raycaster()
    raycaster.setFromCamera(ndc, camera)
    return raycaster
  }, [gl, camera])

  // Pared visible bajo el puntero (la más cercana), o null
  const wallUnder = useCallback((raycaster) => {
    const meshes = wallMeshRefs.current.filter((m, i) => m && wallGroupRefs.current[i]?.visible)
    const [first] = raycaster.intersectObjects(meshes, false)
    return first ? first.object.userData.wallIndex : null
  }, [])

  const dragMove = useCallback((clientX, clientY) => {
    const dr = dragRef.current
    if (!dr) return
    const raycaster = rayFromClient(clientX, clientY)
    if (dr.mount !== 'floor') {
      const w = wallUnder(raycaster)
      if (w != null && w !== dr.wallIndex) {
        // Cambió de pared: el mueble queda centrado bajo el puntero en la nueva pared
        dr.wallIndex = w
        dr.offset = { a: 0, b: dr.offset.b }
      }
    }
    const hit = surfaceHit(raycaster.ray, dr)
    if (!hit) return
    const item = itemsRef.current.find(i => i.id === dr.id)
    if (!item) return
    const a = hit.a + dr.offset.a
    const b = hit.b + dr.offset.b
    let cand = dr.mount === 'floor'
      ? { ...item, floorXCm: a, floorZCm: b }
      : { ...item, wallIndex: dr.wallIndex, xCm: a, yCm: b }
    const others = itemsRef.current.filter(i => i.id !== dr.id)
    cand = clampItem(cand, dr.design, space, heightCm)
    if (magnet) cand = clampItem(snapItem(cand, dr.design, others), dr.design, space, heightCm)
    const box = itemBox(cand, dr.design, space, heightCm)
    const invalid = others.some(o => boxesOverlap(box, itemBox(o, designsByKey.get(o.designKey), space, heightCm)))
    const patch = dr.mount === 'floor'
      ? { floorXCm: cand.floorXCm, floorZCm: cand.floorZCm }
      : { wallIndex: cand.wallIndex, xCm: cand.xCm, yCm: cand.yCm }
    if (!invalid) dr.lastValid = patch
    if (invalid !== dr.invalid) { dr.invalid = invalid; setDrag({ id: dr.id, invalid }) }
    onMoveItem(dr.id, patch)
  }, [rayFromClient, wallUnder, surfaceHit, space, heightCm, magnet, snapItem, designsByKey, onMoveItem])

  const dragMoveRef = useRef(dragMove)
  dragMoveRef.current = dragMove
  const itemsRef = useRef(items)
  itemsRef.current = items

  const endDrag = useCallback(() => {
    const dr = dragRef.current
    if (!dr) return
    window.removeEventListener('pointermove', dr.onMove)
    window.removeEventListener('pointerup', dr.onUp)
    window.removeEventListener('pointercancel', dr.onCancel)
    window.removeEventListener('touchmove', dr.onTouchMove)
    window.removeEventListener('touchend', dr.onUp)
    window.removeEventListener('touchcancel', dr.onUp)
    try { gl.domElement.releasePointerCapture(dr.pointerId) } catch { /* ya liberado */ }
    if (dr.invalid) onMoveItem(dr.id, dr.lastValid) // vuelve a la última posición válida
    dragRef.current = null
    setDrag(null)
    if (controlsRef.current && !anim.current) controlsRef.current.enabled = true
  }, [onMoveItem, gl])
  const endDragRef = useRef(endDrag)
  endDragRef.current = endDrag

  useEffect(() => () => endDragRef.current(), []) // al desmontar, suelta los listeners

  // iPhone/Android: dentro del lienzo el dedo mueve muebles o la cámara, nunca la página.
  // iOS decide desplazar la página al primer movimiento del dedo; solo un listener táctil
  // NO pasivo registrado desde antes del toque lo puede impedir (touch-action no basta).
  // Solo touchmove: bloquear touchstart quitaría los "clics" (tocar pared, deseleccionar).
  useEffect(() => {
    const el = gl.domElement
    el.style.touchAction = 'none'
    const block = ev => { if (ev.cancelable) ev.preventDefault() }
    el.addEventListener('touchmove', block, { passive: false })
    return () => el.removeEventListener('touchmove', block)
  }, [gl])

  const handlePointerDown = useCallback((e, item) => {
    e.stopPropagation()
    if (anim.current || dragRef.current) return
    const design = designsByKey.get(item.designKey)
    if (!design) return
    onSelect(item.id)
    const d = { mount: design.mount || 'wall', wallIndex: item.wallIndex }
    const hit = surfaceHit(e.ray, d)
    const cur = d.mount === 'floor' ? { a: item.floorXCm, b: item.floorZCm } : { a: item.xCm, b: item.yCm }
    const native = e.nativeEvent || e
    const isTouch = native.pointerType === 'touch'
    const onMove = ev => { ev.preventDefault(); dragMoveRef.current(ev.clientX, ev.clientY) }
    const onUp = () => endDragRef.current()
    // En celular el navegador puede cancelar el puntero si cree que el dedo quiere desplazar
    // la página; mientras el dedo siga apoyado, el arrastre continúa con los eventos táctiles.
    const onCancel = () => { if (!isTouch) endDragRef.current() }
    const onTouchMove = ev => {
      const t = ev.touches[0]
      if (!t) return
      ev.preventDefault() // que la página no se desplace mientras arrastras
      dragMoveRef.current(t.clientX, t.clientY)
    }
    dragRef.current = {
      id: item.id, design, ...d,
      offset: hit ? { a: cur.a - hit.a, b: cur.b - hit.b } : { a: 0, b: 0 },
      lastValid: d.mount === 'floor'
        ? { floorXCm: item.floorXCm, floorZCm: item.floorZCm }
        : { wallIndex: item.wallIndex, xCm: item.xCm, yCm: item.yCm },
      invalid: false,
      pointerId: native.pointerId,
      onMove, onUp, onCancel, onTouchMove,
    }
    try { gl.domElement.setPointerCapture(native.pointerId) } catch { /* sin captura */ }
    window.addEventListener('pointermove', onMove, { passive: false })
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onCancel)
    if (isTouch) {
      window.addEventListener('touchmove', onTouchMove, { passive: false })
      window.addEventListener('touchend', onUp)
      window.addEventListener('touchcancel', onUp)
    }
    setDrag({ id: item.id, invalid: false })
    if (controlsRef.current) controlsRef.current.enabled = false
  }, [designsByKey, surfaceHit, onSelect, gl])

  // ── API para el componente padre: soltar desde el catálogo y fotos del pedido ──
  useEffect(() => {
    if (!apiRef) return
    apiRef.current = {
      // Convierte un punto de pantalla en una ubicación de pared o de piso
      locate(clientX, clientY, mount) {
        const rect = gl.domElement.getBoundingClientRect()
        const ndc = new THREE.Vector2(
          ((clientX - rect.left) / rect.width) * 2 - 1,
          -((clientY - rect.top) / rect.height) * 2 + 1,
        )
        const raycaster = new THREE.Raycaster()
        raycaster.setFromCamera(ndc, camera)
        if (mount === 'floor') {
          const hit = surfaceHit(raycaster.ray, { mount: 'floor' })
          return hit ? { floorXCm: hit.a, floorZCm: hit.b } : null
        }
        const meshes = wallMeshRefs.current.filter((m, i) => m && wallGroupRefs.current[i]?.visible)
        const [first] = raycaster.intersectObjects(meshes, false)
        if (!first) return null
        const wallIndex = first.object.userData.wallIndex
        const hit = surfaceHit(raycaster.ray, { mount: 'wall', wallIndex })
        return hit ? { wallIndex, xCm: hit.a, yCm: hit.b } : null
      },
      // Toma fotos: [{ type: 'overview' } | { type: 'wall', index }] → [{ ...view, dataUrl }]
      capture(views) {
        const c = controlsRef.current
        const savedPos = camera.position.clone()
        const savedTarget = c ? c.target.clone() : new THREE.Vector3()
        const out = []
        // JPEG no tiene transparencia: sin fondo la foto saldría negra
        const savedBg = scene.background
        if (!savedBg) scene.background = new THREE.Color('#f5ece7')
        for (const v of views) {
          const p = poseFor(v.type === 'wall' ? v.index : null)
          camera.position.copy(p.pos)
          camera.lookAt(p.target)
          camera.updateMatrixWorld()
          applyWallVisibility()
          gl.render(scene, camera)
          // JPEG: se codifica y sube mucho más rápido que PNG
          out.push({ ...v, dataUrl: gl.domElement.toDataURL('image/jpeg', 0.85) })
        }
        scene.background = savedBg
        camera.position.copy(savedPos)
        if (c) { c.target.copy(savedTarget); c.update() }
        applyWallVisibility()
        return out
      },
      zoomBy(factor) {
        const c = controlsRef.current
        if (!c) return
        const offset = camera.position.clone().sub(c.target)
        const newDist = Math.max(c.minDistance, Math.min(c.maxDistance, offset.length() * factor))
        offset.setLength(newDist)
        camera.position.copy(c.target.clone().add(offset))
        c.update()
      },
    }
    // Solo en desarrollo: permite probar la escena desde la consola aunque la pestaña esté oculta
    if (process.env.NODE_ENV !== 'production' && typeof window !== 'undefined') {
      window.__muebleStage = { api: apiRef.current, camera, gl, scene, controlsRef }
    }
  }, [apiRef, gl, camera, scene, poseFor, applyWallVisibility, surfaceHit])

  // ── Piso ──
  const floorGeometry = useMemo(() => {
    const shape = new THREE.Shape()
    space.floor.forEach(([x, z], i) => {
      const [X, Z] = world.toW(x, z)
      if (i === 0) shape.moveTo(X, -Z)
      else shape.lineTo(X, -Z)
    })
    shape.closePath()
    return new THREE.ShapeGeometry(shape)
  }, [space, world])

  const wallItems = (wallIndex) => items.filter(i => i.mount !== 'floor' && i.wallIndex === wallIndex)
  const floorItems = items.filter(i => i.mount === 'floor')

  const pieceProps = {
    drag,
    onPointerDown: handlePointerDown,
    onRemove: onRemoveItem,
    onEditColors,
  }

  return (
    <>
      {outdoor && <color attach="background" args={['#cfe7f6']} />}
      <ambientLight intensity={1.4} />
      <directionalLight position={[2, 4, 3]} intensity={2.2} />
      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        minDistance={0.4}
        maxDistance={overviewDist * 2.2}
        minPolarAngle={0.12}
        maxPolarAngle={Math.PI / 2 - 0.03}
      />

      {/* Piso */}
      <mesh geometry={floorGeometry} rotation={[-Math.PI / 2, 0, 0]}>
        <FinishMaterial finish={floorFinish} repeatX={1.25} repeatY={1.25} side={THREE.DoubleSide} fallbackColor="#e8e4de" />
      </mesh>
      {outdoor && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.005, 0]}>
          <planeGeometry args={[80, 80]} />
          <meshStandardMaterial color="#a9c48c" />
        </mesh>
      )}

      {/* Paredes con sus muebles */}
      {wallInfo.map((wi, i) => (
        <group
          key={wi.wall.index}
          ref={el => { wallGroupRefs.current[i] = el }}
          position={[wi.mx, 0, wi.mz]}
          rotation={[0, wi.theta, 0]}
        >
          <mesh
            ref={el => { wallMeshRefs.current[i] = el }}
            position={[0, H / 2, 0]}
            userData={{ wallIndex: wi.wall.index }}
            onClick={e => {
              if (dragRef.current || e.delta > 6) return
              e.stopPropagation()
              onSelect(null)
              onFocusWall(wi.wall.index)
            }}
          >
            <planeGeometry args={[wi.L, H]} />
            <FinishMaterial
              finish={wallFinishes[i]}
              repeatX={Math.max(1, wi.wall.lengthCm / 40)}
              repeatY={Math.max(1, heightCm / 40)}
            />
          </mesh>
          {wallItems(wi.wall.index).map(item => {
            const design = designsByKey.get(item.designKey)
            if (!design) return null
            return (
              <FurniturePiece
                key={item.id}
                item={item}
                design={design}
                position={[(item.xCm / 100) - wi.L / 2, item.yCm / 100, (design.depthCm / 100) / 2]}
                info={drag?.id === item.id ? placementInfo(item, design, space, heightCm) : null}
                selected={selectedId === item.id}
                {...pieceProps}
              />
            )
          })}
        </group>
      ))}

      {/* Muebles de piso */}
      {floorItems.map(item => {
        const design = designsByKey.get(item.designKey)
        if (!design) return null
        const [X, Z] = world.toW(item.floorXCm, item.floorZCm)
        return (
          <FurniturePiece
            key={item.id}
            item={item}
            design={design}
            centered
            position={[X, design.heightCm / 200, Z]}
            rotationY={THREE.MathUtils.degToRad(item.rotationDeg || 0)}
            info={drag?.id === item.id ? placementInfo(item, design, space, heightCm) : null}
            onRotate={onRotateItem}
            selected={selectedId === item.id}
            {...pieceProps}
          />
        )
      })}
    </>
  )
}

export default function MuebleStage3D({
  space, heightCm, outdoor, wallFinishes, floorFinish, items, designsByKey,
  focusWall, onFocusWall,
  onMoveItem, onRemoveItem, onRotateItem, onDropDesign, apiRef,
  selectId, onEditColors, className,
}) {
  const [dragOver, setDragOver] = useState(false)
  const [resetToken, setResetToken] = useState(0)
  const [selectedId, setSelectedId] = useState(null)
  const lastPickRef = useRef(0) // hora del último toque sobre un mueble
  // El mueble recién agregado queda seleccionado: así se ve dónde apareció
  useEffect(() => {
    if (selectId == null) return
    lastPickRef.current = Date.now()
    setSelectedId(selectId)
  }, [selectId])
  const localApi = useRef(null)
  const api = apiRef || localApi

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setDragOver(false)
    const designKey = e.dataTransfer.getData('text/plain')
    if (!designKey) return
    const design = designsByKey.get(designKey)
    if (!design) return
    const where = api.current?.locate(e.clientX, e.clientY, design.mount || 'wall') || null
    onDropDesign(designKey, where)
  }, [designsByKey, onDropDesign, api])

  return (
    <div
      className={`mueble-stage3d ${outdoor ? 'mueble-stage3d--outdoor' : ''} ${dragOver ? 'mueble-stage3d--dragover' : ''} ${className || ''}`}
      onDragOver={e => { e.preventDefault(); setDragOver(true) }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
    >
      <Canvas
        camera={{ fov: FOV, near: 0.05, far: 300, position: [0, 2, 6] }}
        gl={{ preserveDrawingBuffer: true }}
        onPointerMissed={() => {
          // el clic que termina el toque sobre un mueble no debe deseleccionarlo
          if (Date.now() - lastPickRef.current > 400) setSelectedId(null)
        }}
      >
        <Scene
          space={space}
          heightCm={heightCm}
          outdoor={outdoor}
          wallFinishes={wallFinishes}
          floorFinish={floorFinish}
          items={items}
          designsByKey={designsByKey}
          focusWall={focusWall}
          onFocusWall={onFocusWall}
          resetToken={resetToken}
          magnet // siempre activo: alinea a menos de 3 cm sin que el cliente tenga que decidir
          onMoveItem={onMoveItem}
          onRemoveItem={id => { setSelectedId(null); onRemoveItem(id) }}
          onEditColors={onEditColors}
          onRotateItem={onRotateItem}
          apiRef={api}
          selectedId={selectedId}
          onSelect={id => { if (id != null) lastPickRef.current = Date.now(); setSelectedId(id) }}
        />
      </Canvas>

      <div className="mueble-stage3d__controls">
        <button type="button" onClick={() => api.current?.zoomBy(1.2)} aria-label="Alejar">−</button>
        <button type="button" onClick={() => api.current?.zoomBy(1 / 1.2)} aria-label="Acercar">+</button>
        <button type="button" className="mueble-stage3d__controls-reset" onClick={() => setResetToken(t => t + 1)}>Centrar</button>
      </div>

      <div className="mueble-stage3d__walls">
        {space.walls.map(w => (
          <button
            key={w.index}
            type="button"
            className={focusWall === w.index ? 'active' : ''}
            onClick={() => onFocusWall(w.index)}
          >
            {w.label}
          </button>
        ))}
        <button
          type="button"
          className={`mueble-stage3d__walls-all ${focusWall == null ? 'active' : ''}`}
          onClick={() => onFocusWall(null)}
        >
          Ver todo el espacio
        </button>
      </div>

      <span className="mueble-stage3d__hint">
        Toca un mueble para quitarlo o girarlo · arrástralo para moverlo · toca una pared para verla de frente
      </span>
      {/* Ayuda corta solo en celular */}
      <span className="mueble-stage3d__tip">
        {items.length === 0
          ? 'Toca un mueble de abajo para agregarlo 👇'
          : 'Arrastra los muebles con el dedo ☝️'}
      </span>
    </div>
  )
}
