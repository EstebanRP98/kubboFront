'use client'

// Colores por parte de un mueble (VISION.md Parte 4): el cliente elige, de la paleta que define
// el admin, el color de cada parte (madera, fieltro, cojín…). El color no cambia el precio.

import { useState, useEffect } from 'react'

/** Texto pequeño con puntitos de color: "● Madera: Natural · ● Fieltro: Gris". */
export function MuebleColorChips({ colors }) {
  if (!colors?.length) return null
  return (
    <span className="mueble-color-chips">
      {colors.map(c => (
        <span key={c.part} className="mueble-color-chips__item">
          <span className="mueble-color-chips__dot" style={{ background: c.hex }} />
          {c.label}: {c.name}
        </span>
      ))}
    </span>
  )
}

/**
 * Ventana de colores que abre el lápiz ✏️ del mueble seleccionado. Los cambios quedan en
 * borrador hasta tocar «Guardar»; × o «Cancelar» cierran sin cambiar nada.
 */
export function MuebleColorModal({ design, colors, onSave, onClose }) {
  const parts = (design?.colorParts || []).filter(p => p.options?.length)
  const [draft, setDraft] = useState(() => ({ ...(colors || {}) }))
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  if (!parts.length) return null
  return (
    <div className="mueble-color-modal" role="dialog" aria-modal="true" aria-label={`Colores de ${design.name}`} onClick={onClose}>
      <div className="mueble-color-picker" onClick={e => e.stopPropagation()}>
        <div className="mueble-color-picker__head">
          <span className="mueble-panel-section__label">Colores de «{design.name}»</span>
          <button type="button" className="mueble-color-picker__close" onClick={onClose} aria-label="Cerrar">×</button>
        </div>
        <ColorParts parts={parts} colors={draft} onPick={(part, name) => setDraft(d => ({ ...d, [part]: name }))} />
        <div className="mueble-color-picker__actions">
          <button type="button" className="mueble-btn mueble-btn--outline" onClick={onClose}>Cancelar</button>
          <button type="button" className="mueble-btn" onClick={() => onSave(draft)}>Guardar</button>
        </div>
      </div>
    </div>
  )
}

function ColorParts({ parts, colors, onPick }) {
  return (
    <>
      {parts.map(p => {
        const current = colors?.[p.key] ?? p.options[0].name
        return (
          <div key={p.key} className="mueble-color-picker__part">
            <span className="mueble-color-picker__label">
              {p.label}: <strong>{current}</strong>
            </span>
            <div className="mueble-color-picker__swatches">
              {p.options.map(o => (
                <button
                  key={o.name}
                  type="button"
                  title={o.name}
                  aria-label={`${p.label} ${o.name}`}
                  aria-pressed={current === o.name}
                  className={`mueble-color-picker__swatch ${current === o.name ? 'active' : ''}`}
                  style={{ background: o.hex }}
                  onClick={() => onPick(p.key, o.name)}
                />
              ))}
            </div>
          </div>
        )
      })}
    </>
  )
}
