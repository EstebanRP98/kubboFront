'use client'

// «Inspírate con MyKubbo» (VISION.md §39): galería de diseños, sin precios.
// Filtros solo por ambiente y por creador.

import { useState } from 'react'
import Link from 'next/link'
import { useQuery } from '@apollo/client'
import { GET_LIBRARY_DESIGNS, GET_LIBRARY_FILTERS } from '@/lib/libraryQueries'
import { libraryUrl } from '@/lib/libraryUtils'
import { ArrowIcon, PawIcon } from '@/components/mueble/MuebleIcons'

const PAGE = 12

export function LibraryCard({ design }) {
  return (
    <Link href={libraryUrl(design.slug)} className="inspirate-card">
      <div className="inspirate-card__img">
        {design.coverUrl ? <img src={design.coverUrl} alt={design.title} loading="lazy" /> : <span>🐾</span>}
        {design.ambientName && <span className="inspirate-card__badge">{design.ambientName}</span>}
      </div>
      <div className="inspirate-card__body">
        <h3 className="inspirate-card__title">{design.title}</h3>
        <span className="inspirate-card__creator">Diseño de {design.creatorName}</span>
      </div>
    </Link>
  )
}

export default function LibraryGallery() {
  const [ambientKey, setAmbientKey] = useState('')
  const [creator, setCreator] = useState('')
  const [pages, setPages] = useState(1)

  const { data: filters } = useQuery(GET_LIBRARY_FILTERS)
  const { data, loading, error, previousData } = useQuery(GET_LIBRARY_DESIGNS, {
    variables: { ambientKey: ambientKey || null, creator: creator || null, limit: PAGE * pages, offset: 0 },
    fetchPolicy: 'cache-and-network',
  })
  const list = (data || previousData)?.libraryDesigns
  const designs = list?.items || []
  const total = list?.total || 0
  const creators = filters?.libraryCreators || []
  const ambients = filters?.ambients || []

  const pickAmbient = (k) => { setAmbientKey(k); setPages(1) }
  const pickCreator = (c) => { setCreator(c); setPages(1) }

  return (
    <div className="inspirate-page">
      <header className="inspirate-head">
        <span className="mueble-sub-title">Inspírate con MyKubbo <PawIcon /></span>
        <h1 className="inspirate-head__title">Ideas para el espacio de tu gato</h1>
        <p className="inspirate-head__desc">
          Espacios armados con muebles MyKubbo. Elige uno que te guste, ábrelo en el configurador
          y cámbialo a tu gusto: mueve, quita o agrega muebles y cambia los colores.
        </p>
      </header>

      <div className="inspirate-filters">
        <div className="inspirate-chips" role="group" aria-label="Ambiente">
          <button type="button" className={!ambientKey ? 'active' : ''} onClick={() => pickAmbient('')}>Todos</button>
          {ambients.map(a => (
            <button key={a.key} type="button" className={ambientKey === a.key ? 'active' : ''} onClick={() => pickAmbient(a.key)}>
              {a.name}
            </button>
          ))}
        </div>
        {creators.length > 1 && (
          <label className="inspirate-select">
            <span>Creador</span>
            <select value={creator} onChange={e => pickCreator(e.target.value)}>
              <option value="">Todos</option>
              {creators.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
        )}
      </div>

      {error && !list && <p className="inspirate-empty">No pudimos cargar las ideas. Recarga la página.</p>}
      {loading && !list && <div className="mueble-loading"><div className="mueble-loading__spinner" /></div>}

      {list && designs.length === 0 && (
        <div className="inspirate-empty">
          <p>{ambientKey || creator ? 'Aún no hay ideas con ese filtro.' : 'Pronto habrá ideas aquí.'}</p>
        </div>
      )}

      <div className="inspirate-grid">
        {designs.map(d => <LibraryCard key={d.slug} design={d} />)}
      </div>

      {designs.length < total && (
        <button type="button" className="mueble-btn mueble-btn--outline inspirate-more" onClick={() => setPages(p => p + 1)} disabled={loading}>
          {loading ? 'Cargando…' : 'Ver más'}
        </button>
      )}

      <div className="inspirate-cta">
        <span>¿Prefieres empezar desde cero?</span>
        <Link href="/mueble" className="mueble-btn">Arma tu espacio <ArrowIcon /></Link>
      </div>
    </div>
  )
}
