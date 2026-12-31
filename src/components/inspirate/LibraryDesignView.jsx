'use client'

// Página de un diseño de la biblioteca (VISION.md §39): fotos, creador, piezas (sin precios),
// «Usar este diseño» y «Compartir».

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useQuery, useMutation } from '@apollo/client'
import { GET_LIBRARY_DESIGN, TRACK_LIBRARY_EVENT } from '@/lib/libraryQueries'
import { getDeviceId } from '@/lib/libraryUtils'
import { ArrowIcon, PawIcon } from '@/components/mueble/MuebleIcons'

/** Copia al portapapeles; si el navegador no deja, usa el método antiguo. */
async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value)
    return true
  } catch {
    const ta = document.createElement('textarea')
    ta.value = value
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    let ok = false
    try { ok = document.execCommand('copy') } catch { ok = false }
    ta.remove()
    return ok
  }
}

export default function LibraryDesignView({ slug }) {
  const { data, loading, error } = useQuery(GET_LIBRARY_DESIGN, { variables: { slug }, fetchPolicy: 'cache-and-network' })
  const [track] = useMutation(TRACK_LIBRARY_EVENT)
  const [photoIndex, setPhotoIndex] = useState(0)
  const [shareMsg, setShareMsg] = useState('')
  const design = data?.libraryDesign

  // Visita contada desde el navegador (los bots y las vistas previas no suman)
  useEffect(() => {
    if (!design) return
    const deviceId = getDeviceId()
    if (deviceId) track({ variables: { slug, type: 'view', deviceId } }).catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [design?.slug])

  if (loading && !design) {
    return <div className="inspirate-page"><div className="mueble-loading"><div className="mueble-loading__spinner" /></div></div>
  }
  if (!design) {
    return (
      <div className="inspirate-page">
        <div className="inspirate-empty">
          <p>{error ? 'No pudimos cargar este diseño. Recarga la página.' : 'Este diseño ya no está disponible.'}</p>
          <Link href="/inspirate" className="mueble-btn mueble-btn--outline">Ver otras ideas <ArrowIcon /></Link>
        </div>
      </div>
    )
  }

  const photos = design.photos.length ? design.photos : (design.coverUrl ? [{ kind: 'general', url: design.coverUrl }] : [])
  const current = photos[Math.min(photoIndex, photos.length - 1)]
  const photoLabel = (p) => (p.kind === 'wall' ? `Pared ${p.wallIndex + 1}` : 'Vista general')

  const share = async () => {
    const url = window.location.href
    const text = `Mira este diseño de MyKubbo: «${design.title}»`
    try {
      if (navigator.share) { await navigator.share({ title: design.title, text, url }); return }
      setShareMsg(await copyText(url) ? 'Enlace copiado' : 'Copia el enlace de la barra del navegador')
    } catch (err) {
      if (err?.name === 'AbortError') return
      setShareMsg(await copyText(url) ? 'Enlace copiado' : 'Copia el enlace de la barra del navegador')
    }
    setTimeout(() => setShareMsg(''), 3000)
  }

  return (
    <div className="inspirate-page">
      <Link href="/inspirate" className="inspirate-back"><ArrowIcon back /> Inspírate con MyKubbo</Link>

      <div className="inspirate-detail">
        <div className="inspirate-detail__photos">
          <div className="inspirate-detail__main">
            {current ? <img src={current.url} alt={`${design.title} · ${photoLabel(current)}`} /> : <span>🐾</span>}
          </div>
          {photos.length > 1 && (
            <div className="inspirate-detail__thumbs">
              {photos.map((p, i) => (
                <button key={p.url} type="button" className={i === photoIndex ? 'active' : ''} onClick={() => setPhotoIndex(i)} aria-label={photoLabel(p)}>
                  <img src={p.url} alt="" />
                  <span>{photoLabel(p)}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="inspirate-detail__info">
          <span className="mueble-sub-title">{design.ambientName || 'Diseño'} <PawIcon /></span>
          <h1 className="inspirate-detail__title">{design.title}</h1>
          <span className="inspirate-detail__creator">
            Diseño de <strong>{design.creatorName}</strong>
            {design.creatorInstagram && (
              <> · <a href={`https://instagram.com/${design.creatorInstagram}`} target="_blank" rel="noopener noreferrer">@{design.creatorInstagram}</a></>
            )}
          </span>

          {design.pieces.length > 0 && (
            <div className="inspirate-detail__pieces">
              <span className="mueble-panel-section__label">Muebles MyKubbo de este diseño</span>
              <ul>
                {design.pieces.map(p => <li key={p.name}>{p.count} × {p.name}</li>)}
              </ul>
            </div>
          )}

          <p className="inspirate-detail__note">
            Ábrelo en el configurador para verlo en 3D, ajustar las medidas y probar otros colores y muebles.
          </p>
          <div className="inspirate-detail__actions">
            <Link href={`/mueble?biblioteca=${encodeURIComponent(design.slug)}`} className="mueble-btn">Usar este diseño <ArrowIcon /></Link>
            <button type="button" className="mueble-btn mueble-btn--outline" onClick={share}>Compartir</button>
            {shareMsg && <span className="inspirate-detail__share-msg" role="status">{shareMsg}</span>}
          </div>
        </div>
      </div>
    </div>
  )
}
