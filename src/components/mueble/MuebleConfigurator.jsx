'use client'

// Arma tu Mueble — espacios completos (VISION.md Parte 3, §26–§27):
// bienvenida → ambiente → forma → medidas → diseño 3D → resumen / WhatsApp.

import React, { useState, useRef, useMemo, useCallback, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { useQuery, useMutation } from '@apollo/client'

import { GET_MUEBLE_CONFIG, CREATE_DRAFT_MUEBLE_ORDER, GET_MUEBLE_UPLOAD_URL } from '@/lib/muebleQueries'
import { calcMueblePrice, finishTextureUrl, scopeFits } from '@/lib/muebleUtils'
import {
  SHAPE_FIELDS, SHAPE_LABELS, LIMITS, resolveShape, defaultLengthsFor, validateDimensions,
  buildSpace, findFreeSpot,
} from '@/lib/muebleGeometry'
import MuebleSummaryView from '@/components/mueble/MuebleSummaryView'
import MuebleShapePlan from '@/components/mueble/MuebleShapePlan'
import { ArrowIcon, PawIcon } from '@/components/mueble/MuebleIcons'

// three.js/WebGL necesita window/document — nunca en SSR
const MuebleStage3D = dynamic(() => import('@/components/mueble/MuebleStage3D'), {
  ssr: false,
  loading: () => <div className="mueble-stage3d mueble-stage3d--loading">Cargando vista 3D…</div>,
})

const TOTAL_STEPS = 5
const AMBIENT_ICONS = { sala: '🛋️', habitacion: '🛏️', patio: '🌿' }

function StepNav({ step, label, onBack }) {
  return (
    <div className="mueble-nav">
      <button className="mueble-nav__back" onClick={onBack} aria-label="Volver"><ArrowIcon back /></button>
      <span className="mueble-nav__step">Paso {step} de {TOTAL_STEPS}{label ? ` · ${label}` : ''}</span>
    </div>
  )
}

function Swatch({ finish, active, onClick }) {
  const url = finishTextureUrl(finish)
  return (
    <div className="mueble-finish-option" onClick={onClick}>
      <span
        className={`mueble-finish-swatch ${active ? 'active' : ''}`}
        style={!url ? { background: finish.colorHex } : undefined}
      >
        {url && <img src={url} alt="" />}
      </span>
      <span className="mueble-finish-name">{finish.name}</span>
    </div>
  )
}

// ── Bienvenida ───────────────────────────────────────────────────
function WelcomeCard({ designs, onStart }) {
  return (
    <div className="mueble-card">
      <div className="mueble-hero-visual">
        <div className="mueble-hero-visual__center">
          <div className="mueble-hero-visual__badge">Nuevo</div>
          <div className="mueble-hero-visual__shelf" />
        </div>
      </div>
      <div className="mueble-hero-body">
        <span className="mueble-sub-title">Arma tu mueble <PawIcon /></span>
        <h2 className="mueble-hero-body__title">Diseñemos cómo<br />quedaría en casa</h2>
        <p className="mueble-hero-body__desc">
          Muebles de madera hechos a mano para que tu gato trepe, duerma y vigile desde lo alto.
          Elige tu espacio, escribe sus medidas y acomoda los muebles como te gusten.
        </p>
        <div className="mueble-hero-designs">
          {designs.slice(0, 2).map(d => (
            <div key={d.key} className="mueble-hero-designs__item">
              {d.thumbnailUrl
                ? <img src={d.thumbnailUrl} alt={d.name} />
                : <span className="mueble-hero-designs__fallback">🪵</span>
              }
              <span className="mueble-hero-designs__name">{d.name}</span>
              <span className="mueble-hero-designs__price">${d.price}</span>
            </div>
          ))}
        </div>
        <button className="mueble-btn" onClick={onStart}>Diseñar mi espacio <ArrowIcon /></button>
        <span className="mueble-hero-body__note">Sin cuenta ni registro · vista ilustrada, no es tu foto real</span>
      </div>
    </div>
  )
}

// ── Paso 1 · Ambiente ────────────────────────────────────────────
function AmbientStep({ ambients, selectedKey, onSelect, onBack, onNext }) {
  return (
    <div className="mueble-card">
      <StepNav step={1} onBack={onBack} />
      <div className="mueble-step-body">
        <h3 className="mueble-step-title">¿Dónde irán los muebles?</h3>
        <p className="mueble-step-desc">Elige el ambiente de tu casa.</p>
        <div className="mueble-wall-grid">
          {ambients.map(a => (
            <div
              key={a.key}
              className={`mueble-wall-option ${selectedKey === a.key ? 'active' : ''}`}
              onClick={() => onSelect(a)}
            >
              <div className={`mueble-ambient-illustration ${a.outdoor ? 'mueble-ambient-illustration--outdoor' : ''}`}>
                {a.illustrationUrl ? <img src={a.illustrationUrl} alt="" /> : <span>{AMBIENT_ICONS[a.key] || '🏠'}</span>}
              </div>
              <div className="mueble-wall-option__row">
                <span>{a.name}</span>
                <span className="mueble-wall-option__dot" />
              </div>
            </div>
          ))}
        </div>
        {ambients.length === 0 && (
          <span className="mueble-hint-text">Aún no hay ambientes disponibles. Vuelve a intentarlo en un momento.</span>
        )}
        <button className="mueble-btn" onClick={onNext} disabled={!selectedKey}>Continuar <ArrowIcon /></button>
      </div>
    </div>
  )
}

// ── Paso 2 · Forma ───────────────────────────────────────────────
function LayoutStep({ layouts, selectedKey, onSelect, onBack, onNext }) {
  return (
    <div className="mueble-card">
      <StepNav step={2} onBack={onBack} />
      <div className="mueble-step-body">
        <h3 className="mueble-step-title">¿Qué forma tiene tu espacio?</h3>
        <p className="mueble-step-desc">Visto desde arriba. La pared de arriba es la que tienes al frente.</p>
        <div className="mueble-wall-grid">
          {layouts.map(l => {
            const shape = resolveShape(l)
            const preview = buildSpace(shape, defaultLengthsFor(l))
            return (
              <div
                key={l.key}
                className={`mueble-wall-option ${selectedKey === l.key ? 'active' : ''}`}
                onClick={() => onSelect(l)}
              >
                <div className="mueble-layout-illustration">
                  <MuebleShapePlan space={preview} showNumbers={false} width={150} height={96} />
                </div>
                <div className="mueble-wall-option__row">
                  <span>{l.name}</span>
                  <span className="mueble-wall-option__dot" />
                </div>
              </div>
            )
          })}
        </div>
        {layouts.length === 0 && <span className="mueble-hint-text">Aún no hay formas disponibles para este ambiente.</span>}
        <button className="mueble-btn" onClick={onNext} disabled={!selectedKey}>Continuar <ArrowIcon /></button>
      </div>
    </div>
  )
}

// ── Paso 3 · Medidas ─────────────────────────────────────────────
function DimsStep({ shape, outdoor, lengthInputs, onLength, heightInput, onHeight, validation, previewSpace, showErrors, onBack, onNext }) {
  const fields = SHAPE_FIELDS[shape] || []
  const minH = outdoor ? LIMITS.minHeightOutdoorCm : LIMITS.minHeightCm
  const computedNote = shape === 'room'
    ? 'Las paredes opuestas miden lo mismo.'
    : shape === 'l'
      ? 'Las otras dos paredes se calculan solas.'
      : ''
  return (
    <div className="mueble-card">
      <StepNav step={3} onBack={onBack} />
      <div className="mueble-step-body">
        <h3 className="mueble-step-title">Medidas de tu espacio</h3>
        <p className="mueble-step-desc">En centímetros. Valores por defecto cargados: edítalos si conoces tus medidas.</p>

        <div className="mueble-plan-box">
          <MuebleShapePlan space={previewSpace} showLengths width={300} height={190} />
        </div>

        <div className="mueble-dims-grid">
          {fields.map((label, i) => (
            <label key={label} className="mueble-field">
              <span>{label} (cm)</span>
              <input
                type="number"
                inputMode="numeric"
                min={LIMITS.minLengthCm}
                max={LIMITS.maxLengthCm}
                value={lengthInputs[i] ?? ''}
                onChange={e => onLength(i, e.target.value)}
                aria-invalid={!!(showErrors && validation.errors[i])}
              />
              {showErrors && validation.errors[i] && <span className="mueble-field__error">{validation.errors[i]}</span>}
            </label>
          ))}
          <label className="mueble-field">
            <span>Alto de las paredes (cm)</span>
            <input
              type="number"
              inputMode="numeric"
              min={minH}
              max={LIMITS.maxHeightCm}
              value={heightInput}
              onChange={e => onHeight(e.target.value)}
              aria-invalid={!!(showErrors && validation.heightError)}
            />
            {showErrors && validation.heightError && <span className="mueble-field__error">{validation.heightError}</span>}
          </label>
        </div>
        <span className="mueble-hint-text">
          {computedNote} Cada pared entre {LIMITS.minLengthCm} y {LIMITS.maxLengthCm} cm · alto entre {minH} y {LIMITS.maxHeightCm} cm.
        </span>

        <button className="mueble-btn" onClick={onNext}>Diseñar mi espacio <ArrowIcon /></button>
      </div>
    </div>
  )
}

// ── Paso 4 · Diseño 3D ───────────────────────────────────────────
function DesignView({
  ambient, layout, space, heightCm, wallFinishes, floorFinish, finishes, floors, designs, designsByKey,
  items, lastAddedId, focusWall, onFocusWall, magnet, onToggleMagnet, onAddDesign, onDropDesign, onMoveItem,
  onRemoveItem, onRotateItem, onSetWallFinish, onApplyFinishAll, onSetFloor, stageApiRef,
  totalPrice, notice, onBack, submitting, orderError, onConfirm,
}) {
  const [tab, setTab] = useState('muebles')
  const counts = useMemo(() => {
    const m = new Map()
    items.forEach(it => m.set(it.name, (m.get(it.name) || 0) + 1))
    return m
  }, [items])
  const stageBoxRef = useRef(null)
  // En celular, al tocar un mueble del catálogo la página sube hasta la escena para verlo aparecer
  const addFromCatalog = (key) => {
    onAddDesign(key)
    if (typeof window !== 'undefined' && window.innerWidth <= 900) {
      stageBoxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }
  const paintWall = focusWall ?? space.backWallIndex
  const currentFinish = wallFinishes[paintWall]

  return (
    <div className="mueble-card mueble-card--wide">
      <StepNav step={4} label={`${ambient.name} · ${layout.name}`} onBack={onBack} />

      <div className="mueble-placement">
        <div className="mueble-placement__stage" ref={stageBoxRef}>
          <MuebleStage3D
            space={space}
            heightCm={heightCm}
            outdoor={!!ambient.outdoor}
            wallFinishes={wallFinishes}
            floorFinish={floorFinish}
            items={items}
            designsByKey={designsByKey}
            focusWall={focusWall}
            onFocusWall={onFocusWall}
            magnet={magnet}
            onToggleMagnet={onToggleMagnet}
            onMoveItem={onMoveItem}
            onRemoveItem={onRemoveItem}
            onRotateItem={onRotateItem}
            onDropDesign={onDropDesign}
            apiRef={stageApiRef}
            selectId={lastAddedId}
          />
        </div>

        <div className="mueble-placement__panel">
          <div className="mueble-panel-tabs" role="tablist">
            {[['muebles', 'Muebles'], ['paredes', 'Paredes'], ['piso', 'Piso'], ['resumen', 'Resumen']].map(([k, l]) => (
              <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'active' : ''} onClick={() => setTab(k)}>
                {l}
              </button>
            ))}
          </div>

          {notice && <span className="mueble-notice">{notice}</span>}

          <div className={`mueble-panel-section ${tab === 'muebles' ? 'is-active' : ''}`}>
            <span className="mueble-panel-section__label">Muebles</span>
            <div className="mueble-catalog-row">
              {designs.map(d => (
                <div
                  key={d.key}
                  className="mueble-catalog-card"
                  draggable
                  onDragStart={e => {
                    e.dataTransfer.setData('text/plain', d.key)
                    // Al arrastrar se ve solo la imagen del mueble, no la tarjeta completa
                    const pic = e.currentTarget.querySelector('img, .mueble-catalog-card__fallback')
                    if (pic && e.dataTransfer.setDragImage) {
                      const r = pic.getBoundingClientRect()
                      e.dataTransfer.setDragImage(pic, r.width / 2, r.height / 2)
                    }
                  }}
                  onClick={() => addFromCatalog(d.key)}
                >
                  {d.thumbnailUrl
                    ? <img src={d.thumbnailUrl} alt={d.name} />
                    : <span className="mueble-catalog-card__fallback">🪵</span>
                  }
                  <span className="mueble-catalog-card__name">{d.name}</span>
                  <span className="mueble-catalog-card__mount">{d.mount === 'floor' ? 'De piso' : 'De pared'}</span>
                  <span className="mueble-catalog-card__price">
                    ${d.price}<span className="mueble-only-desktop"> · arrastra o toca</span>
                  </span>
                </div>
              ))}
              {designs.length === 0 && <span className="mueble-hint-text">Pronto tendremos muebles para este ambiente.</span>}
            </div>
          </div>

          <div className={`mueble-panel-section ${tab === 'paredes' ? 'is-active' : ''}`}>
            <span className="mueble-panel-section__label">Acabado de la {space.walls[paintWall]?.label.toLowerCase()}</span>
            <div className="mueble-wall-chips">
              {space.walls.map(w => (
                <button key={w.index} type="button" className={paintWall === w.index ? 'active' : ''} onClick={() => onFocusWall(w.index)}>
                  {w.index + 1}
                </button>
              ))}
            </div>
            <div className="mueble-finish-grid">
              {finishes.map(f => (
                <Swatch key={f.key} finish={f} active={currentFinish?.key === f.key} onClick={() => onSetWallFinish(paintWall, f.key)} />
              ))}
            </div>
            {space.walls.length > 1 && currentFinish && (
              <button type="button" className="mueble-link-btn" onClick={() => onApplyFinishAll(currentFinish.key)}>
                Usar «{currentFinish.name}» en todas las paredes
              </button>
            )}
          </div>

          <div className={`mueble-panel-section ${tab === 'piso' ? 'is-active' : ''}`}>
            <span className="mueble-panel-section__label">Piso</span>
            <div className="mueble-finish-grid">
              {floors.map(f => (
                <Swatch key={f.key} finish={f} active={floorFinish?.key === f.key} onClick={() => onSetFloor(f.key)} />
              ))}
            </div>
          </div>

          <div className={`mueble-panel-summary mueble-panel-section ${tab === 'resumen' ? 'is-active' : ''}`}>
            <span className="mueble-panel-section__label">Resumen</span>
            <div className="mueble-summary-row"><span>Espacio</span><span>{ambient.name} · {layout.name}</span></div>
            <div className="mueble-summary-row"><span>Paredes</span><span>{space.walls.map(w => Math.round(w.lengthCm)).join(' · ')} cm · alto {heightCm}</span></div>
            <div className="mueble-summary-row"><span>Piso</span><span>{floorFinish?.name}</span></div>
            <div className="mueble-summary-divider" />
            {counts.size === 0 && <span className="mueble-hint-text">Aún no colocas muebles.</span>}
            {[...counts.entries()].map(([name, n]) => {
              const price = items.find(it => it.name === name)?.price || 0
              return (
                <div key={name} className="mueble-summary-row">
                  <span>{n} {name}{n > 1 ? 's' : ''} × ${price}</span>
                  <span>${(n * price).toFixed(2)}</span>
                </div>
              )
            })}
            <div className="mueble-summary-divider" />
            <div className="mueble-summary-total">
              <span>Total</span>
              <span>${totalPrice.toFixed(2)}</span>
            </div>
            {orderError && <span className="mueble-error">{orderError}</span>}
            <button className="mueble-btn mueble-only-desktop" onClick={onConfirm} disabled={submitting || !items.length}>
              {submitting ? 'Procesando...' : <>Ver mi diseño final <ArrowIcon /></>}
            </button>
          </div>
        </div>
      </div>

      {/* Celular: total y siguiente paso siempre a la vista */}
      <div className="mueble-mobile-bar">
        <div className="mueble-mobile-bar__total">
          <span>Total</span>
          <strong>${totalPrice.toFixed(2)}</strong>
        </div>
        <button className="mueble-btn" onClick={onConfirm} disabled={submitting || !items.length}>
          {submitting ? 'Procesando...' : <>Ver mi diseño final <ArrowIcon /></>}
        </button>
      </div>
      {orderError && <span className="mueble-error mueble-only-mobile" style={{ padding: '0 16px 12px' }}>{orderError}</span>}
    </div>
  )
}

const round1 = n => Math.round(Number(n) * 10) / 10

// ── Main ───────────────────────────────────────────────────────────
export default function MuebleConfigurator() {
  const { data, loading, error } = useQuery(GET_MUEBLE_CONFIG, {
    fetchPolicy: 'network-only',
    errorPolicy: 'all',
  })
  const [createDraft] = useMutation(CREATE_DRAFT_MUEBLE_ORDER)
  const [getUploadUrl] = useMutation(GET_MUEBLE_UPLOAD_URL)

  const [step, setStep] = useState('hero') // hero | ambient | layout | dims | design | confirm
  const firstStepRef = useRef(true)
  // Con el menú y el pie del sitio, cada paso nuevo debe empezar arriba
  useEffect(() => {
    if (firstStepRef.current) { firstStepRef.current = false; return }
    // En celular, el paso de diseño arranca con la escena y el catálogo a la vista
    if (step === 'design' && window.innerWidth <= 900) {
      requestAnimationFrame(() => {
        const el = document.querySelector('.mueble-placement')
        if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 76, behavior: 'auto' })
      })
      return
    }
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [step])
  const [draftCode, setDraftCode] = useState(null)
  const [ambientKey, setAmbientKey] = useState(null)
  const [layoutKey, setLayoutKey] = useState(null)
  const [lengthInputs, setLengthInputs] = useState([])
  const [heightInput, setHeightInput] = useState('240')
  const [showDimErrors, setShowDimErrors] = useState(false)
  const [wallFinishKeys, setWallFinishKeys] = useState([])
  const [floorFinishKey, setFloorFinishKey] = useState(null)
  const [items, setItems] = useState([])
  const [focusWall, setFocusWall] = useState(null)
  const [magnet, setMagnet] = useState(true)
  const [notice, setNotice] = useState('')
  const [lastAddedId, setLastAddedId] = useState(null)
  const [orderError, setOrderError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const idCounter = useRef(0)
  const stageApiRef = useRef(null)
  const noticeTimer = useRef(null)

  const ambients = useMemo(() => data?.ambients || [], [data])
  const allLayouts = useMemo(() => data?.wallTypes || [], [data])
  const allFinishes = useMemo(() => data?.wallFinishes || [], [data])
  const allFloors = useMemo(() => data?.floorFinishes || [], [data])
  const allDesigns = useMemo(() => data?.furnitureDesigns || [], [data])
  const designsByKey = useMemo(() => new Map(allDesigns.map(d => [d.key, d])), [allDesigns])

  const ambient = ambients.find(a => a.key === ambientKey) || null
  const outdoor = !!ambient?.outdoor
  const layouts = useMemo(
    () => allLayouts.filter(l => !ambient || !l.ambients?.length || l.ambients.includes(ambient.key)),
    [allLayouts, ambient],
  )
  const layout = layouts.find(l => l.key === layoutKey) || null
  const shape = resolveShape(layout)
  const finishes = useMemo(() => allFinishes.filter(f => scopeFits(f.scope, outdoor)), [allFinishes, outdoor])
  const floors = useMemo(() => allFloors.filter(f => scopeFits(f.scope, outdoor)), [allFloors, outdoor])
  const designs = useMemo(() => allDesigns.filter(d => scopeFits(d.scope, outdoor)), [allDesigns, outdoor])

  const lengthsNum = lengthInputs.map(v => Number(v))
  const heightCm = Number(heightInput)
  const validation = validateDimensions(shape, lengthsNum, heightInput === '' ? NaN : heightCm, outdoor)
  const lastValidSpace = useRef(null)
  const space = useMemo(() => {
    if (!layout) return null
    if (validation.ok) {
      lastValidSpace.current = buildSpace(shape, lengthsNum)
      return lastValidSpace.current
    }
    return null
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout, shape, validation.ok, lengthInputs.join('|')])
  const previewSpace = space || lastValidSpace.current || (layout ? buildSpace(shape, defaultLengthsFor(layout)) : null)

  const finishByKey = useMemo(() => new Map(finishes.map(f => [f.key, f])), [finishes])
  const wallFinishes = (space?.walls || []).map((_, i) => finishByKey.get(wallFinishKeys[i]) || finishes[0] || null)
  const floorFinish = floors.find(f => f.key === floorFinishKey) || floors[0] || null

  const totalPrice = calcMueblePrice(items)

  const showNotice = useCallback((msg) => {
    setNotice(msg)
    clearTimeout(noticeTimer.current)
    if (msg) noticeTimer.current = setTimeout(() => setNotice(''), 5000)
  }, [])

  // ── Wizard ──
  const pickAmbient = (a) => {
    setAmbientKey(a.key)
    setHeightInput(String(a.defaultHeightCm || 240))
    setLayoutKey(prev => {
      const l = allLayouts.find(x => x.key === prev)
      return l && (!l.ambients?.length || l.ambients.includes(a.key)) ? prev : null
    })
  }

  const pickLayout = (l) => {
    setLayoutKey(l.key)
    setLengthInputs(defaultLengthsFor(l).map(String))
    setShowDimErrors(false)
  }

  const setLength = (i, v) => setLengthInputs(prev => prev.map((x, j) => (j === i ? v : x)))

  const goDesign = () => {
    setShowDimErrors(true)
    if (!validation.ok || !space) return
    // Acabados por defecto del ambiente (o el primero válido) para cada pared
    const defWall = finishByKey.has(ambient.defaultWallFinishKey) ? ambient.defaultWallFinishKey : finishes[0]?.key
    setWallFinishKeys(prev => space.walls.map((_, i) => (finishByKey.has(prev[i]) ? prev[i] : defWall)))
    setFloorFinishKey(prev => (floors.some(f => f.key === prev) ? prev
      : floors.some(f => f.key === ambient.defaultFloorFinishKey) ? ambient.defaultFloorFinishKey : floors[0]?.key))

    // Si volvió a cambiar medidas o ambiente, reacomoda lo que ya había colocado
    if (items.length) {
      const kept = []
      let removed = 0
      for (const it of items) {
        const d = designsByKey.get(it.designKey)
        if (!d || !scopeFits(d.scope, outdoor) || (d.mount !== 'floor' && !space.walls[it.wallIndex])) { removed++; continue }
        // findFreeSpot devuelve el mismo lugar si sigue siendo válido, o el hueco libre más cercano
        const fit = findFreeSpot(it, d, space, heightCm, kept, designsByKey)
        if (fit) kept.push({ ...it, ...fit })
        else removed++
      }
      setItems(kept)
      if (removed) showNotice(`Quitamos ${removed} mueble${removed > 1 ? 's' : ''} que ya no cabía${removed > 1 ? 'n' : ''} en el espacio.`)
    }
    setFocusWall(space.backWallIndex)
    setStep('design')
  }

  // ── Colocación ──
  const placeDesign = useCallback((designKey, where) => {
    const design = designsByKey.get(designKey)
    if (!design || !space) return
    const target = focusWall ?? space.backWallIndex
    const wall = space.walls[target]
    let base
    if (design.mount === 'floor') {
      const fx = wall.a[0] + wall.u[0] * wall.lengthCm / 2 + wall.n[0] * (design.depthCm / 2 + 30)
      const fz = wall.a[1] + wall.u[1] * wall.lengthCm / 2 + wall.n[1] * (design.depthCm / 2 + 30)
      base = { mount: 'floor', wallIndex: 0, floorXCm: where?.floorXCm ?? fx, floorZCm: where?.floorZCm ?? fz, rotationDeg: 0 }
    } else {
      const wi = where?.wallIndex ?? target
      base = {
        mount: 'wall', wallIndex: wi,
        xCm: where?.xCm ?? space.walls[wi].lengthCm / 2,
        yCm: where?.yCm ?? Math.min(heightCm - design.heightCm / 2, heightCm * 0.55),
        rotationDeg: 0,
      }
    }
    const cand = { id: 0, designKey, name: design.name, price: design.price, ...base }
    const spot = findFreeSpot(cand, design, space, heightCm, items, designsByKey)
    if (!spot) {
      showNotice(`No hay espacio libre para «${design.name}». Quita o mueve otro mueble.`)
      return
    }
    const id = ++idCounter.current
    setItems(prev => [...prev, { ...spot, id }])
    setLastAddedId(id)
    if (spot.mount !== 'floor' && spot.wallIndex !== target) {
      setFocusWall(spot.wallIndex)
      showNotice(`La pared elegida está llena: lo pusimos en la ${space.walls[spot.wallIndex].label.toLowerCase()}.`)
    }
  }, [designsByKey, space, focusWall, heightCm, items, showNotice])

  const moveItem = useCallback((id, patch) => {
    setItems(prev => prev.map(it => (it.id === id ? { ...it, ...patch } : it)))
  }, [])

  const removeItem = useCallback((id) => {
    setItems(prev => prev.filter(it => it.id !== id))
  }, [])

  const rotateItem = useCallback((id) => {
    const it = items.find(x => x.id === id)
    const d = it && designsByKey.get(it.designKey)
    if (!it || !d || !space) return
    const rotated = { ...it, rotationDeg: ((it.rotationDeg || 0) + 90) % 360 }
    const others = items.filter(x => x.id !== id)
    const spot = findFreeSpot(rotated, d, space, heightCm, others, designsByKey)
    if (!spot) { showNotice('No hay espacio para girarlo aquí. Muévelo primero.'); return }
    setItems(prev => prev.map(x => (x.id === id ? { ...spot, id } : x)))
  }, [items, designsByKey, space, heightCm, showNotice])

  const setWallFinish = (i, key) => setWallFinishKeys(prev => prev.map((k, j) => (j === i ? key : k)))
  const applyFinishAll = (key) => setWallFinishKeys(prev => prev.map(() => key))

  // ── Pedido ──
  const uploadShot = async (dataUrl, name) => {
    const blob = await (await fetch(dataUrl)).blob()
    const filename = `drafts/mueble-snapshots/tmp_${Date.now()}_${name}.jpg`
    const { data: urlData } = await getUploadUrl({ variables: { filename, contentType: 'image/jpeg' } })
    if (!urlData?.getMuebleUploadUrl) return ''
    const res = await fetch(urlData.getMuebleUploadUrl.uploadUrl, {
      method: 'PUT', body: blob, headers: { 'Content-Type': 'image/jpeg' },
    })
    return res.ok ? urlData.getMuebleUploadUrl.key : ''
  }

  const handleOrder = async () => {
    setOrderError('')
    if (!items.length) {
      setOrderError('Coloca al menos un mueble antes de continuar.')
      return
    }
    setSubmitting(true)
    try {
      // Fotos: general + de frente de cada pared con muebles (el pedido sigue aunque fallen)
      let snapshotKey = ''
      const wallSnapshots = []
      try {
        // deja pintar "Procesando..." antes de tomar las fotos (la captura bloquea un momento)
        await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)))
        const wallsWithItems = [...new Set(items.filter(i => i.mount !== 'floor').map(i => i.wallIndex))].sort((a, b) => a - b)
        const shots = stageApiRef.current?.capture([
          { type: 'overview' },
          ...wallsWithItems.map(index => ({ type: 'wall', index })),
        ]) || []
        // todas las fotos se suben a la vez, no una tras otra
        const keys = await Promise.all(shots.map(s =>
          uploadShot(s.dataUrl, s.type === 'wall' ? `p${s.index + 1}` : 'general').catch(() => '')))
        shots.forEach((s, i) => {
          if (!keys[i]) return
          if (s.type === 'overview') snapshotKey = keys[i]
          else wallSnapshots.push({ wallIndex: s.index, url: keys[i] })
        })
      } catch { /* fotos opcionales */ }

      const payloadItems = items.map(it => (it.mount === 'floor'
        ? { designKey: it.designKey, price: it.price, floorXCm: round1(it.floorXCm), floorZCm: round1(it.floorZCm), rotationDeg: it.rotationDeg || 0 }
        : { designKey: it.designKey, price: it.price, wallIndex: it.wallIndex, xCm: round1(it.xCm), yCm: round1(it.yCm), rotationDeg: 0 }))

      const { data: draftData } = await createDraft({
        variables: {
          input: {
            space: {
              ambientKey: ambient.key,
              layoutKey: layout.key,
              lengthsCm: lengthsNum,
              heightCm,
              wallFinishKeys: wallFinishes.map(f => f?.key || ''),
              floorFinishKey: floorFinish?.key || '',
            },
            items: payloadItems,
            totalPrice,
            snapshotImageUrl: snapshotKey,
            wallSnapshots,
            _trap: '',
          },
        },
      })
      setDraftCode(draftData.createDraftMuebleOrder.code)
      setStep('confirm')
    } catch (err) {
      setOrderError(err.message || 'Error al crear el pedido. Intenta de nuevo.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return (
    <div className="mueble-page">
      <div className="mueble-loading"><div className="mueble-loading__spinner" /><p>Cargando...</p></div>
    </div>
  )

  if (error && !data) return (
    <div className="mueble-page">
      <div className="mueble-loading"><p>Error cargando la configuración. Recarga la página.</p></div>
    </div>
  )

  if (step === 'confirm' && draftCode) {
    return <MuebleSummaryView code={draftCode} onBack={() => setStep('design')} />
  }

  return (
    <div className="mueble-page">
      {step === 'hero' && (
        <WelcomeCard designs={allDesigns} onStart={() => setStep('ambient')} />
      )}
      {step === 'ambient' && (
        <AmbientStep
          ambients={ambients}
          selectedKey={ambientKey}
          onSelect={pickAmbient}
          onBack={() => setStep('hero')}
          onNext={() => setStep('layout')}
        />
      )}
      {step === 'layout' && (
        <LayoutStep
          layouts={layouts}
          selectedKey={layoutKey}
          onSelect={pickLayout}
          onBack={() => setStep('ambient')}
          onNext={() => setStep('dims')}
        />
      )}
      {step === 'dims' && layout && (
        <DimsStep
          shape={shape}
          outdoor={outdoor}
          lengthInputs={lengthInputs}
          onLength={setLength}
          heightInput={heightInput}
          onHeight={setHeightInput}
          validation={validation}
          previewSpace={previewSpace}
          showErrors={showDimErrors}
          onBack={() => setStep('layout')}
          onNext={goDesign}
        />
      )}
      {step === 'design' && space && ambient && layout && (
        <DesignView
          ambient={ambient}
          layout={{ ...layout, name: layout.name || SHAPE_LABELS[shape] }}
          space={space}
          heightCm={heightCm}
          wallFinishes={wallFinishes}
          floorFinish={floorFinish}
          finishes={finishes}
          floors={floors}
          designs={designs}
          designsByKey={designsByKey}
          items={items}
          focusWall={focusWall}
          onFocusWall={setFocusWall}
          magnet={magnet}
          onToggleMagnet={() => setMagnet(m => !m)}
          lastAddedId={lastAddedId}
          onAddDesign={key => placeDesign(key, null)}
          onDropDesign={placeDesign}
          onMoveItem={moveItem}
          onRemoveItem={removeItem}
          onRotateItem={rotateItem}
          onSetWallFinish={setWallFinish}
          onApplyFinishAll={applyFinishAll}
          onSetFloor={setFloorFinishKey}
          stageApiRef={stageApiRef}
          totalPrice={totalPrice}
          notice={notice}
          onBack={() => setStep('dims')}
          submitting={submitting}
          orderError={orderError}
          onConfirm={handleOrder}
        />
      )}
    </div>
  )
}
