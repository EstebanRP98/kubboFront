'use client'

import React, { useState, useRef, useMemo } from 'react'
import dynamic from 'next/dynamic'
import { useQuery, useMutation } from '@apollo/client'

import { GET_MUEBLE_CONFIG, CREATE_DRAFT_MUEBLE_ORDER, GET_MUEBLE_UPLOAD_URL } from '@/lib/muebleQueries'
import { calcMueblePrice } from '@/lib/muebleUtils'
import MuebleSummaryView from '@/components/mueble/MuebleSummaryView'

// three.js/WebGL necesita window/document — nunca en SSR
const MuebleStage3D = dynamic(() => import('@/components/mueble/MuebleStage3D'), {
  ssr: false,
  loading: () => <div className="mueble-stage3d mueble-stage3d--loading">Cargando vista 3D…</div>,
})

// ── 1a · Bienvenida ───────────────────────────────────────────────
function WelcomeCard({ designs, onStart }) {
  return (
    <div className="mueble-card">
      <div className="mueble-hero-visual">
        <div className="mueble-hero-visual__topbar">
          <span className="mueble-hero-visual__brand">MyKubbo</span>
        </div>
        <div className="mueble-hero-visual__center">
          <div className="mueble-hero-visual__badge">Nuevo</div>
          <div className="mueble-hero-visual__shelf" />
        </div>
      </div>
      <div className="mueble-hero-body">
        <h2 className="mueble-hero-body__title">Diseñemos cómo<br />quedaría en casa</h2>
        <p className="mueble-hero-body__desc">
          Repisas flotantes de madera hechas a mano para que tu gato trepe, duerma y vigile desde lo alto.
          Elige tu pared, sus medidas y acomoda los muebles como te gusten.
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
        <button className="mueble-btn" onClick={onStart}>Diseñar mi pared →</button>
        <span className="mueble-hero-body__note">Sin cuenta ni registro · vista ilustrada, no es tu foto real</span>
      </div>
    </div>
  )
}

// ── 1b · Selección de pared ───────────────────────────────────────
function WallPickCard({ wallTypes, selectedKey, onSelect, onBack, onNext }) {
  return (
    <div className="mueble-card">
      <div className="mueble-nav">
        <button className="mueble-nav__back" onClick={onBack}>←</button>
        <span className="mueble-nav__logo">MyKubbo</span>
        <span className="mueble-nav__step">Paso 1 de 4</span>
      </div>
      <div className="mueble-step-body">
        <h3 className="mueble-step-title">¿Cómo es tu pared?</h3>
        <p className="mueble-step-desc">Elige la forma que más se parezca al lugar donde irán las repisas.</p>
        <div className="mueble-wall-grid">
          {wallTypes.map(wt => (
            <div
              key={wt.key}
              className={`mueble-wall-option ${selectedKey === wt.key ? 'active' : ''}`}
              onClick={() => onSelect(wt)}
            >
              <div className={`mueble-wall-option__illustration mueble-wall-option__illustration--${wt.key}`} />
              <div className="mueble-wall-option__row">
                <span>{wt.name}</span>
                <span className="mueble-wall-option__dot" />
              </div>
            </div>
          ))}
          <div className="mueble-wall-option mueble-wall-option--soon">
            <span className="mueble-wall-option--soon__num">+</span>
            <span>Próxima forma<br />de pared</span>
          </div>
        </div>
        <button className="mueble-btn" onClick={onNext} disabled={!selectedKey}>Continuar</button>
      </div>
    </div>
  )
}

// ── 1c · Dimensión y acabado ──────────────────────────────────────
function DimsFinishCard({ widthCm, heightCm, onWidth, onHeight, finishes, selectedFinishKey, onSelectFinish, onBack, onNext }) {
  return (
    <div className="mueble-card">
      <div className="mueble-nav">
        <button className="mueble-nav__back" onClick={onBack}>←</button>
        <span className="mueble-nav__logo">MyKubbo</span>
        <span className="mueble-nav__step">Paso 2 de 4</span>
      </div>
      <div className="mueble-step-body">
        <h3 className="mueble-step-title">Tamaño y acabado</h3>
        <div className="mueble-dims-row">
          <label className="mueble-field">
            <span>Ancho (cm)</span>
            <input type="number" value={widthCm} onChange={e => onWidth(Number(e.target.value))} />
          </label>
          <label className="mueble-field">
            <span>Alto (cm)</span>
            <input type="number" value={heightCm} onChange={e => onHeight(Number(e.target.value))} />
          </label>
        </div>
        <span className="mueble-hint-text">Valores por defecto cargados · edítalos si conoces tus medidas.</span>

        <span className="mueble-section-label">Acabado de la pared</span>
        <div className="mueble-finish-grid">
          {finishes.map(f => (
            <div key={f.key} className="mueble-finish-option" onClick={() => onSelectFinish(f)}>
              <span
                className={`mueble-finish-swatch ${selectedFinishKey === f.key ? 'active' : ''}`}
                style={f.kind === 'color' ? { background: f.colorHex } : undefined}
              >
                {f.kind === 'texture' && <img src={f.textureUrl || '/textures/brick.svg'} alt="" />}
              </span>
              <span className="mueble-finish-name">{f.name}</span>
            </div>
          ))}
        </div>

        <button className="mueble-btn" onClick={onNext}>Colocar muebles →</button>
      </div>
    </div>
  )
}

// ── 1d/1e · Colocación (web + móvil, layout responsive) ──────────
function PlacementView({
  wallType, widthCm, heightCm, finish, finishes, onSelectFinish, designs, designsByKey,
  placedItems, onAddDesign, onMoveItem, onRemoveItem, onDropDesign, onCanvasReady,
  totalPrice, onBack, submitting, orderError, onConfirm,
}) {
  const counts = useMemo(() => {
    const m = new Map()
    placedItems.forEach(it => m.set(it.name, (m.get(it.name) || 0) + 1))
    return m
  }, [placedItems])

  return (
    <div className="mueble-card mueble-card--wide">
      <div className="mueble-nav">
        <button className="mueble-nav__back" onClick={onBack}>←</button>
        <span className="mueble-nav__logo">MyKubbo</span>
        <span className="mueble-nav__step">Paso 3 de 4 · Arma tu Mueble</span>
      </div>

      <div className="mueble-placement">
        <div className="mueble-placement__stage">
          <MuebleStage3D
            widthCm={widthCm}
            heightCm={heightCm}
            finish={finish}
            items={placedItems}
            designsByKey={designsByKey}
            onMoveItem={onMoveItem}
            onRemoveItem={onRemoveItem}
            onDropDesign={onDropDesign}
            onReady={onCanvasReady}
          />
        </div>

        <div className="mueble-placement__panel">
          <div className="mueble-panel-section">
            <span className="mueble-panel-section__label">Muebles</span>
            <div className="mueble-catalog-row">
              {designs.map(d => (
                <div
                  key={d.key}
                  className="mueble-catalog-card"
                  draggable
                  onDragStart={e => e.dataTransfer.setData('text/plain', d.key)}
                  onClick={() => onAddDesign(d.key)}
                >
                  {d.thumbnailUrl
                    ? <img src={d.thumbnailUrl} alt={d.name} />
                    : <span className="mueble-catalog-card__fallback">🪵</span>
                  }
                  <span className="mueble-catalog-card__name">{d.name}</span>
                  <span className="mueble-catalog-card__price">${d.price} · arrastra o toca</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mueble-panel-section">
            <span className="mueble-panel-section__label">Acabado de la pared</span>
            <div className="mueble-finish-grid">
              {finishes.map(f => (
                <div key={f.key} className="mueble-finish-option" onClick={() => onSelectFinish(f)}>
                  <span
                    className={`mueble-finish-swatch ${finish?.key === f.key ? 'active' : ''}`}
                    style={f.kind === 'color' ? { background: f.colorHex } : undefined}
                  >
                    {f.kind === 'texture' && <img src={f.textureUrl || '/textures/brick.svg'} alt="" />}
                  </span>
                  <span className="mueble-finish-name">{f.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mueble-panel-summary">
            <span className="mueble-panel-section__label">Resumen</span>
            <div className="mueble-summary-row"><span>Pared</span><span>{wallType?.name} · {widthCm}×{heightCm} cm</span></div>
            <div className="mueble-summary-row"><span>Acabado</span><span>{finish?.name}</span></div>
            <div className="mueble-summary-divider" />
            {counts.size === 0 && <span className="mueble-hint-text">Aún no colocas muebles.</span>}
            {[...counts.entries()].map(([name, n]) => {
              const price = placedItems.find(it => it.name === name)?.price || 0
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
            <button className="mueble-btn" onClick={onConfirm} disabled={submitting || !placedItems.length}>
              {submitting ? 'Procesando...' : 'Ver mi diseño final →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Main ───────────────────────────────────────────────────────────
export default function MuebleConfigurator() {
  const { data, loading, error } = useQuery(GET_MUEBLE_CONFIG, {
    fetchPolicy: 'network-only',
    errorPolicy: 'all',
  })
  const [createDraft, { loading: submitting }] = useMutation(CREATE_DRAFT_MUEBLE_ORDER)
  const [getUploadUrl] = useMutation(GET_MUEBLE_UPLOAD_URL)

  const [step, setStep] = useState('hero') // hero | wall | dims | placement | confirm
  const [draftCode, setDraftCode] = useState(null)
  const [selectedWallType, setSelectedWallType] = useState(null)
  const [widthCm, setWidthCm] = useState(180)
  const [heightCm, setHeightCm] = useState(210)
  const [selectedFinish, setSelectedFinish] = useState(null)
  const [placedItems, setPlacedItems] = useState([])
  const [orderError, setOrderError] = useState('')

  const idCounter = useRef(0)
  const canvasElRef = useRef(null)

  const wallTypes = data?.wallTypes || []
  const finishes = data?.wallFinishes || []
  const designs = data?.furnitureDesigns || []
  const designsByKey = useMemo(() => new Map(designs.map(d => [d.key, d])), [designs])

  const totalPrice = calcMueblePrice(placedItems)

  const handlePickWallType = (wt) => {
    setSelectedWallType(wt)
    setWidthCm(wt.defaultWidthCm)
    setHeightCm(wt.defaultHeightCm)
  }

  const addDesign = (designKey) => {
    const design = designsByKey.get(designKey)
    if (!design) return
    const n = placedItems.length
    const xPct = 0.25 + ((n * 0.23) % 0.5)
    const yPct = 0.22 + ((n * 0.19) % 0.55)
    const id = ++idCounter.current
    setPlacedItems(prev => [...prev, {
      id, designKey, name: design.name, price: design.price,
      xCm: xPct * widthCm, yCm: yPct * heightCm,
    }])
  }

  const onDropDesign = (designKey, xCm, yCm) => {
    const design = designsByKey.get(designKey)
    if (!design) return
    const id = ++idCounter.current
    setPlacedItems(prev => [...prev, { id, designKey, name: design.name, price: design.price, xCm, yCm }])
  }

  const moveItem = (id, xCm, yCm) => {
    setPlacedItems(prev => prev.map(it => (it.id === id ? { ...it, xCm, yCm } : it)))
  }

  const removeItem = (id) => {
    setPlacedItems(prev => prev.filter(it => it.id !== id))
  }

  const handleOrder = async () => {
    setOrderError('')
    if (!placedItems.length) {
      setOrderError('Coloca al menos un mueble antes de continuar.')
      return
    }

    try {
      let snapshotKey = ''
      if (canvasElRef.current) {
        try {
          const blob = await new Promise(res => canvasElRef.current.toBlob(res, 'image/png'))
          if (blob) {
            const filename = `drafts/mueble-snapshots/tmp_${Date.now()}.png`
            const { data: urlData } = await getUploadUrl({ variables: { filename, contentType: 'image/png' } })
            if (urlData?.getMuebleUploadUrl) {
              await fetch(urlData.getMuebleUploadUrl.uploadUrl, {
                method: 'PUT', body: blob, headers: { 'Content-Type': 'image/png' },
              })
              snapshotKey = urlData.getMuebleUploadUrl.key
            }
          }
        } catch { /* snapshot optional */ }
      }

      const items = placedItems.map(it => ({ designKey: it.designKey, xCm: it.xCm, yCm: it.yCm, price: it.price }))

      const { data: draftData } = await createDraft({
        variables: {
          input: {
            wallType: { key: selectedWallType.key, name: selectedWallType.name },
            wallFinish: {
              key: selectedFinish.key, name: selectedFinish.name, kind: selectedFinish.kind,
              colorHex: selectedFinish.colorHex || '', textureUrl: selectedFinish.textureUrl || '',
            },
            widthCm,
            heightCm,
            items,
            totalPrice,
            snapshotImageUrl: snapshotKey,
            _trap: '',
          },
        },
      })
      setDraftCode(draftData.createDraftMuebleOrder.code)
      setStep('confirm')
    } catch (err) {
      setOrderError(err.message || 'Error al crear el pedido. Intenta de nuevo.')
    }
  }

  if (loading) return (
    <div className="mueble-page">
      <div className="mueble-loading"><div className="mueble-loading__spinner" /><p>Cargando...</p></div>
    </div>
  )

  if (error) return (
    <div className="mueble-page">
      <div className="mueble-loading"><p>Error cargando la configuración. Recarga la página.</p></div>
    </div>
  )

  if (step === 'confirm' && draftCode) {
    return <MuebleSummaryView code={draftCode} onBack={() => setStep('placement')} />
  }

  return (
    <div className="mueble-page">
      {step === 'hero' && (
        <WelcomeCard designs={designs} onStart={() => setStep('wall')} />
      )}
      {step === 'wall' && (
        <WallPickCard
          wallTypes={wallTypes}
          selectedKey={selectedWallType?.key}
          onSelect={handlePickWallType}
          onBack={() => setStep('hero')}
          onNext={() => setStep('dims')}
        />
      )}
      {step === 'dims' && (
        <DimsFinishCard
          widthCm={widthCm}
          heightCm={heightCm}
          onWidth={setWidthCm}
          onHeight={setHeightCm}
          finishes={finishes}
          selectedFinishKey={selectedFinish?.key}
          onSelectFinish={setSelectedFinish}
          onBack={() => setStep('wall')}
          onNext={() => setStep('placement')}
        />
      )}
      {step === 'placement' && (
        <PlacementView
          wallType={selectedWallType}
          widthCm={widthCm}
          heightCm={heightCm}
          finish={selectedFinish}
          finishes={finishes}
          onSelectFinish={setSelectedFinish}
          designs={designs}
          designsByKey={designsByKey}
          placedItems={placedItems}
          onAddDesign={addDesign}
          onMoveItem={moveItem}
          onRemoveItem={removeItem}
          onDropDesign={onDropDesign}
          onCanvasReady={(el) => { canvasElRef.current = el }}
          totalPrice={totalPrice}
          onBack={() => setStep('dims')}
          submitting={submitting}
          orderError={orderError}
          onConfirm={handleOrder}
        />
      )}
    </div>
  )
}
