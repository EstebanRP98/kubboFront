'use client'

import React, { useState } from 'react'
import { gql, useQuery } from '@apollo/client'

const GET_CHARMS = gql`
  query GetCharms($category: String) {
    charms(category: $category) {
      id
      name
      tagline
      description
      price
      mainImage
      images
      category
      details
      emoji
      color
      available
      order
    }
  }
`

const CATEGORY_LABELS = {
  dog: '🐕 Perros',
  cat: '🐱 Gatos',
  both: '🐾 Todos',
}

const WHATSAPP_NUMBER = 'WHATSAPP_NUMBER' // Reemplazar con +593XXXXXXXXX

const buildWhatsAppLink = (charmName) => {
  const msg = encodeURIComponent(
    `¡Hola! Me interesa el Charm "${charmName}" de Kubbo. ¿Cómo puedo pedirlo?`
  )
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`
}

const CharmCard = ({ charm }) => {
  const bgColor = charm.color || '#cab9ed'
  const hasImage = charm.mainImage && !charm.mainImage.startsWith('PLACEHOLDER')

  return (
    <div className="charm-card h-100">
      {/* Visual: imagen real o emoji de fallback */}
      <div
        className="charm-card__visual"
        style={{ background: `linear-gradient(135deg, ${bgColor}33, ${bgColor}66)` }}
      >
        {hasImage ? (
          <img src={charm.mainImage} alt={charm.name} />
        ) : (
          <span className="charm-card__emoji-fallback">{charm.emoji}</span>
        )}
        <span className="charm-card__badge">
          {CATEGORY_LABELS[charm.category] || '🐾 Todos'}
        </span>
      </div>

      <div className="charm-card__body">
        <h3 className="charm-card__name">Charm {charm.name}</h3>
        {charm.tagline && (
          <p className="charm-card__tagline">"{charm.tagline}"</p>
        )}

        {charm.details?.length > 0 && (
          <ul className="charm-card__details">
            {charm.details.slice(0, 3).map((detail, i) => (
              <li key={i}>{detail}</li>
            ))}
          </ul>
        )}

        <div className="charm-card__footer">
          <div className="charm-card__price">
            ${charm.price.toFixed(2)}
            <span>USD</span>
          </div>
          <a
            href={buildWhatsAppLink(charm.name)}
            target="_blank"
            rel="noopener noreferrer"
            className="charm-card__cta"
          >
            {/* WhatsApp icon */}
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            Pedir
          </a>
        </div>
      </div>
    </div>
  )
}

export const CharmsCatalog = () => {
  const [activeFilter, setActiveFilter] = useState('all')

  const queryCategory = activeFilter === 'all' ? undefined : activeFilter

  const { data, loading, error } = useQuery(GET_CHARMS, {
    variables: { category: queryCategory },
  })

  const filters = [
    { key: 'all', label: '🐾 Todos' },
    { key: 'dog', label: '🐕 Para perros' },
    { key: 'cat', label: '🐱 Para gatos' },
  ]

  return (
    <section className="charms-catalog">
      <div className="container">

        {/* Header */}
        <div className="charms-catalog__header" data-aos="fade-up">
          <span className="charms-catalog__eyebrow">Colección completa</span>
          <h2 className="charms-catalog__title">Elige el suyo</h2>
          <p className="charms-catalog__desc">
            Cada charm cuenta una historia. ¿Cuál es la de tu mascota?
          </p>
        </div>

        {/* Filtros */}
        <div className="charms-filters" data-aos="fade-up" data-aos-delay="100">
          {filters.map(f => (
            <button
              key={f.key}
              className={`charms-filter-btn ${activeFilter === f.key ? 'active' : ''}`}
              onClick={() => setActiveFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Estados */}
        {loading && (
          <div className="charms-catalog__loading">
            <span style={{ fontSize: '2rem' }}>🐾</span>
            <p>Cargando colección...</p>
          </div>
        )}

        {error && (
          <div className="charms-catalog__loading text-danger">
            <p>No se pudo cargar la colección. Intenta más tarde.</p>
          </div>
        )}

        {/* Grid de charms */}
        {data?.charms && (
          <div className="row g-4">
            {data.charms.map((charm, i) => (
              <div
                key={charm.id}
                className="col-xl-3 col-lg-4 col-md-6"
                data-aos="fade-up"
                data-aos-delay={i * 80}
              >
                <CharmCard charm={charm} />
              </div>
            ))}
            {data.charms.length === 0 && (
              <div className="col-12 text-center py-5">
                <p className="text-muted">No hay charms en esta categoría aún.</p>
              </div>
            )}
          </div>
        )}

      </div>
    </section>
  )
}
