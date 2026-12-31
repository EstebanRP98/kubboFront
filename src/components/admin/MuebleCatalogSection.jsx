'use client'

import React, { useState } from 'react'
import { useQuery, useMutation } from '@apollo/client'
import {
  GET_ADMIN_MUEBLE_CATALOG,
  CREATE_AMBIENT, UPDATE_AMBIENT, DELETE_AMBIENT,
  CREATE_WALL_TYPE, UPDATE_WALL_TYPE, DELETE_WALL_TYPE,
  CREATE_WALL_FINISH, UPDATE_WALL_FINISH, DELETE_WALL_FINISH, GET_WALL_FINISH_TEXTURE_UPLOAD_URL,
  CREATE_FLOOR_FINISH, UPDATE_FLOOR_FINISH, DELETE_FLOOR_FINISH, GET_FLOOR_FINISH_TEXTURE_UPLOAD_URL,
  CREATE_FURNITURE_DESIGN, UPDATE_FURNITURE_DESIGN, DELETE_FURNITURE_DESIGN,
  GET_FURNITURE_GLB_UPLOAD_URL, GET_FURNITURE_THUMBNAIL_UPLOAD_URL,
} from '@/lib/adminQueries'
import { useAdminContext } from '@/lib/useAdminContext'
import { SHAPES, SHAPE_LABELS, SHAPE_FIELDS, DEFAULT_LENGTHS, buildSpace } from '@/lib/muebleGeometry'
import MuebleShapePlan from '@/components/mueble/MuebleShapePlan'
import FurnitureColorPartsEditor from '@/components/admin/FurnitureColorPartsEditor'

const SCOPE_LABELS = { interior: 'Interior', exterior: 'Exterior (patio)', both: 'Interior y exterior' }

const gridStyle = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 14, flex: 1 }

function FormActions({ onSave, onCancel, isEdit, label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, width: '100%' }}>
      <button className="adm-btn adm-btn--md" onClick={onSave}>{isEdit ? 'Actualizar' : label}</button>
      <button className="adm-btn adm-btn--ghost" onClick={onCancel}>Cancelar</button>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <div className="adm-form-group">
      <label className="adm-label">{label}</label>
      {children}
    </div>
  )
}

function ScopeSelect({ value, onChange }) {
  return (
    <select className="adm-input" value={value || 'both'} onChange={e => onChange(e.target.value)}>
      {Object.entries(SCOPE_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
    </select>
  )
}

// ── Ambiente ─────────────────────────────────────────────────────
function AmbientForm({ form, setForm, onSave, onCancel, isEdit, wallFinishes, floorFinishes }) {
  return (
    <div className="adm-inline-form" style={{ flexWrap: 'wrap', gap: 14 }}>
      <div style={gridStyle}>
        <Field label="Clave (slug)">
          <input className="adm-input" value={form.key} onChange={e => setForm(f => ({ ...f, key: e.target.value }))} placeholder="ej. sala" />
        </Field>
        <Field label="Nombre">
          <input className="adm-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="ej. Sala" />
        </Field>
        <Field label="Alto por defecto (cm)">
          <input type="number" className="adm-input" value={form.defaultHeightCm} onChange={e => setForm(f => ({ ...f, defaultHeightCm: e.target.value }))} />
        </Field>
        <Field label="Acabado de pared por defecto">
          <select className="adm-input" value={form.defaultWallFinishKey || ''} onChange={e => setForm(f => ({ ...f, defaultWallFinishKey: e.target.value }))}>
            <option value="">(el primero disponible)</option>
            {wallFinishes.map(w => <option key={w.key} value={w.key}>{w.name}</option>)}
          </select>
        </Field>
        <Field label="Piso por defecto">
          <select className="adm-input" value={form.defaultFloorFinishKey || ''} onChange={e => setForm(f => ({ ...f, defaultFloorFinishKey: e.target.value }))}>
            <option value="">(el primero disponible)</option>
            {floorFinishes.map(w => <option key={w.key} value={w.key}>{w.name}</option>)}
          </select>
        </Field>
        <Field label="Orden">
          <input type="number" className="adm-input" value={form.order} onChange={e => setForm(f => ({ ...f, order: e.target.value }))} />
        </Field>
        <Field label="Exterior (patio)">
          <input type="checkbox" checked={!!form.outdoor} onChange={e => setForm(f => ({ ...f, outdoor: e.target.checked }))} />
        </Field>
        <Field label="Disponible">
          <input type="checkbox" checked={!!form.available} onChange={e => setForm(f => ({ ...f, available: e.target.checked }))} />
        </Field>
      </div>
      <span style={{ fontSize: 12, color: '#9399a6', width: '100%' }}>
        Exterior: cielo abierto de fondo y solo acabados, pisos y muebles marcados como exterior.
      </span>
      <FormActions onSave={onSave} onCancel={onCancel} isEdit={isEdit} label="Guardar ambiente" />
    </div>
  )
}

// ── Modelo de espacio (antes "tipo de pared") ────────────────────
function WallTypeForm({ form, setForm, onSave, onCancel, isEdit, ambients }) {
  const shape = form.shape || 'flat'
  const fields = SHAPE_FIELDS[shape]
  const lengths = form.defaultLengthsCm || DEFAULT_LENGTHS[shape]
  let preview = null
  try { preview = buildSpace(shape, lengths.map(Number)) } catch { preview = null }
  const toggleAmbient = (key) => setForm(f => {
    const cur = f.ambients || []
    return { ...f, ambients: cur.includes(key) ? cur.filter(k => k !== key) : [...cur, key] }
  })
  return (
    <div className="adm-inline-form" style={{ flexWrap: 'wrap', gap: 14 }}>
      {preview && (
        <div style={{ width: 180, background: '#f7f4f7', borderRadius: 12, padding: 6 }}>
          <MuebleShapePlan space={preview} showLengths width={180} height={130} />
        </div>
      )}
      <div style={gridStyle}>
        <Field label="Clave (slug)">
          <input className="adm-input" value={form.key} onChange={e => setForm(f => ({ ...f, key: e.target.value }))} placeholder="ej. sala_grande" />
        </Field>
        <Field label="Nombre">
          <input className="adm-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="ej. Cuarto cerrado" />
        </Field>
        <Field label="Forma">
          <select className="adm-input" value={shape}
            onChange={e => setForm(f => ({ ...f, shape: e.target.value, defaultLengthsCm: [...DEFAULT_LENGTHS[e.target.value]] }))}>
            {SHAPES.map(s => <option key={s} value={s}>{SHAPE_LABELS[s]}</option>)}
          </select>
        </Field>
        {fields.map((label, i) => (
          <Field key={label} label={`${label} por defecto (cm)`}>
            <input type="number" className="adm-input" value={lengths[i] ?? ''}
              onChange={e => setForm(f => {
                const next = [...(f.defaultLengthsCm || DEFAULT_LENGTHS[shape])]
                next[i] = e.target.value
                return { ...f, defaultLengthsCm: next }
              })} />
          </Field>
        ))}
        <Field label="Orden">
          <input type="number" className="adm-input" value={form.order} onChange={e => setForm(f => ({ ...f, order: e.target.value }))} />
        </Field>
        <Field label="Disponible">
          <input type="checkbox" checked={!!form.available} onChange={e => setForm(f => ({ ...f, available: e.target.checked }))} />
        </Field>
      </div>
      <div style={{ width: '100%', display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        <span className="adm-label" style={{ margin: 0 }}>Ambientes:</span>
        {ambients.map(a => (
          <label key={a.key} style={{ fontSize: 13, display: 'flex', gap: 4, alignItems: 'center' }}>
            <input type="checkbox" checked={(form.ambients || []).includes(a.key)} onChange={() => toggleAmbient(a.key)} />
            {a.name}
          </label>
        ))}
        <span style={{ fontSize: 12, color: '#9399a6' }}>Ninguno marcado = disponible en todos. El alto por defecto lo pone el ambiente.</span>
      </div>
      <FormActions onSave={onSave} onCancel={onCancel} isEdit={isEdit} label="Guardar modelo" />
    </div>
  )
}

// ── Acabado (pared o piso) ───────────────────────────────────────
function FinishForm({ form, setForm, onSave, onCancel, isEdit, uploading, onUploadTexture, placeholder, saveLabel }) {
  return (
    <div className="adm-inline-form" style={{ flexWrap: 'wrap', gap: 14 }}>
      {form.kind === 'texture' && (
        <div className="adm-img-upload">
          <label className="adm-img-upload__btn">
            {form.textureUrl
              ? <img src={form.textureUrl} alt="preview" className="adm-img-preview" />
              : <><span className="adm-img-upload__icon">+</span><span className="adm-img-upload__text">textura</span></>
            }
            <input type="file" accept="image/png,image/jpeg,image/webp" style={{ display: 'none' }}
              onChange={e => e.target.files[0] && onUploadTexture(e.target.files[0])} />
          </label>
          {uploading && <span style={{ fontSize: 11, color: '#9399a6' }}>Subiendo...</span>}
          <span className="adm-img-upload__hint">Imagen tileable</span>
        </div>
      )}
      <div style={gridStyle}>
        <Field label="Clave (slug)">
          <input className="adm-input" value={form.key} onChange={e => setForm(f => ({ ...f, key: e.target.value }))} placeholder={placeholder.key} />
        </Field>
        <Field label="Nombre">
          <input className="adm-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder={placeholder.name} />
        </Field>
        <Field label="Tipo">
          <select className="adm-input" value={form.kind} onChange={e => setForm(f => ({ ...f, kind: e.target.value }))}>
            <option value="color">Color plano</option>
            <option value="texture">Textura</option>
          </select>
        </Field>
        <Field label="Color">
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input type="color" value={form.colorHex || '#f7f3ec'}
              onChange={e => setForm(f => ({ ...f, colorHex: e.target.value }))}
              style={{ width: 40, height: 40, borderRadius: 10, border: '1.5px solid #ccd2e1', cursor: 'pointer' }} />
            <span style={{ fontSize: 12, color: '#9399a6' }}>{form.colorHex}</span>
          </div>
        </Field>
        <Field label="Se usa en">
          <ScopeSelect value={form.scope} onChange={v => setForm(f => ({ ...f, scope: v }))} />
        </Field>
        <Field label="Orden">
          <input type="number" className="adm-input" value={form.order} onChange={e => setForm(f => ({ ...f, order: e.target.value }))} />
        </Field>
        <Field label="Disponible">
          <input type="checkbox" checked={!!form.available} onChange={e => setForm(f => ({ ...f, available: e.target.checked }))} />
        </Field>
      </div>
      <FormActions onSave={onSave} onCancel={onCancel} isEdit={isEdit} label={saveLabel} />
    </div>
  )
}

// ── Diseño de mueble ─────────────────────────────────────────────
function FurnitureForm({ form, setForm, onSave, onCancel, isEdit, uploadingGlb, uploadingThumb, onUploadGlb, onUploadThumb }) {
  return (
    <div className="adm-inline-form" style={{ flexWrap: 'wrap', gap: 14 }}>
      <div style={{ display: 'flex', gap: 14 }}>
        <div className="adm-img-upload">
          <label className="adm-img-upload__btn">
            {form.thumbnailUrl
              ? <img src={form.thumbnailUrl} alt="preview" className="adm-img-preview" />
              : <><span className="adm-img-upload__icon">+</span><span className="adm-img-upload__text">.jpg</span></>
            }
            <input type="file" accept="image/png,image/jpeg,image/webp" style={{ display: 'none' }}
              onChange={e => e.target.files[0] && onUploadThumb(e.target.files[0])} />
          </label>
          {uploadingThumb && <span style={{ fontSize: 11, color: '#9399a6' }}>Subiendo...</span>}
          <span className="adm-img-upload__hint">Miniatura del catálogo</span>
        </div>
        <div className="adm-img-upload">
          <label className="adm-img-upload__btn">
            {form.glbUrl
              ? <span className="adm-img-upload__icon" style={{ color: '#5ab552' }}>✓</span>
              : <><span className="adm-img-upload__icon">+</span><span className="adm-img-upload__text">.glb</span></>
            }
            <input type="file" accept=".glb,model/gltf-binary" style={{ display: 'none' }}
              onChange={e => e.target.files[0] && onUploadGlb(e.target.files[0])} />
          </label>
          {uploadingGlb && <span style={{ fontSize: 11, color: '#9399a6' }}>Subiendo...</span>}
          <span className="adm-img-upload__hint">Modelo 3D real{form.glbUrl ? ' (cargado)' : ' — opcional, usa placeholder si falta'}</span>
        </div>
      </div>

      <div style={gridStyle}>
        <Field label="Clave (slug)">
          <input className="adm-input" value={form.key} onChange={e => setForm(f => ({ ...f, key: e.target.value }))} placeholder="ej. repisa_circular" />
        </Field>
        <Field label="Nombre">
          <input className="adm-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="ej. Repisa circular" />
        </Field>
        <Field label="Va en">
          <select className="adm-input" value={form.mount || 'wall'} onChange={e => setForm(f => ({ ...f, mount: e.target.value }))}>
            <option value="wall">La pared</option>
            <option value="floor">El piso</option>
          </select>
        </Field>
        <Field label="Se usa en">
          <ScopeSelect value={form.scope || 'interior'} onChange={v => setForm(f => ({ ...f, scope: v }))} />
        </Field>
        <Field label="Ancho real (cm)">
          <input type="number" className="adm-input" value={form.widthCm} onChange={e => setForm(f => ({ ...f, widthCm: e.target.value }))} />
        </Field>
        <Field label="Alto real (cm)">
          <input type="number" className="adm-input" value={form.heightCm} onChange={e => setForm(f => ({ ...f, heightCm: e.target.value }))} />
        </Field>
        <Field label="Profundidad real (cm)">
          <input type="number" className="adm-input" value={form.depthCm} onChange={e => setForm(f => ({ ...f, depthCm: e.target.value }))} />
        </Field>
        <Field label="Precio (USD)">
          <input type="number" step="0.01" className="adm-input" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} />
        </Field>
        <Field label="Orden">
          <input type="number" className="adm-input" value={form.order} onChange={e => setForm(f => ({ ...f, order: e.target.value }))} />
        </Field>
        <Field label="Disponible">
          <input type="checkbox" checked={!!form.available} onChange={e => setForm(f => ({ ...f, available: e.target.checked }))} />
        </Field>
      </div>
      <FurnitureColorPartsEditor
        glbUrl={form.glbUrl}
        value={form.colorParts || []}
        onChange={parts => setForm(f => ({ ...f, colorParts: parts }))}
      />
      <FormActions onSave={onSave} onCancel={onCancel} isEdit={isEdit} label="Guardar diseño" />
    </div>
  )
}

function SectionHeader({ title, adding, editing, onToggle }) {
  return (
    <div className="adm-section__header">
      <h3 className="adm-section__title">{title}</h3>
      <button className="adm-section__add" onClick={onToggle}>
        {adding && !editing ? '× Cancelar' : '+ Agregar'}
      </button>
    </div>
  )
}

function FinishGrid({ items, onEdit, onDelete, onAdd }) {
  return (
    <div className="adm-color-grid">
      {items.map(f => (
        <div key={f.id} className="adm-color-item">
          <div className="adm-color-swatch">
            {f.kind === 'texture' && f.textureUrl
              ? <img src={f.textureUrl} alt={f.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              : <div style={{ width: '100%', height: '100%', background: f.colorHex || '#f7f3ec' }} />
            }
          </div>
          <span className="adm-color-name">
            {f.name}{f.scope && f.scope !== 'both' ? ` · ${f.scope}` : ''}{!f.available ? ' · oculto' : ''}
          </span>
          <div className="adm-color-actions">
            <button onClick={() => onEdit(f)}>Editar</button>
            <span>·</span>
            <button onClick={() => onDelete(f)}>Eliminar</button>
          </div>
        </div>
      ))}
      <div className="adm-color-add" onClick={onAdd}>+</div>
    </div>
  )
}

// Hook de formulario CRUD sencillo: estado del form, id en edición y si está abierto
function useCrudForm(empty) {
  const [form, setForm] = useState(empty)
  const [editingId, setEditingId] = useState(null)
  const [open, setOpen] = useState(false)
  const reset = () => { setForm(empty); setEditingId(null); setOpen(false) }
  const edit = (item) => { setForm({ ...empty, ...item }); setEditingId(item.id); setOpen(true) }
  return { form, setForm, editingId, open, setOpen, reset, edit }
}

export default function MuebleCatalogSection() {
  const adminContext = useAdminContext()
  const [success, setSuccess] = useState('')
  const [error, setError]     = useState('')

  const { data, refetch, error: queryError, loading: queryLoading } = useQuery(GET_ADMIN_MUEBLE_CATALOG, {
    context: adminContext,
    errorPolicy: 'all',
  })

  const opts = { context: adminContext }
  const [createAmbient] = useMutation(CREATE_AMBIENT, opts)
  const [updateAmbient] = useMutation(UPDATE_AMBIENT, opts)
  const [deleteAmbient] = useMutation(DELETE_AMBIENT, opts)

  const [createWallType] = useMutation(CREATE_WALL_TYPE, opts)
  const [updateWallType] = useMutation(UPDATE_WALL_TYPE, opts)
  const [deleteWallType] = useMutation(DELETE_WALL_TYPE, opts)

  const [createWallFinish] = useMutation(CREATE_WALL_FINISH, opts)
  const [updateWallFinish] = useMutation(UPDATE_WALL_FINISH, opts)
  const [deleteWallFinish] = useMutation(DELETE_WALL_FINISH, opts)
  const [getTextureUploadUrl] = useMutation(GET_WALL_FINISH_TEXTURE_UPLOAD_URL, opts)

  const [createFloorFinish] = useMutation(CREATE_FLOOR_FINISH, opts)
  const [updateFloorFinish] = useMutation(UPDATE_FLOOR_FINISH, opts)
  const [deleteFloorFinish] = useMutation(DELETE_FLOOR_FINISH, opts)
  const [getFloorTextureUploadUrl] = useMutation(GET_FLOOR_FINISH_TEXTURE_UPLOAD_URL, opts)

  const [createFurniture] = useMutation(CREATE_FURNITURE_DESIGN, opts)
  const [updateFurniture] = useMutation(UPDATE_FURNITURE_DESIGN, opts)
  const [deleteFurniture] = useMutation(DELETE_FURNITURE_DESIGN, opts)
  const [getGlbUploadUrl] = useMutation(GET_FURNITURE_GLB_UPLOAD_URL, opts)
  const [getThumbUploadUrl] = useMutation(GET_FURNITURE_THUMBNAIL_UPLOAD_URL, opts)

  const ambients  = data?.adminAmbients || []
  const wallTypes = data?.adminWallTypes || []
  const finishes  = data?.adminWallFinishes || []
  const floors    = data?.adminFloorFinishes || []
  const designs   = data?.adminFurnitureDesigns || []

  const notify = (msg, isErr = false) => {
    if (isErr) { setError(msg); setTimeout(() => setError(''), 5000) }
    else        { setSuccess(msg); setTimeout(() => setSuccess(''), 4000) }
  }

  const confirmDelete = async (fn, id) => {
    if (!confirm('¿Eliminar?')) return
    try { await fn({ variables: { id } }); refetch() } catch (e) { notify(e.message, true) }
  }

  const uploadTo = async (getUrl, field, prefix, file, setForm, setUploading) => {
    setUploading(true)
    try {
      const filename = `${prefix}/${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`
      const contentType = field === 'glbUrl' ? (file.type || 'model/gltf-binary') : file.type
      const { data: urlData } = await getUrl({ variables: { filename, contentType, contentLength: file.size } })
      const payload = Object.values(urlData)[0]
      const res = await fetch(payload.uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': contentType } })
      if (!res.ok) throw new Error('No se pudo subir el archivo')
      setForm(f => ({ ...f, [field]: payload.publicUrl }))
      notify('Archivo subido.')
    } catch (e) { notify(e.message, true) }
    setUploading(false)
  }

  // ── Ambientes ──
  const amb = useCrudForm({ key: '', name: '', outdoor: false, defaultHeightCm: 240, defaultWallFinishKey: '', defaultFloorFinishKey: '', illustrationUrl: '', available: true, order: 0 })
  const saveAmbient = async () => {
    try {
      const f = amb.form
      const input = {
        key: f.key, name: f.name, outdoor: !!f.outdoor, defaultHeightCm: parseFloat(f.defaultHeightCm) || 240,
        defaultWallFinishKey: f.defaultWallFinishKey || '', defaultFloorFinishKey: f.defaultFloorFinishKey || '',
        illustrationUrl: f.illustrationUrl || '', available: !!f.available, order: parseInt(f.order) || 0,
      }
      if (amb.editingId) await updateAmbient({ variables: { id: amb.editingId, input } })
      else await createAmbient({ variables: { input } })
      refetch(); amb.reset(); notify('Ambiente guardado.')
    } catch (e) { notify(e.message, true) }
  }

  // ── Modelos de espacio ──
  const wt = useCrudForm({ key: '', name: '', shape: 'room', defaultLengthsCm: [...DEFAULT_LENGTHS.room], ambients: [], illustrationUrl: '', defaultHeightCm: 240, available: true, order: 0 })
  const saveWallType = async () => {
    try {
      const f = wt.form
      const shape = f.shape || 'flat'
      const lengths = (f.defaultLengthsCm || DEFAULT_LENGTHS[shape]).map(v => parseFloat(v))
      const input = {
        key: f.key, name: f.name, shape, defaultLengthsCm: lengths, ambients: f.ambients || [],
        illustrationUrl: f.illustrationUrl || '', defaultWidthCm: lengths[0] || 0,
        defaultHeightCm: parseFloat(f.defaultHeightCm) || 240,
        available: !!f.available, order: parseInt(f.order) || 0,
      }
      if (wt.editingId) await updateWallType({ variables: { id: wt.editingId, input } })
      else await createWallType({ variables: { input } })
      refetch(); wt.reset(); notify('Modelo guardado.')
    } catch (e) { notify(e.message, true) }
  }

  // ── Acabados de pared y piso ──
  const emptyFinish = { key: '', name: '', kind: 'color', colorHex: '#f7f3ec', textureUrl: '', scope: 'both', available: true, order: 0 }
  const wf = useCrudForm(emptyFinish)
  const ff = useCrudForm(emptyFinish)
  const [textureUploading, setTextureUploading] = useState(false)
  const [floorUploading, setFloorUploading] = useState(false)

  const finishInput = (f) => ({
    key: f.key, name: f.name, kind: f.kind, colorHex: f.colorHex || '', textureUrl: f.textureUrl || '',
    scope: f.scope || 'both', available: !!f.available, order: parseInt(f.order) || 0,
  })
  const saveWallFinish = async () => {
    try {
      const input = finishInput(wf.form)
      if (wf.editingId) await updateWallFinish({ variables: { id: wf.editingId, input } })
      else await createWallFinish({ variables: { input } })
      refetch(); wf.reset(); notify('Acabado guardado.')
    } catch (e) { notify(e.message, true) }
  }
  const saveFloorFinish = async () => {
    try {
      const input = finishInput(ff.form)
      if (ff.editingId) await updateFloorFinish({ variables: { id: ff.editingId, input } })
      else await createFloorFinish({ variables: { input } })
      refetch(); ff.reset(); notify('Piso guardado.')
    } catch (e) { notify(e.message, true) }
  }

  // ── Diseños de mueble ──
  const fd = useCrudForm({ key: '', name: '', glbUrl: '', thumbnailUrl: '', widthCm: 30, heightCm: 30, depthCm: 15, price: 20, mount: 'wall', scope: 'interior', available: true, order: 0, colorParts: [] })
  const [glbUploading, setGlbUploading]     = useState(false)
  const [thumbUploading, setThumbUploading] = useState(false)
  const saveFurniture = async () => {
    try {
      const f = fd.form
      const input = {
        key: f.key, name: f.name,
        glbUrl: f.glbUrl || '', thumbnailUrl: f.thumbnailUrl || '',
        widthCm: parseFloat(f.widthCm), heightCm: parseFloat(f.heightCm), depthCm: parseFloat(f.depthCm),
        price: parseFloat(f.price), mount: f.mount || 'wall', scope: f.scope || 'interior',
        available: !!f.available, order: parseInt(f.order) || 0,
        colorParts: (f.colorParts || []).map(p => ({
          key: p.key, label: p.label,
          options: (p.options || []).map(o => ({ name: o.name, hex: o.hex })),
        })),
      }
      if (fd.editingId) await updateFurniture({ variables: { id: fd.editingId, input } })
      else await createFurniture({ variables: { input } })
      refetch(); fd.reset(); notify('Diseño guardado.')
    } catch (e) { notify(e.message, true) }
  }

  const ambientName = (key) => ambients.find(a => a.key === key)?.name || key

  return (
    <>
      {queryLoading && <div className="adm-alert" style={{ background: '#f0f4ff', color: '#002169' }}>Cargando catálogo...</div>}
      {queryError   && <div className="adm-alert adm-alert--error">Error cargando datos: {queryError.message}</div>}
      {error   && <div className="adm-alert adm-alert--error">{error}</div>}
      {success && <div className="adm-alert adm-alert--success">{success}</div>}

      <div className="adm-catalog-grid">
        <div className="adm-catalog-col">

          {/* Ambientes */}
          <div className="adm-section">
            <SectionHeader title="Ambientes" adding={amb.open} editing={amb.editingId}
              onToggle={() => { const was = amb.open && !amb.editingId; amb.reset(); amb.setOpen(!was) }} />
            {amb.open && (
              <AmbientForm form={amb.form} setForm={amb.setForm} onSave={saveAmbient} onCancel={amb.reset}
                isEdit={!!amb.editingId} wallFinishes={finishes} floorFinishes={floors} />
            )}
            <div className="adm-design-list">
              {ambients.map(a => (
                <div key={a.id} className="adm-design-row">
                  <div>
                    <span className="adm-design-name">{a.name}</span>
                    <span className="adm-design-deg"> · {a.outdoor ? 'exterior' : 'interior'} · alto {a.defaultHeightCm} cm{!a.available ? ' · oculto' : ''}</span>
                  </div>
                  <div className="adm-design-actions">
                    <button onClick={() => amb.edit(a)}>Editar</button>
                    <button onClick={() => confirmDelete(deleteAmbient, a.id)}>Eliminar</button>
                  </div>
                </div>
              ))}
              {ambients.length === 0 && <span style={{ fontSize: 13, color: '#9399a6' }}>Agrega el primer ambiente (sala, habitación, patio…).</span>}
            </div>
          </div>

          {/* Modelos de espacio */}
          <div className="adm-section">
            <SectionHeader title="Modelos de espacio" adding={wt.open} editing={wt.editingId}
              onToggle={() => { const was = wt.open && !wt.editingId; wt.reset(); wt.setOpen(!was) }} />
            {wt.open && (
              <WallTypeForm form={wt.form} setForm={wt.setForm} onSave={saveWallType} onCancel={wt.reset}
                isEdit={!!wt.editingId} ambients={ambients} />
            )}
            <div className="adm-design-list">
              {wallTypes.map(w => (
                <div key={w.id} className="adm-design-row">
                  <div>
                    <span className="adm-design-name">{w.name}</span>
                    <span className="adm-design-deg">
                      {' '}· {SHAPE_LABELS[w.shape] || w.shape} · {(w.defaultLengthsCm || []).join(' × ')} cm
                      {w.ambients?.length ? ` · ${w.ambients.map(ambientName).join(', ')}` : ' · todos los ambientes'}
                      {!w.available ? ' · oculto' : ''}
                    </span>
                  </div>
                  <div className="adm-design-actions">
                    <button onClick={() => wt.edit(w)}>Editar</button>
                    <button onClick={() => confirmDelete(deleteWallType, w.id)}>Eliminar</button>
                  </div>
                </div>
              ))}
              {wallTypes.length === 0 && <span style={{ fontSize: 13, color: '#9399a6' }}>Agrega el primer modelo de espacio.</span>}
            </div>
          </div>

          {/* Acabados de pared */}
          <div className="adm-section">
            <SectionHeader title="Acabados de pared" adding={wf.open} editing={wf.editingId}
              onToggle={() => { const was = wf.open && !wf.editingId; wf.reset(); wf.setOpen(!was) }} />
            {wf.open && (
              <FinishForm
                form={wf.form} setForm={wf.setForm} onSave={saveWallFinish} onCancel={wf.reset}
                isEdit={!!wf.editingId} uploading={textureUploading}
                onUploadTexture={file => uploadTo(getTextureUploadUrl, 'textureUrl', 'wall-finishes', file, wf.setForm, setTextureUploading)}
                placeholder={{ key: 'ej. ladrillo', name: 'ej. Ladrillo' }} saveLabel="Guardar acabado"
              />
            )}
            <FinishGrid items={finishes} onEdit={wf.edit} onDelete={f => confirmDelete(deleteWallFinish, f.id)}
              onAdd={() => { wf.reset(); wf.setOpen(true) }} />
          </div>

          {/* Pisos */}
          <div className="adm-section">
            <SectionHeader title="Pisos" adding={ff.open} editing={ff.editingId}
              onToggle={() => { const was = ff.open && !ff.editingId; ff.reset(); ff.setOpen(!was) }} />
            {ff.open && (
              <FinishForm
                form={ff.form} setForm={ff.setForm} onSave={saveFloorFinish} onCancel={ff.reset}
                isEdit={!!ff.editingId} uploading={floorUploading}
                onUploadTexture={file => uploadTo(getFloorTextureUploadUrl, 'textureUrl', 'floor-finishes', file, ff.setForm, setFloorUploading)}
                placeholder={{ key: 'ej. madera_clara', name: 'ej. Madera clara' }} saveLabel="Guardar piso"
              />
            )}
            <FinishGrid items={floors} onEdit={ff.edit} onDelete={f => confirmDelete(deleteFloorFinish, f.id)}
              onAdd={() => { ff.reset(); ff.setOpen(true) }} />
          </div>
        </div>

        <div className="adm-catalog-col">
          {/* Diseños de mueble */}
          <div className="adm-section">
            <SectionHeader title="Diseños de mueble" adding={fd.open} editing={fd.editingId}
              onToggle={() => { const was = fd.open && !fd.editingId; fd.reset(); fd.setOpen(!was) }} />
            {fd.open && (
              <FurnitureForm
                form={fd.form} setForm={fd.setForm} onSave={saveFurniture} onCancel={fd.reset}
                isEdit={!!fd.editingId}
                uploadingGlb={glbUploading} uploadingThumb={thumbUploading}
                onUploadGlb={file => uploadTo(getGlbUploadUrl, 'glbUrl', 'furniture', file, fd.setForm, setGlbUploading)}
                onUploadThumb={file => uploadTo(getThumbUploadUrl, 'thumbnailUrl', 'furniture', file, fd.setForm, setThumbUploading)}
              />
            )}
            <div className="adm-charm-items">
              {designs.map(d => (
                <div key={d.id} className="adm-charm-item">
                  <div className="adm-charm-item__click" onClick={() => fd.edit(d)}>
                    {d.thumbnailUrl
                      ? <img src={d.thumbnailUrl} alt={d.name} className="adm-charm-img" />
                      : <span className="adm-charm-emoji">🪵</span>
                    }
                    <span className="adm-charm-name">{d.name}</span>
                    <span style={{ fontSize: 11, color: '#9399a6' }}>{d.widthCm}×{d.heightCm}×{d.depthCm} cm · ${d.price}</span>
                    <span style={{ fontSize: 11, color: '#894b8d' }}>
                      {d.mount === 'floor' ? 'De piso' : 'De pared'} · {SCOPE_LABELS[d.scope] || d.scope}
                    </span>
                    <span className={`adm-charm-status ${d.available ? 'adm-charm-status--active' : 'adm-charm-status--inactive'}`}>
                      {d.glbUrl ? '3D real' : 'placeholder'}
                    </span>
                  </div>
                  <button className="adm-charm-toggle" onClick={() => confirmDelete(deleteFurniture, d.id)}>
                    Eliminar
                  </button>
                </div>
              ))}
              {designs.length === 0 && <span style={{ fontSize: 13, color: '#9399a6' }}>Agrega el primer diseño de mueble.</span>}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
