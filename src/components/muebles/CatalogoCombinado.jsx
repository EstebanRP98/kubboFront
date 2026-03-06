'use client'

import React, { useState } from 'react'
import { gql, useQuery } from '@apollo/client'

// ── Queries ──────────────────────────────────────────────────
const GET_FURNITURES = gql`
  query GetFurnitures($type: String, $style: String, $minPrice: Float, $maxPrice: Float) {
    furnitures(type: $type, style: $style, minPrice: $minPrice, maxPrice: $maxPrice) {
      id name tagline description type price
      mainImage images style colors dimensions materials details available order
    }
  }
`

const GET_CHARMS = gql`
  query GetCharmsForCatalogo($category: String) {
    charms(category: $category) {
      id name tagline description price mainImage images
      category details emoji color available order
    }
  }
`

// ── WhatsApp ─────────────────────────────────────────────────
const WHATSAPP_NUMBER = 'WHATSAPP_NUMBER'
const buildWALink = (name, type) => {
  const msg = encodeURIComponent(
    `¡Hola! Me interesa ${type === 'charm' ? 'el Charm' : 'el mueble'} "${name}" de Kubbo. ¿Cómo puedo pedirlo?`
  )
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`
}

// ── Íconos por tipo/estilo ────────────────────────────────────
const FURNITURE_EMOJI = { repisa: '🪵', rascador: '🐱' }
const STYLE_LABEL = { natural: '🌿 Natural', blanco: '🤍 Blanco', negro: '🖤 Negro', nogal: '🪵 Nogal' }
const CHARM_CATEGORY = { dog: '🐕 Perros', cat: '🐱 Gatos', both: '🐾 Todos' }

// ── Tarjeta Mueble ────────────────────────────────────────────
const FurnitureCard = ({ item }) => {
  const hasImage = item.mainImage && !item.mainImage.startsWith('PLACEHOLDER')
  const bgColor = item.style === 'negro' ? '#1f2937'
    : item.style === 'nogal' ? '#92400e'
    : item.style === 'blanco' ? '#f3f4f6'
    : '#d97706'

  return (
    <div className="furniture-card h-100">
      <div className="furniture-card__visual" style={{ background: `linear-gradient(135deg, ${bgColor}22, ${bgColor}44)` }}>
        {hasImage
          ? <img src={item.mainImage} alt={item.name} />
          : <span className="furniture-card__emoji">{FURNITURE_EMOJI[item.type] || '🪵'}</span>
        }
        <span className="furniture-card__type-badge">{item.type}</span>
        {item.style && <span className="furniture-card__style-badge">{STYLE_LABEL[item.style] || item.style}</span>}
      </div>

      <div className="furniture-card__body">
        <h3 className="furniture-card__name">{item.name}</h3>
        {item.tagline && <p className="furniture-card__tagline">"{item.tagline}"</p>}

        <div className="furniture-card__meta">
          {item.dimensions && <span className="furniture-card__meta-item">📐 {item.dimensions}</span>}
          {item.materials?.[0] && <span className="furniture-card__meta-item">🪵 {item.materials[0]}</span>}
        </div>

        {item.details?.length > 0 && (
          <ul className="furniture-card__details">
            {item.details.slice(0, 3).map((d, i) => <li key={i}>{d}</li>)}
          </ul>
        )}

        <div className="furniture-card__footer">
          <div className="furniture-card__price">
            ${item.price.toFixed(2)}<span>USD</span>
          </div>
          <a href={buildWALink(item.name, 'mueble')} target="_blank" rel="noopener noreferrer" className="furniture-card__cta">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
            Pedir
          </a>
        </div>
      </div>
    </div>
  )
}

// ── Tarjeta Charm (reutiliza estilos del charm-card) ──────────
const CharmCardSmall = ({ charm }) => {
  const hasImage = charm.mainImage && !charm.mainImage.startsWith('PLACEHOLDER')
  const bg = charm.color || '#cab9ed'

  return (
    <div className="charm-card h-100">
      <div className="charm-card__visual" style={{ background: `linear-gradient(135deg, ${bg}33, ${bg}66)` }}>
        {hasImage
          ? <img src={charm.mainImage} alt={charm.name} />
          : <span className="charm-card__emoji-fallback">{charm.emoji}</span>
        }
        <span className="charm-card__badge">{CHARM_CATEGORY[charm.category] || '🐾'}</span>
      </div>

      <div className="charm-card__body">
        <h3 className="charm-card__name">Charm {charm.name}</h3>
        {charm.tagline && <p className="charm-card__tagline">"{charm.tagline}"</p>}
        {charm.details?.length > 0 && (
          <ul className="charm-card__details">
            {charm.details.slice(0, 2).map((d, i) => <li key={i}>{d}</li>)}
          </ul>
        )}
        <div className="charm-card__footer">
          <div className="charm-card__price">${charm.price.toFixed(2)}<span>USD</span></div>
          <a href={buildWALink(charm.name, 'charm')} target="_blank" rel="noopener noreferrer" className="charm-card__cta">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
            Pedir
          </a>
        </div>
      </div>
    </div>
  )
}

// ── Componente principal ──────────────────────────────────────
export const CatalogoCombinado = () => {
  const [tab, setTab] = useState('todo')          // todo | muebles | charms
  const [furnitureType, setFurnitureType] = useState('')
  const [style, setStyle] = useState('')
  const [charmCategory, setCharmCategory] = useState('')
  const [maxPrice, setMaxPrice] = useState('')

  const showFurniture = tab === 'todo' || tab === 'muebles'
  const showCharms = tab === 'todo' || tab === 'charms'

  const { data: furnitureData, loading: fLoading } = useQuery(GET_FURNITURES, {
    skip: !showFurniture,
    variables: {
      type: furnitureType || undefined,
      style: style || undefined,
      maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
    },
  })

  const { data: charmData, loading: cLoading } = useQuery(GET_CHARMS, {
    skip: !showCharms,
    variables: { category: charmCategory || undefined },
  })

  const loading = fLoading || cLoading
  const furnitures = furnitureData?.furnitures || []
  const charms = charmData?.charms || []

  return (
    <>
      {/* Filtros sticky */}
      <div className="catalogo-filters">
        <div className="container">
          <div className="catalogo-filters__group">

            {/* Tabs principales */}
            <span className="catalogo-filters__label">Ver:</span>
            {[
              { key: 'todo', label: '🛍️ Todo' },
              { key: 'muebles', label: '🪵 Muebles' },
              { key: 'charms', label: '🦴 Charms' },
            ].map(t => (
              <button
                key={t.key}
                className={`catalogo-filter-btn ${tab === t.key ? 'active' : ''}`}
                onClick={() => { setTab(t.key); setFurnitureType(''); setStyle(''); setCharmCategory('') }}
              >
                {t.label}
              </button>
            ))}

            {/* Separador */}
            {showFurniture && <div className="catalogo-filters__sep" />}

            {/* Filtros de muebles */}
            {showFurniture && (
              <>
                <span className="catalogo-filters__label">Tipo:</span>
                {[{ k: '', l: 'Todos' }, { k: 'repisa', l: 'Repisas' }, { k: 'rascador', l: 'Rascadores' }].map(f => (
                  <button key={f.k} className={`catalogo-filter-btn ${furnitureType === f.k ? 'active' : ''}`} onClick={() => setFurnitureType(f.k)}>
                    {f.l}
                  </button>
                ))}
                <div className="catalogo-filters__sep" />
                <span className="catalogo-filters__label">Estilo:</span>
                {[{ k: '', l: 'Todos' }, { k: 'natural', l: '🌿 Natural' }, { k: 'blanco', l: '🤍 Blanco' }, { k: 'negro', l: '🖤 Negro' }, { k: 'nogal', l: '🪵 Nogal' }].map(f => (
                  <button key={f.k} className={`catalogo-filter-btn ${style === f.k ? 'active' : ''}`} onClick={() => setStyle(f.k)}>
                    {f.l}
                  </button>
                ))}
              </>
            )}

            {/* Filtros de charms */}
            {showCharms && tab === 'charms' && (
              <>
                <div className="catalogo-filters__sep" />
                <span className="catalogo-filters__label">Para:</span>
                {[{ k: '', l: '🐾 Todos' }, { k: 'cat', l: '🐱 Gatos' }, { k: 'dog', l: '🐕 Perros' }].map(f => (
                  <button key={f.k} className={`catalogo-filter-btn ${charmCategory === f.k ? 'active' : ''}`} onClick={() => setCharmCategory(f.k)}>
                    {f.l}
                  </button>
                ))}
              </>
            )}

            {/* Filtro precio */}
            <div className="catalogo-filters__sep" />
            <span className="catalogo-filters__label">Precio max:</span>
            {[{ k: '', l: 'Todos' }, { k: '30', l: 'Hasta $30' }, { k: '50', l: 'Hasta $50' }, { k: '80', l: 'Hasta $80' }].map(p => (
              <button key={p.k} className={`catalogo-filter-btn ${maxPrice === p.k ? 'active' : ''}`} onClick={() => setMaxPrice(p.k)}>
                {p.l}
              </button>
            ))}

          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="catalogo-grid">
        <div className="container">

          {loading && (
            <div className="catalogo-empty">
              <span className="catalogo-empty__icon">🐾</span>
              <p>Cargando productos...</p>
            </div>
          )}

          {/* Sección Muebles */}
          {showFurniture && furnitures.length > 0 && (
            <>
              {tab === 'todo' && (
                <h3 className="catalogo-section-title">🪵 Muebles para gatos</h3>
              )}
              <div className="row g-4">
                {furnitures.map((item, i) => (
                  <div key={item.id} className="col-xl-3 col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay={i * 60}>
                    <FurnitureCard item={item} />
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Sección Charms */}
          {showCharms && charms.length > 0 && (
            <>
              {tab === 'todo' && (
                <h3 className="catalogo-section-title" style={{ marginTop: 60 }}>🦴 Kubbo Charms</h3>
              )}
              <div className={`row g-4 ${tab === 'todo' && furnitures.length > 0 ? 'mt-2' : ''}`}>
                {charms.map((charm, i) => (
                  <div key={charm.id} className="col-xl-3 col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay={i * 60}>
                    <CharmCardSmall charm={charm} />
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Vacío */}
          {!loading && furnitures.length === 0 && charms.length === 0 && (
            <div className="catalogo-empty">
              <span className="catalogo-empty__icon">🔍</span>
              <p>No hay productos con estos filtros.</p>
            </div>
          )}

        </div>
      </div>
    </>
  )
}
