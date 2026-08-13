'use client'

import React, { useState, useEffect } from 'react'
import { useQuery, useMutation } from '@apollo/client'
import {
  DndContext, closestCenter, PointerSensor, useSensor, useSensors,
} from '@dnd-kit/core'
import {
  SortableContext, useSortable, horizontalListSortingStrategy, arrayMove,
} from '@dnd-kit/sortable'

import { GET_COLLAR_CONFIG, CREATE_DRAFT_ORDER, GET_UPLOAD_URL } from '@/lib/collarQueries'
import { calcPrice, BEAD_COLORS, LETTER_PALETTE } from '@/lib/collarUtils'
import CollarSummaryView from '@/components/collar/CollarSummaryView'

const SIZE_OPTS = [
  { key: 'S', range: '18–24 cm' },
  { key: 'M', range: '25–34 cm' },
  { key: 'L', range: '35–44 cm' },
]

// categories come from the DB now — no hardcoded list

const BEAD_BG = (i) => BEAD_COLORS[i % BEAD_COLORS.length]

function braidStyle(color, deg) {
  if (!color) return { background: '#cab9ed' }
  return { background: `repeating-linear-gradient(${deg}deg, ${color.lightHex} 0px, ${color.lightHex} 5px, ${color.darkHex} 5px, ${color.darkHex} 10px)` }
}

// ── Sortable collar item ─────────────────────────────────────────
function SortableCollarItem({ item, onRemove }) {
  const {
    attributes, listeners, setNodeRef, transform, transition, isDragging,
  } = useSortable({ id: item.key })

  const style = {
    transform: transform
      ? `translate3d(${Math.round(transform.x)}px, ${Math.round(transform.y)}px, 0)`
      : undefined,
    transition,
    opacity: isDragging ? 0.45 : 1,
    cursor: 'grab',
    touchAction: 'none',
  }

  return (
    <div ref={setNodeRef} style={style} className="collar-item-wrap" {...attributes} {...listeners}>
      <div className="collar-item-ring" />
      <div className="collar-item-hang">
        {item.type === 'charm' ? (
          item.imageUrl
            ? <img src={item.imageUrl} alt={item.name} className="collar-charm-img" />
            : <span className="collar-charm-fallback">🐾</span>
        ) : (
          <div className="collar-bead-outer" style={{ background: item.bg }}>
            <span className="collar-bead-char">{item.char}</span>
          </div>
        )}
      </div>
      {/* stop propagation so click doesn't trigger drag */}
      <button
        className="collar-item-remove"
        onPointerDown={e => e.stopPropagation()}
        onClick={() => onRemove(item.key)}
      >
        quitar
      </button>
    </div>
  )
}

// ── Charm card (reusable) ─────────────────────────────────────────
function CharmCard({ charm, isActive, isDisabled, onToggle }) {
  return (
    <div
      className={`collar-charm-card ${isActive ? 'active' : ''} ${isDisabled ? 'disabled' : ''}`}
      onClick={() => !isDisabled && onToggle(charm)}
    >
      <div className="collar-item-hang">
        {charm.imageUrl
          ? <img src={charm.imageUrl} alt={charm.name} style={{ width: 32, height: 32, objectFit: 'contain' }} />
          : <span style={{ fontSize: '1.3rem' }}>🐾</span>
        }
      </div>
      <span className="collar-charm-card__name">{charm.name}</span>
      {isActive
        ? <div className="collar-charm-card__check">✓</div>
        : <span className="collar-charm-card__add">+</span>
      }
    </div>
  )
}

// ── Hero card (step 1a) ──────────────────────────────────────────
function HeroCard({ pricing, onStart }) {
  return (
    <div className="collar-card">
      <div className="collar-hero-visual">
        <div className="collar-hero-visual__topbar">
          <span className="collar-hero-visual__brand">MyKubbo</span>
        </div>
        <div className="collar-hero-visual__center">
          <div className="collar-hero-visual__circle">
            <div style={{ width: 210, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0 }}>
              <div className="collar-band collar-band--hero">
                <div className="collar-band__top" style={{ background: 'repeating-linear-gradient(58deg,#c58fc9 0 5px,#7a3f7e 5px 10px)' }} />
                <div className="collar-band__bot" style={{ background: 'repeating-linear-gradient(-58deg,#c58fc9 0 5px,#7a3f7e 5px 10px)' }} />
              </div>
              <div style={{ display: 'flex', gap: 14, paddingTop: 2 }}>
                {[3.4, 3.9, 3.1].map((s, i) => (
                  <div key={i} className="collar-item-wrap">
                    <div className="collar-item-ring" />
                    <div className="collar-item-hang">
                      <span style={{ fontSize: '1.4rem', animation: `collar-sway ${s}s ease-in-out infinite` }}>
                        {['🦴','❤️','⭐'][i]}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <span className="collar-hero-visual__badge">Hecho a mano</span>
          </div>
        </div>
      </div>

      <div className="collar-hero-body">
        <h2 className="collar-hero-body__title">Arma el collar<br />de tu gato</h2>
        <p className="collar-hero-body__desc">Tela trenzada a mano, charms a tu gusto y su nombre en cuentas de colores. Lo tejemos para ti en 3 días.</p>
        <div className="collar-hero-pricing">
          <div className="collar-hero-pricing__item">
            <span className="collar-hero-pricing__amount">${pricing?.basePrice ?? 4}</span>
            <span className="collar-hero-pricing__label">collar base</span>
          </div>
          <div className="collar-hero-pricing__divider" />
          <div className="collar-hero-pricing__item">
            <span className="collar-hero-pricing__amount">${pricing?.charmPrice ?? 1}</span>
            <span className="collar-hero-pricing__label">por charm</span>
          </div>
          <div className="collar-hero-pricing__divider" />
          <div className="collar-hero-pricing__item">
            <span className="collar-hero-pricing__amount">${pricing?.letterPrice ?? 0.5}</span>
            <span className="collar-hero-pricing__label">por letra</span>
          </div>
        </div>
        <button className="collar-btn" onClick={onStart}>Empezar a armar →</button>
        <span className="collar-hero-body__note">Sin cuenta ni registro · pides por WhatsApp</span>
      </div>
    </div>
  )
}

// ── Config card (step 1b) ────────────────────────────────────────
function ConfigCard({
  colors, designs, charms, categories, pricing,
  selectedColor, setSelectedColor,
  selectedDesign,
  selectedSize, setSelectedSize,
  selectedItems, setSelectedItems,
  petName, setPetName,
  itemOrder, setItemOrder,
  letterColors, setLetterColors,
  onBack, onNext,
  submitting, orderError,
  previewRef,
}) {
  const [showAllColors, setShowAllColors] = useState(false)
  const [showAllCharms, setShowAllCharms] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [selectedLetterKeys, setSelectedLetterKeys] = useState(() => new Set())

  useEffect(() => { setMounted(true) }, [])

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  )

  const maxCharms  = pricing?.maxCharms  ?? 6
  const maxLetters = pricing?.maxLetters ?? 10

  const letterItems = petName.toUpperCase().replace(/[^A-Z]/g, '').split('').slice(0, maxLetters)
    .map((ch, i) => ({
      type: 'letter', key: `letter-${i}`, char: ch,
      bg: letterColors[`letter-${i}`] || BEAD_BG(i),
    }))

  // Remove stale selected keys when letters are deleted
  useEffect(() => {
    const valid = new Set(letterItems.map(l => l.key))
    setSelectedLetterKeys(prev => {
      const next = new Set([...prev].filter(k => valid.has(k)))
      return next.size === prev.size ? prev : next
    })
  }, [petName]) // eslint-disable-line react-hooks/exhaustive-deps

  const charmItems = selectedItems.map(c => ({
    type: 'charm', key: c.key, char: '', imageUrl: c.imageUrl, name: c.name,
  }))

  // Build ordered allItems from itemOrder
  const allItemsMap = Object.fromEntries([...charmItems, ...letterItems].map(i => [i.key, i]))
  const allItemsSorted = itemOrder.map(k => allItemsMap[k]).filter(Boolean)
  const hasItems = allItemsSorted.length > 0

  const charmCount   = selectedItems.length
  const letterCount  = letterItems.length
  const charmsTotal  = `$${(charmCount * (pricing?.charmPrice ?? 1)).toFixed(2)}`
  const lettersTotal = `$${(letterCount * (pricing?.letterPrice ?? 0.5)).toFixed(2)}`
  const total        = `$${calcPrice(pricing, charmCount, letterCount).toFixed(2)}`

  const atMax = charmCount >= maxCharms

  const toggleCharm = (charm) => {
    setSelectedItems(prev => {
      const exists = prev.find(c => c.key === charm.key)
      if (exists) return prev.filter(c => c.key !== charm.key)
      if (prev.length >= maxCharms) return prev
      return [...prev, charm]
    })
  }

  const removeItem = (itemKey) => {
    if (itemKey.startsWith('letter-')) {
      const idx = parseInt(itemKey.split('-')[1])
      const letters = petName.toUpperCase().replace(/[^A-Z]/g, '').split('')
      letters.splice(idx, 1)
      setPetName(letters.join(''))
    } else {
      setSelectedItems(prev => prev.filter(c => c.key !== itemKey))
    }
  }

  const handleDragEnd = (event) => {
    const { active, over } = event
    if (active.id !== over?.id) {
      setItemOrder(prev => {
        const oldIndex = prev.indexOf(active.id)
        const newIndex = prev.indexOf(over.id)
        return arrayMove(prev, oldIndex, newIndex)
      })
    }
  }

  const handleName = (e) => {
    const val = e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, maxLetters)
    setPetName(val)
  }

  return (
    <div className="collar-card">
      {/* nav */}
      <div className="collar-nav">
        <button className="collar-nav__back" onClick={onBack}>←</button>
        <span className="collar-nav__logo">MyKubbo</span>
        <span className="collar-nav__step">Paso 1 de 2</span>
      </div>

      {/* config body */}
      <div className="collar-config-body">

        {/* 1 · Color */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
          <span className="collar-section-label">1 · Color de la tela</span>
          <div className="collar-color-grid">
            {(showAllColors ? colors : colors.slice(0, 4)).map(color => (
              <div
                key={color.key}
                className={`collar-color-option ${selectedColor?.key === color.key ? 'active' : ''}`}
                onClick={() => setSelectedColor(color)}
              >
                <div className="collar-color-swatch">
                  <div className="collar-color-swatch__top" style={braidStyle(color, 58)} />
                  <div className="collar-color-swatch__bot" style={braidStyle(color, -58)} />
                </div>
                <span className="collar-color-name">{color.name}</span>
              </div>
            ))}
          </div>
          {colors.length > 4 && (
            <button className="collar-color-toggle" onClick={() => setShowAllColors(v => !v)}>
              {showAllColors ? 'Ver menos' : `Ver todos los colores (${colors.length})`}
            </button>
          )}
        </div>

        {/* 2 · Talla */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
          <span className="collar-section-label">2 · Talla</span>
          <div className="collar-size-row">
            {SIZE_OPTS.map(s => (
              <div
                key={s.key}
                className={`collar-size-option ${selectedSize === s.key ? 'active' : ''}`}
                onClick={() => setSelectedSize(s.key)}
              >
                <span className="collar-size-option__key">{s.key}</span>
                <span className="collar-size-option__range">{s.range}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 3 · Charms */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
          <span className="collar-section-label">
            3 · Charms
            <span className="collar-section-label__counter">
              ${(pricing?.charmPrice ?? 1).toFixed(2)} c/u · <strong>{charmCount}/{maxCharms}</strong>
            </span>
          </span>

          {/* top 4 charms (collapsed) */}
          {!showAllCharms && (
            <>
              <span style={{ fontSize: 12, color: '#9399a6', marginTop: -4 }}>Los más pedidos</span>
              <div className="collar-charm-row">
                {charms.slice(0, 4).map(charm => (
                  <CharmCard
                    key={charm.key}
                    charm={charm}
                    isActive={selectedItems.some(c => c.key === charm.key)}
                    isDisabled={!selectedItems.some(c => c.key === charm.key) && atMax}
                    onToggle={toggleCharm}
                  />
                ))}
              </div>
            </>
          )}

          {/* expanded panel — grouped by category (dynamic from DB) */}
          {showAllCharms && (
            <div className="collar-charm-panel">
              {categories.length > 0
                ? categories.map(cat => {
                    const getCharmCategories = (charm) =>
                      charm.categories?.length ? charm.categories : (charm.category ? [charm.category] : [])
                    const list = charms.filter(c => getCharmCategories(c).includes(cat.name))
                    if (!list.length) return null
                    return (
                      <div key={cat.id} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <span className="collar-charm-category-label">{cat.name}</span>
                        <div className="collar-charm-row" style={{ flexWrap: 'wrap' }}>
                          {list.map(charm => (
                            <CharmCard
                              key={charm.key}
                              charm={charm}
                              isActive={selectedItems.some(c => c.key === charm.key)}
                              isDisabled={!selectedItems.some(c => c.key === charm.key) && atMax}
                              onToggle={toggleCharm}
                            />
                          ))}
                        </div>
                      </div>
                    )
                  })
                : (
                  // fallback: flat list when no categories defined yet
                  <div className="collar-charm-row" style={{ flexWrap: 'wrap' }}>
                    {charms.map(charm => (
                      <CharmCard
                        key={charm.key}
                        charm={charm}
                        isActive={selectedItems.some(c => c.key === charm.key)}
                        isDisabled={!selectedItems.some(c => c.key === charm.key) && atMax}
                        onToggle={toggleCharm}
                      />
                    ))}
                  </div>
                )
              }
            </div>
          )}

          <button className="collar-color-toggle" onClick={() => setShowAllCharms(v => !v)}>
            {showAllCharms ? 'Ver menos' : `Ver todos los charms (${(() => {
              const activeCatNames = new Set(categories.map(c => c.name))
              const getCharmCats = c => c.categories?.length ? c.categories : (c.category ? [c.category] : [])
              return new Set(charms.filter(c => getCharmCats(c).some(cat => activeCatNames.has(cat))).map(c => c.key)).size
            })()})`}
          </button>

          {atMax && (
            <span className="collar-charm-max-msg">Llegaste al máximo de charms. Quita uno para cambiarlo.</span>
          )}
        </div>

        {/* 4 · Nombre */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
          <span className="collar-section-label">
            4 · Nombre en cuentas <span style={{ fontFamily: 'var(--tg-body-font-family)', fontSize: 13, fontWeight: 500, color: '#9399a6' }}>(opcional)</span>
            <span className="collar-section-label__counter">${(pricing?.letterPrice ?? 0.5).toFixed(2)} · <strong>{letterCount}/{maxLetters}</strong></span>
          </span>
          <input
            className="collar-name-input"
            value={petName}
            onChange={handleName}
            placeholder="Déjalo vacío si no quieres nombre"
          />
          <span className="collar-name-hint">Alfabeto completo A–Z · cuentas acrílicas de color</span>

          {/* Color picker for letter beads */}
          {letterItems.length > 0 && (
            <div className="collar-letter-picker">
              <div className="collar-letter-picker__beads">
                {letterItems.map(item => (
                  <div
                    key={item.key}
                    className={`collar-letter-bead-wrap ${selectedLetterKeys.has(item.key) ? 'collar-letter-bead-wrap--active' : ''}`}
                    onClick={() => setSelectedLetterKeys(prev => {
                      const next = new Set(prev)
                      next.has(item.key) ? next.delete(item.key) : next.add(item.key)
                      return next
                    })}
                  >
                    <div className="collar-bead-outer collar-bead-outer--picker" style={{ background: item.bg }}>
                      <span className="collar-bead-char">{item.char}</span>
                    </div>
                  </div>
                ))}
                <button
                  className={`collar-all-pill ${selectedLetterKeys.size === letterItems.length ? 'collar-all-pill--active' : ''}`}
                  onClick={() => {
                    if (selectedLetterKeys.size === letterItems.length) {
                      setSelectedLetterKeys(new Set())
                    } else {
                      setSelectedLetterKeys(new Set(letterItems.map(l => l.key)))
                    }
                  }}
                >
                  Todas
                </button>
              </div>
              <p className="collar-letter-picker__hint">
                {selectedLetterKeys.size === 0
                  ? 'Toca una letra para personalizar su color, o toca "Todas"'
                  : `${selectedLetterKeys.size === letterItems.length ? 'Todas seleccionadas' : `${selectedLetterKeys.size} seleccionada${selectedLetterKeys.size > 1 ? 's' : ''}`} · elige el color:`}
              </p>
              <div className="collar-palette">
                {LETTER_PALETTE.map(hex => (
                  <button
                    key={hex}
                    className="collar-palette__dot"
                    style={{ background: hex }}
                    onClick={() => {
                      const keysToUpdate = selectedLetterKeys.size > 0
                        ? [...selectedLetterKeys]
                        : letterItems.map(l => l.key)
                      setLetterColors(prev => {
                        const next = { ...prev }
                        keysToUpdate.forEach(k => { next[k] = hex })
                        return next
                      })
                    }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* preview */}
        <div className="collar-preview-section" ref={previewRef}>
          <div className="collar-band collar-band--config" style={{ width: '100%' }}>
            <div className="collar-band__top" style={braidStyle(selectedColor, selectedDesign?.degTop ?? 58)} />
            <div className="collar-band__bot" style={braidStyle(selectedColor, -(selectedDesign?.degTop ?? 58))} />
          </div>

          {mounted ? (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={allItemsSorted.map(i => i.key)} strategy={horizontalListSortingStrategy}>
                <div className="collar-items-row">
                  {hasItems ? allItemsSorted.map(item => (
                    <SortableCollarItem key={item.key} item={item} onRemove={removeItem} />
                  )) : (
                    <span className="collar-preview-empty">Agrega charms o el nombre ↓</span>
                  )}
                </div>
              </SortableContext>
            </DndContext>
          ) : (
            <div className="collar-items-row">
              {hasItems ? allItemsSorted.map(item => (
                <div key={item.key} className="collar-item-wrap">
                  <div className="collar-item-ring" />
                  <div className="collar-item-hang">
                    {item.type === 'charm' ? (
                      item.imageUrl
                        ? <img src={item.imageUrl} alt={item.name} className="collar-charm-img" />
                        : <span className="collar-charm-fallback">🐾</span>
                    ) : (
                      <div className="collar-bead-outer" style={{ background: item.bg }}>
                        <span className="collar-bead-char">{item.char}</span>
                      </div>
                    )}
                  </div>
                </div>
              )) : (
                <span className="collar-preview-empty">Agrega charms o el nombre ↓</span>
              )}
            </div>
          )}

          {hasItems && (
            <span className="collar-preview-hint">⠿ Arrastra cualquier dije para reordenarlo</span>
          )}
        </div>

        {/* 5 · Precio */}
        <div className="collar-price-box">
          <div className="collar-price-row">
            <span>Collar base ({selectedSize})</span><span>${(pricing?.basePrice ?? 4).toFixed(2)}</span>
          </div>
          <div className="collar-price-row">
            <span>Charms × {charmCount}</span><span>{charmsTotal}</span>
          </div>
          <div className="collar-price-row">
            <span>Letras × {letterCount}</span><span>{lettersTotal}</span>
          </div>
          <div className="collar-price-divider" />
          <div className="collar-price-total">
            <span className="collar-price-total__label">Total</span>
            <span className="collar-price-total__amount">{total}</span>
          </div>
        </div>

        {orderError && <span className="collar-error">{orderError}</span>}

        <button
          className="collar-btn"
          onClick={onNext}
          disabled={submitting || !selectedColor}
        >
          {submitting ? 'Procesando...' : 'Ver resumen →'}
        </button>
      </div>
    </div>
  )
}

// ── Main ─────────────────────────────────────────────────────────
export default function CollarConfigurator() {
  const previewRef = React.useRef(null)

  const { data, loading, error } = useQuery(GET_COLLAR_CONFIG, {
    fetchPolicy: 'network-only',
    errorPolicy: 'all',
  })
  const [createDraft, { loading: submitting }] = useMutation(CREATE_DRAFT_ORDER)
  const [getUploadUrl] = useMutation(GET_UPLOAD_URL)

  const [step, setStep]                   = useState('hero')
  const [draftCode, setDraftCode]         = useState(null)
  const [selectedColor, setSelectedColor] = useState(null)
  const [selectedSize, setSelectedSize]   = useState('M')
  const [selectedItems, setSelectedItems] = useState([])
  const [petName, setPetName]             = useState('')
  const [itemOrder, setItemOrder]         = useState([])  // ordered keys for drag-n-drop
  const [letterColors, setLetterColors]   = useState({})  // { 'letter-0': '#hex', ... }
  const [orderError, setOrderError]       = useState('')

  const pricing    = data?.collarPricing
  const colors     = data?.collarColors           || []
  const designs    = data?.collarDesigns          || []
  const charms     = data?.collarCharms           || []
  const categories = data?.collarCharmCategories  || []
  const design     = designs[0]

  // Auto-select first color
  useEffect(() => {
    if (colors.length && !selectedColor) {
      setSelectedColor(colors.find(c => c.showFirst) || colors[0])
    }
  }, [colors])

  // Sync itemOrder when selectedItems or petName changes
  useEffect(() => {
    const charmKeys  = selectedItems.map(c => c.key)
    const letterKeys = petName.toUpperCase().replace(/[^A-Z]/g, '').split('')
      .map((_, i) => `letter-${i}`)
    const allKeys = [...charmKeys, ...letterKeys]

    setItemOrder(prev => {
      const filtered = prev.filter(k => allKeys.includes(k))
      const newKeys  = allKeys.filter(k => !prev.includes(k))
      return [...filtered, ...newKeys]
    })
  }, [selectedItems, petName])

  const handleOrder = async () => {
    setOrderError('')
    if (!selectedColor || !selectedSize) {
      setOrderError('Selecciona color y talla.')
      return
    }

    try {
      // Build items respecting itemOrder
      const letterItems = petName.toUpperCase().replace(/[^A-Z]/g, '').split('')
        .map((ch, i) => ({
          type: 'letter', key: `letter-${i}`, name: ch,
          color: letterColors[`letter-${i}`] || BEAD_COLORS[i % BEAD_COLORS.length],
        }))
      const charmItems = selectedItems.map(c => ({
        type: 'charm', key: c.key, name: c.name, imageUrl: c.imageUrl || '',
      }))
      const itemsMap = Object.fromEntries([...charmItems, ...letterItems].map(i => [i.key, i]))
      const allItems = itemOrder
        .map(k => itemsMap[k])
        .filter(Boolean)
        .map((item, i) => ({ ...item, order: i, imageUrl: item.imageUrl || '' }))

      const totalPrice = calcPrice(pricing, selectedItems.length, letterItems.length)

      // Snapshot
      let snapshotKey = ''
      if (previewRef.current) {
        try {
          const { default: html2canvas } = await import('html2canvas')
          const canvas = await html2canvas(previewRef.current, { scale: 2, useCORS: true })
          const blob = await new Promise(res => canvas.toBlob(res, 'image/png'))
          if (blob) {
            const filename = `drafts/snapshots/tmp_${Date.now()}.png`
            const { data: urlData } = await getUploadUrl({ variables: { filename, contentType: 'image/png' } })
            if (urlData?.getUploadUrl) {
              await fetch(urlData.getUploadUrl.uploadUrl, {
                method: 'PUT', body: blob, headers: { 'Content-Type': 'image/png' },
              })
              snapshotKey = urlData.getUploadUrl.key
            }
          }
        } catch { /* snapshot optional */ }
      }

      const { data: draftData } = await createDraft({
        variables: {
          input: {
            collarColor:  { key: selectedColor.key, name: selectedColor.name, lightHex: selectedColor.lightHex, darkHex: selectedColor.darkHex },
            collarDesign: design
              ? { name: design.name, degTop: design.degTop, degBottom: design.degBottom }
              : { name: 'Sencillo', degTop: 58, degBottom: 122 },
            size:             selectedSize,
            items:            allItems,
            totalPrice,
            snapshotImageUrl: snapshotKey,
            _trap: '',
          },
        },
      })
      setDraftCode(draftData.createDraftOrder.code)
      setStep('summary')
    } catch (err) {
      setOrderError(err.message || 'Error al crear el pedido. Intenta de nuevo.')
    }
  }

  if (loading) return (
    <div className="collar-page">
      <div className="collar-loading">
        <div className="collar-loading__spinner" />
        <p>Cargando...</p>
      </div>
    </div>
  )

  if (error) return (
    <div className="collar-page">
      <div className="collar-loading">
        <p>Error cargando la configuración. Recarga la página.</p>
      </div>
    </div>
  )

  if (step === 'summary' && draftCode) {
    return <CollarSummaryView code={draftCode} onBack={() => setStep('config')} />
  }

  return (
    <div className="collar-page">
      {step === 'hero' ? (
        <HeroCard pricing={pricing} onStart={() => setStep('config')} />
      ) : (
        <ConfigCard
          colors={colors}
          designs={designs}
          charms={charms}
          pricing={pricing}
          selectedColor={selectedColor}
          setSelectedColor={setSelectedColor}
          selectedDesign={design}
          selectedSize={selectedSize}
          setSelectedSize={setSelectedSize}
          categories={categories}
          selectedItems={selectedItems}
          setSelectedItems={setSelectedItems}
          petName={petName}
          setPetName={setPetName}
          itemOrder={itemOrder}
          setItemOrder={setItemOrder}
          letterColors={letterColors}
          setLetterColors={setLetterColors}
          onBack={() => setStep('hero')}
          onNext={handleOrder}
          submitting={submitting}
          orderError={orderError}
          previewRef={previewRef}
        />
      )}
    </div>
  )
}
