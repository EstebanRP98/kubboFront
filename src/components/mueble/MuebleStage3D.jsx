'use client'

import { useRef, useState, useCallback, useMemo, Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, useTexture, useGLTF, Html } from '@react-three/drei'
import * as THREE from 'three'
import { FALLBACK_BRICK_TEXTURE } from '@/lib/muebleUtils'

// ── Wall material (color o textura) ──────────────────────────────
function TexturedWallMaterial({ url, widthCm, heightCm }) {
  const texture = useTexture(url)
  const map = useMemo(() => {
    const t = texture.clone()
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(Math.max(1, widthCm / 40), Math.max(1, heightCm / 40))
    t.needsUpdate = true
    return t
  }, [texture, widthCm, heightCm])
  return <meshStandardMaterial map={map} />
}

function ColorWallMaterial({ colorHex }) {
  return <meshStandardMaterial color={colorHex || '#f7f3ec'} />
}

function WallFace({ widthCm, heightCm, finish }) {
  const w = widthCm / 100
  const h = heightCm / 100
  const isTexture = finish?.kind === 'texture'
  const textureUrl = isTexture ? (finish.textureUrl || FALLBACK_BRICK_TEXTURE) : null

  return (
    <mesh position={[0, h / 2, 0]}>
      <planeGeometry args={[w, h]} />
      <Suspense fallback={<meshStandardMaterial color="#f7f3ec" />}>
        {isTexture
          ? <TexturedWallMaterial url={textureUrl} widthCm={widthCm} heightCm={heightCm} />
          : <ColorWallMaterial colorHex={finish?.colorHex} />
        }
      </Suspense>
    </mesh>
  )
}

// ── Mueble: modelo GLB real (si ya existe) ───────────────────────
function GlbFurniturePiece({ design }) {
  const { scene } = useGLTF(design.glbUrl)
  const cloned = useMemo(() => scene.clone(true), [scene])
  const scale = useMemo(() => {
    const box = new THREE.Box3().setFromObject(cloned)
    const size = new THREE.Vector3()
    box.getSize(size)
    const targetW = design.widthCm / 100
    const targetH = design.heightCm / 100
    const targetD = design.depthCm / 100
    return [
      size.x > 0.0001 ? targetW / size.x : 1,
      size.y > 0.0001 ? targetH / size.y : 1,
      size.z > 0.0001 ? targetD / size.z : 1,
    ]
  }, [cloned, design])
  return <primitive object={cloned} scale={scale} />
}

// ── Mueble: placeholder primitivo (mientras no hay .glb real — ver VISION.md §13) ──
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

function FurniturePiece({ item, design, wallWidthCm, wallHeightCm, isDragging, onDragStart, onDragMove, onDragEnd, onRemove }) {
  if (!design) return null
  const w = wallWidthCm / 100
  const h = wallHeightCm / 100
  const x = (item.xCm / 100) - w / 2
  const y = (item.yCm / 100)
  const designW = design.widthCm / 100
  const designH = design.heightCm / 100
  const designD = design.depthCm / 100
  const zOffset = designD / 2

  const handlePointerDown = (e) => {
    e.stopPropagation()
    e.target.setPointerCapture(e.pointerId)
    onDragStart(item.id)
  }
  const handlePointerMove = (e) => {
    e.stopPropagation()
    onDragMove(e.ray)
  }
  const handlePointerUp = (e) => {
    e.stopPropagation()
    e.target.releasePointerCapture(e.pointerId)
    onDragEnd()
  }

  return (
    <group position={[x, y, zOffset]}>
      <group
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        scale={isDragging ? 1.05 : 1}
      >
        {/* Caja invisible del tamaño real del mueble — es la zona de agarre real.
            Un .glb subido puede tener su geometría descentrada del origen; sin esto,
            el rayo del puntero podía fallar el objeto visible y el arrastre se sentía
            "atascado" o saltaba a otro lado. */}
        <mesh>
          <boxGeometry args={[designW || 0.3, designH || 0.3, designD || 0.1]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
        {design.glbUrl
          ? <Suspense fallback={<PrimitiveFurniturePiece design={design} />}><GlbFurniturePiece design={design} /></Suspense>
          : <PrimitiveFurniturePiece design={design} />
        }
      </group>
      <Html center style={{ pointerEvents: 'none' }}>
        <button
          type="button"
          className="mueble-stage3d__remove"
          style={{ pointerEvents: 'auto', transform: 'translate(16px, -16px)' }}
          onPointerDown={e => e.stopPropagation()}
          onClick={() => onRemove(item.id)}
        >
          ×
        </button>
      </Html>
    </group>
  )
}

// ── Cámara: limita el ángulo para no "salir" de la pared, expone zoom/reset ──
function CameraRig({ controlsRef, widthCm, heightCm }) {
  const w = widthCm / 100
  const h = heightCm / 100

  return (
    <OrbitControls
      ref={controlsRef}
      target={[0, h / 2, 0]}
      minDistance={Math.max(w, h) * 0.6}
      maxDistance={Math.max(w, h) * 1.8}
      minPolarAngle={Math.PI / 2 - 0.25}
      maxPolarAngle={Math.PI / 2 + 0.25}
      minAzimuthAngle={-Math.PI / 4}
      maxAzimuthAngle={Math.PI / 4}
      enablePan={false}
    />
  )
}

export default function MuebleStage3D({
  widthCm, heightCm, finish, items, designsByKey,
  onMoveItem, onRemoveItem, onDropDesign, onReady,
  className,
}) {
  const controlsRef = useRef(null)
  const cameraStateRef = useRef(null)
  const containerRef = useRef(null)
  const [draggingId, setDraggingId] = useState(null)
  const [dragOver, setDragOver] = useState(false)
  const draggingRef = useRef(null)
  // La pared es siempre el plano z=0 (sin rotación) — sirve para intersectar el rayo del puntero
  // sin depender de qué objeto 3D esté "debajo" del cursor (ver bug de arrastre atascado).
  const wallPlaneRef = useRef(new THREE.Plane(new THREE.Vector3(0, 0, 1), 0))

  const initialCamera = useMemo(() => {
    const w = widthCm / 100
    const h = heightCm / 100
    // debe quedar cómodamente entre minDistance (×0.6) y maxDistance (×1.8) de CameraRig
    const dist = Math.max(w, h) * 1.5
    return { position: [0, h / 2, dist], fov: 50 }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // solo al montar — la pared no cambia de tamaño dentro de esta pantalla

  // Convierte un THREE.Ray (rayo actual del puntero, en espacio del mundo) a cm sobre la pared,
  // intersectándolo contra el plano matemático de la pared — funciona sin importar qué objeto
  // 3D esté nominalmente "debajo" del cursor (mueble, pared u otro mueble).
  const rayToCm = useCallback((ray) => {
    const point = new THREE.Vector3()
    const hit = ray.intersectPlane(wallPlaneRef.current, point)
    if (!hit) return null
    const w = widthCm / 100
    const xCm = Math.max(0, Math.min(widthCm, (point.x + w / 2) * 100))
    const yCm = Math.max(0, Math.min(heightCm, point.y * 100))
    return { xCm, yCm }
  }, [widthCm, heightCm])

  const handleFurnitureDragStart = useCallback((id) => {
    draggingRef.current = id
    setDraggingId(id)
    if (controlsRef.current) controlsRef.current.enabled = false
  }, [])

  const handleFurnitureDragMove = useCallback((ray) => {
    if (!draggingRef.current) return
    const cm = rayToCm(ray)
    if (!cm) return
    onMoveItem(draggingRef.current, cm.xCm, cm.yCm)
  }, [onMoveItem, rayToCm])

  const handleFurnitureDragEnd = useCallback(() => {
    draggingRef.current = null
    setDraggingId(null)
    if (controlsRef.current) controlsRef.current.enabled = true
  }, [])

  const resetView = useCallback(() => {
    const controls = controlsRef.current
    if (!controls) return
    const [x, y, z] = initialCamera.position
    controls.object.position.set(x, y, z)
    controls.target.set(0, heightCm / 200, 0)
    controls.update()
  }, [initialCamera, heightCm])

  const zoomBy = useCallback((factor) => {
    const controls = controlsRef.current
    if (!controls) return
    const camera = controls.object
    const offset = camera.position.clone().sub(controls.target)
    const dist = offset.length()
    const newDist = Math.max(controls.minDistance, Math.min(controls.maxDistance, dist * factor))
    offset.setLength(newDist)
    camera.position.copy(controls.target.clone().add(offset))
    controls.update()
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setDragOver(false)
    const designKey = e.dataTransfer.getData('text/plain')
    const state = cameraStateRef.current
    if (!designKey || !state) return

    const rect = state.gl.domElement.getBoundingClientRect()
    const ndc = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1,
    )
    const raycaster = new THREE.Raycaster()
    raycaster.setFromCamera(ndc, state.camera)
    const cm = rayToCm(raycaster.ray)
    if (!cm) return
    onDropDesign(designKey, cm.xCm, cm.yCm)
  }, [onDropDesign, rayToCm])

  return (
    <div
      ref={containerRef}
      className={`mueble-stage3d ${dragOver ? 'mueble-stage3d--dragover' : ''} ${className || ''}`}
      onDragOver={e => { e.preventDefault(); setDragOver(true) }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
    >
      <Canvas
        camera={initialCamera}
        gl={{ preserveDrawingBuffer: true }}
        onCreated={(state) => { cameraStateRef.current = state; onReady?.(state.gl.domElement) }}
      >
        <ambientLight intensity={1.4} />
        <directionalLight position={[2, 4, 3]} intensity={2.2} />
        <CameraRig controlsRef={controlsRef} widthCm={widthCm} heightCm={heightCm} />
        <WallFace widthCm={widthCm} heightCm={heightCm} finish={finish} />
        {items.map(item => (
          <FurniturePiece
            key={item.id}
            item={item}
            design={designsByKey.get(item.designKey)}
            wallWidthCm={widthCm}
            wallHeightCm={heightCm}
            isDragging={draggingId === item.id}
            onDragStart={handleFurnitureDragStart}
            onDragMove={handleFurnitureDragMove}
            onDragEnd={handleFurnitureDragEnd}
            onRemove={onRemoveItem}
          />
        ))}
      </Canvas>

      <div className="mueble-stage3d__controls">
        <button type="button" onClick={() => zoomBy(1.2)}>−</button>
        <button type="button" onClick={() => zoomBy(1 / 1.2)}>+</button>
        <button type="button" className="mueble-stage3d__controls-reset" onClick={resetView}>Centrar</button>
      </div>
      <span className="mueble-stage3d__hint">
        Arrastra un mueble para moverlo · gira alrededor con el fondo · + / − para acercar
      </span>
    </div>
  )
}
