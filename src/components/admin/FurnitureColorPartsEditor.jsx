'use client'

// Partes del mueble que el cliente puede pintar (VISION.md Parte 4).
// Lee los materiales del .glb (cada material = una parte, p. ej. "madera", "fieltro"), y el admin
// marca cuáles se pueden cambiar y con qué colores. El primer color de cada parte es el de fábrica.

import React, { useState } from 'react'

const DRACO_PATH = 'https://www.gstatic.com/draco/versioned/decoders/1.5.5/' // el mismo que usa drei

const prettyLabel = (key) => {
  const s = key.replace(/[_-]+/g, ' ').trim()
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export default function FurnitureColorPartsEditor({ glbUrl, value, onChange }) {
  const [detected, setDetected] = useState(null) // [{ key, hex }]
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState('')
  const parts = value || []

  const detect = async () => {
    setLoading(true)
    setErr('')
    try {
      const [{ GLTFLoader }, { DRACOLoader }] = await Promise.all([
        import('three/examples/jsm/loaders/GLTFLoader.js'),
        import('three/examples/jsm/loaders/DRACOLoader.js'),
      ])
      const loader = new GLTFLoader()
      const draco = new DRACOLoader()
      draco.setDecoderPath(DRACO_PATH)
      loader.setDRACOLoader(draco)
      const gltf = await loader.loadAsync(glbUrl)
      const found = new Map()
      gltf.scene.traverse(o => {
        if (!o.isMesh) return
        ;[].concat(o.material).forEach(m => {
          if (m?.name && !found.has(m.name)) found.set(m.name, `#${m.color?.getHexString?.() || 'cccccc'}`)
        })
      })
      draco.dispose()
      setDetected([...found].map(([key, hex]) => ({ key, hex })))
      if (!found.size) setErr('El modelo no tiene materiales con nombre. Pide al modelador nombrar cada material (madera, fieltro…).')
    } catch {
      setErr('No se pudo leer el modelo 3D.')
    }
    setLoading(false)
  }

  const keys = [...new Set([...(detected || []).map(d => d.key), ...parts.map(p => p.key)])]
  const partOf = (key) => parts.find(p => p.key === key)
  const update = (key, fn) => onChange(parts.map(p => (p.key === key ? fn(p) : p)))

  const toggle = (key, on) => {
    if (!on) { onChange(parts.filter(p => p.key !== key)); return }
    const hex = detected?.find(d => d.key === key)?.hex || '#cccccc'
    onChange([...parts, { key, label: prettyLabel(key), options: [{ name: 'Original', hex }] }])
  }

  const small = { fontSize: 12, color: '#9399a6' }

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10, background: '#faf8fb', borderRadius: 14, padding: '12px 14px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <strong style={{ fontSize: 14, color: '#002169' }}>Colores que el cliente puede cambiar</strong>
        <button type="button" className="adm-btn adm-btn--ghost" disabled={!glbUrl || loading} onClick={detect}>
          {loading ? 'Leyendo modelo…' : 'Detectar partes del modelo'}
        </button>
      </div>
      <span style={small}>
        {glbUrl
          ? 'Cada parte es un material del .glb. Marca las que se pueden pintar y define sus colores; el primero es el de fábrica. El color no cambia el precio.'
          : 'Sube primero el modelo .glb para detectar sus partes.'}
      </span>
      {err && <span style={{ fontSize: 12, color: '#ed1730' }}>{err}</span>}

      {keys.map(key => {
        const part = partOf(key)
        const det = detected?.find(d => d.key === key)
        return (
          <div key={key} style={{ background: '#fff', borderRadius: 12, padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 8, border: '1px solid #ece8f0' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#445374', cursor: 'pointer' }}>
              <input type="checkbox" checked={!!part} onChange={e => toggle(key, e.target.checked)} />
              {det && <span style={{ width: 14, height: 14, borderRadius: '50%', background: det.hex, border: '1px solid rgba(0,0,0,.15)' }} />}
              <code style={{ fontSize: 12 }}>{key}</code>
              <span>{part ? '— el cliente puede cambiarla' : '— color fijo'}</span>
              {!det && detected && <span style={{ fontSize: 11, color: '#ed1730' }}>(ya no está en el modelo)</span>}
            </label>

            {part && (
              <>
                <div className="adm-form-group" style={{ margin: 0 }}>
                  <label className="adm-label">Nombre que ve el cliente</label>
                  <input className="adm-input" value={part.label} placeholder="ej. Madera"
                    onChange={e => update(key, p => ({ ...p, label: e.target.value }))} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {part.options.map((o, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <input type="color" value={o.hex} style={{ width: 38, height: 32, border: 'none', background: 'none', padding: 0, cursor: 'pointer' }}
                        onChange={e => update(key, p => ({ ...p, options: p.options.map((x, j) => (j === i ? { ...x, hex: e.target.value } : x)) }))} />
                      <input className="adm-input" style={{ flex: 1 }} value={o.name} placeholder="ej. Natural"
                        onChange={e => update(key, p => ({ ...p, options: p.options.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) }))} />
                      {i === 0 && <span style={small}>de fábrica</span>}
                      {part.options.length > 1 && (
                        <button type="button" className="adm-btn adm-btn--ghost" aria-label="Quitar color"
                          onClick={() => update(key, p => ({ ...p, options: p.options.filter((_, j) => j !== i) }))}>×</button>
                      )}
                    </div>
                  ))}
                  <button type="button" className="adm-btn adm-btn--ghost" style={{ alignSelf: 'flex-start' }}
                    onClick={() => update(key, p => ({ ...p, options: [...p.options, { name: '', hex: '#ffffff' }] }))}>
                    + Agregar color
                  </button>
                </div>
              </>
            )}
          </div>
        )
      })}
    </div>
  )
}
