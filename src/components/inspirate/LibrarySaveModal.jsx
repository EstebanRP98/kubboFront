'use client'

// «Guardar en la biblioteca» (VISION.md §39-C): solo con la sesión de admin iniciada.
// Usa la misma ventana que los colores del mueble (en celular sale desde abajo).

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { libraryUrl } from '@/lib/libraryUtils'

export default function LibrarySaveModal({ onSave, onClose }) {
  const [form, setForm] = useState({ title: '', creatorName: 'MyKubbo', creatorInstagram: 'mykubbo' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [savedSlug, setSavedSlug] = useState(null)

  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape' && !saving) onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, saving])

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    if (!form.title.trim() || !form.creatorName.trim()) { setError('Escribe el título y el creador.'); return }
    setSaving(true)
    setError('')
    try {
      setSavedSlug(await onSave(form))
    } catch (err) {
      setError(err.message || 'No se pudo guardar. Intenta de nuevo.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mueble-color-modal" role="dialog" aria-modal="true" aria-label="Guardar en la biblioteca" onClick={() => !saving && onClose()}>
      <div className="mueble-color-picker" onClick={e => e.stopPropagation()}>
        <div className="mueble-color-picker__head">
          <span className="mueble-panel-section__label">Guardar en «Inspírate con MyKubbo»</span>
          <button type="button" className="mueble-color-picker__close" onClick={onClose} disabled={saving} aria-label="Cerrar">×</button>
        </div>

        {savedSlug ? (
          <>
            <p className="mueble-step-desc" style={{ margin: 0 }}>Listo: el diseño ya está publicado en la biblioteca.</p>
            <div className="mueble-color-picker__actions">
              <button type="button" className="mueble-btn mueble-btn--outline" onClick={onClose}>Seguir aquí</button>
              <Link className="mueble-btn" href={libraryUrl(savedSlug)}>Ver diseño</Link>
            </div>
          </>
        ) : (
          <form onSubmit={submit} className="inspirate-save-form">
            <label className="mueble-field">
              <span>Título</span>
              <input value={form.title} onChange={set('title')} maxLength={60} placeholder="ej. Sala con torre y repisas" autoFocus />
            </label>
            <label className="mueble-field">
              <span>Creador</span>
              <input value={form.creatorName} onChange={set('creatorName')} maxLength={40} />
            </label>
            <label className="mueble-field">
              <span>Instagram del creador (opcional)</span>
              <input value={form.creatorInstagram} onChange={set('creatorInstagram')} maxLength={60} placeholder="usuario" />
            </label>
            <span className="mueble-hint-text">Se guardan las fotos de esta vista y la ubicación de cada mueble. Nunca se muestra el precio.</span>
            {error && <span className="mueble-error">{error}</span>}
            <div className="mueble-color-picker__actions">
              <button type="button" className="mueble-btn mueble-btn--outline" onClick={onClose} disabled={saving}>Cancelar</button>
              <button type="submit" className="mueble-btn" disabled={saving}>{saving ? 'Guardando…' : 'Guardar'}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
