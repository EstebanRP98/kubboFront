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
      mainImage
      images
      category
      details
      emoji
      color
      order
    }
  }
`

const CATEGORY_LABELS = {
  dog: '🐕 Perros',
  cat: '🐱 Gatos',
  both: '🐾 Todos',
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

      </div>
    </div>
  )
}

export const CharmsCatalog = () => {
  const [activeFilter, setActiveFilter] = useState('all')

  const { data, loading, error } = useQuery(GET_CHARMS)
  const charms = data?.charms ?? []
  const filters = [
    { key: 'all', label: 'Todos' },
    { key: 'dog', label: 'Para perros' },
    { key: 'cat', label: 'Para gatos' },
  ].filter(({ key }) => key === 'all' || charms.some(c => c.category === key))
  const visible = charms.filter(c =>
    activeFilter === 'all' || c.category === 'both' || c.category === activeFilter
  )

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
          {filters.length > 1 && filters.map(f => (
            <button
              key={f.key}
              className={`charms-filter-btn ${activeFilter === f.key ? 'active' : ''}`}
              aria-pressed={activeFilter === f.key}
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
            {visible.map((charm, i) => (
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
