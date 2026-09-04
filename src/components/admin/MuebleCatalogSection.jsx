'use client'

import React, { useState } from 'react'
import { useQuery, useMutation } from '@apollo/client'
import {
  GET_ADMIN_MUEBLE_CATALOG,
  CREATE_WALL_TYPE, UPDATE_WALL_TYPE, DELETE_WALL_TYPE,
  CREATE_WALL_FINISH, UPDATE_WALL_FINISH, DELETE_WALL_FINISH, GET_WALL_FINISH_TEXTURE_UPLOAD_URL,
  CREATE_FURNITURE_DESIGN, UPDATE_FURNITURE_DESIGN, DELETE_FURNITURE_DESIGN,
  GET_FURNITURE_GLB_UPLOAD_URL, GET_FURNITURE_THUMBNAIL_UPLOAD_URL,
} from '@/lib/adminQueries'
import { useAdminContext } from '@/lib/useAdminContext'

// ── Wall type form ────────────────────────────────────────────────
function WallTypeForm({ form, setForm, onSave, onCancel, isEdit }) {
  return (
    <div className="adm-inline-form" style={{ flexWrap: 'wrap', gap: 14 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 14, flex: 1 }}>
        <div className="adm-form-group">
          <label className="adm-label">Clave (slug)</label>
          <input className="adm-input" value={form.key}
            onChange={e => setForm(f => ({ ...f, key: e.target.value }))} placeholder="ej. flat" />
        </div>
        <div className="adm-form-group">
          <label className="adm-label">Nombre</label>
          <input className="adm-input" value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="ej. Pared plana" />
        </div>
        <div className="adm-form-group">
          <label className="adm-label">Ancho por defecto (cm)</label>
          <input type="number" className="adm-input" value={form.defaultWidthCm}
            onChange={e => setForm(f => ({ ...f, defaultWidthCm: e.target.value }))} />
        </div>
        <div className="adm-form-group">
          <label className="adm-label">Alto por defecto (cm)</label>
          <input type="number" className="adm-input" value={form.defaultHeightCm}
            onChange={e => setForm(f => ({ ...f, defaultHeightCm: e.target.value }))} />
        </div>
        <div className="adm-form-group">
          <label className="adm-label">Orden</label>
          <input type="number" className="adm-input" value={form.order}
            onChange={e => setForm(f => ({ ...f, order: e.target.value }))} />
        </div>
        <div className="adm-form-group">
          <label className="adm-label">Disponible</label>
          <input type="checkbox" checked={!!form.available}
            onChange={e => setForm(f => ({ ...f, available: e.target.checked }))} />
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, width: '100%' }}>
        <button className="adm-btn adm-btn--md" onClick={onSave}>{isEdit ? 'Actualizar' : 'Guardar pared'}</button>
        <button className="adm-btn adm-btn--ghost" onClick={onCancel}>Cancelar</button>
      </div>
    </div>
  )
}

// ── Wall finish form ──────────────────────────────────────────────
function WallFinishForm({ form, setForm, onSave, onCancel, isEdit, uploading, onUploadTexture }) {
  return (
    <div className="adm-inline-form" style={{ flexWrap: 'wrap', gap: 14 }}>
      {form.kind === 'texture' && (
        <div className="adm-img-upload">
          <label className="adm-img-upload__btn">
            {form.textureUrl
              ? <img src={form.textureUrl} alt="preview" className="adm-img-preview" />
              : <><span className="adm-img-upload__icon">+</span><span className="adm-img-upload__text">textura</span></>
            }
            <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" style={{ display: 'none' }}
              onChange={e => e.target.files[0] && onUploadTexture(e.target.files[0])} />
          </label>
          {uploading && <span style={{ fontSize: 11, color: '#9399a6' }}>Subiendo...</span>}
          <span className="adm-img-upload__hint">Imagen tileable</span>
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 14, flex: 1 }}>
        <div className="adm-form-group">
          <label className="adm-label">Clave (slug)</label>
          <input className="adm-input" value={form.key}
            onChange={e => setForm(f => ({ ...f, key: e.target.value }))} placeholder="ej. ladrillo" />
        </div>
        <div className="adm-form-group">
          <label className="adm-label">Nombre</label>
          <input className="adm-input" value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="ej. Ladrillo" />
        </div>
        <div className="adm-form-group">
          <label className="adm-label">Tipo</label>
          <select className="adm-input" value={form.kind}
            onChange={e => setForm(f => ({ ...f, kind: e.target.value }))}>
            <option value="color">Color plano</option>
            <option value="texture">Textura</option>
          </select>
        </div>
        {form.kind === 'color' && (
          <div className="adm-form-group">
            <label className="adm-label">Color</label>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input type="color" value={form.colorHex || '#f7f3ec'}
                onChange={e => setForm(f => ({ ...f, colorHex: e.target.value }))}
                style={{ width: 40, height: 40, borderRadius: 10, border: '1.5px solid #ccd2e1', cursor: 'pointer' }} />
              <span style={{ fontSize: 12, color: '#9399a6' }}>{form.colorHex}</span>
            </div>
          </div>
        )}
        <div className="adm-form-group">
          <label className="adm-label">Orden</label>
          <input type="number" className="adm-input" value={form.order}
            onChange={e => setForm(f => ({ ...f, order: e.target.value }))} />
        </div>
        <div className="adm-form-group">
          <label className="adm-label">Disponible</label>
          <input type="checkbox" checked={!!form.available}
            onChange={e => setForm(f => ({ ...f, available: e.target.checked }))} />
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, width: '100%' }}>
        <button className="adm-btn adm-btn--md" onClick={onSave}>{isEdit ? 'Actualizar' : 'Guardar acabado'}</button>
        <button className="adm-btn adm-btn--ghost" onClick={onCancel}>Cancelar</button>
      </div>
    </div>
  )
}

// ── Furniture design form ────────────────────────────────────────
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

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 14, flex: 1 }}>
        <div className="adm-form-group">
          <label className="adm-label">Clave (slug)</label>
          <input className="adm-input" value={form.key}
            onChange={e => setForm(f => ({ ...f, key: e.target.value }))} placeholder="ej. repisa_circular" />
        </div>
        <div className="adm-form-group">
          <label className="adm-label">Nombre</label>
          <input className="adm-input" value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="ej. Repisa circular" />
        </div>
        <div className="adm-form-group">
          <label className="adm-label">Ancho real (cm)</label>
          <input type="number" className="adm-input" value={form.widthCm}
            onChange={e => setForm(f => ({ ...f, widthCm: e.target.value }))} />
        </div>
        <div className="adm-form-group">
          <label className="adm-label">Alto real (cm)</label>
          <input type="number" className="adm-input" value={form.heightCm}
            onChange={e => setForm(f => ({ ...f, heightCm: e.target.value }))} />
        </div>
        <div className="adm-form-group">
          <label className="adm-label">Profundidad real (cm)</label>
          <input type="number" className="adm-input" value={form.depthCm}
            onChange={e => setForm(f => ({ ...f, depthCm: e.target.value }))} />
        </div>
        <div className="adm-form-group">
          <label className="adm-label">Precio (USD)</label>
          <input type="number" step="0.01" className="adm-input" value={form.price}
            onChange={e => setForm(f => ({ ...f, price: e.target.value }))} />
        </div>
        <div className="adm-form-group">
          <label className="adm-label">Orden</label>
          <input type="number" className="adm-input" value={form.order}
            onChange={e => setForm(f => ({ ...f, order: e.target.value }))} />
        </div>
        <div className="adm-form-group">
          <label className="adm-label">Disponible</label>
          <input type="checkbox" checked={!!form.available}
            onChange={e => setForm(f => ({ ...f, available: e.target.checked }))} />
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, width: '100%' }}>
        <button className="adm-btn adm-btn--md" onClick={onSave}>{isEdit ? 'Actualizar' : 'Guardar diseño'}</button>
        <button className="adm-btn adm-btn--ghost" onClick={onCancel}>Cancelar</button>
      </div>
    </div>
  )
}

export default function MuebleCatalogSection() {
  const adminContext = useAdminContext()
  const [success, setSuccess] = useState('')
  const [error, setError]     = useState('')

  const { data, refetch, error: queryError, loading: queryLoading } = useQuery(GET_ADMIN_MUEBLE_CATALOG, {
    context: adminContext,
    errorPolicy: 'all',
  })

  const [createWallType] = useMutation(CREATE_WALL_TYPE, { context: adminContext })
  const [updateWallType] = useMutation(UPDATE_WALL_TYPE, { context: adminContext })
  const [deleteWallType] = useMutation(DELETE_WALL_TYPE, { context: adminContext })

  const [createWallFinish] = useMutation(CREATE_WALL_FINISH, { context: adminContext })
  const [updateWallFinish] = useMutation(UPDATE_WALL_FINISH, { context: adminContext })
  const [deleteWallFinish] = useMutation(DELETE_WALL_FINISH, { context: adminContext })
  const [getTextureUploadUrl] = useMutation(GET_WALL_FINISH_TEXTURE_UPLOAD_URL, { context: adminContext })

  const [createFurniture] = useMutation(CREATE_FURNITURE_DESIGN, { context: adminContext })
  const [updateFurniture] = useMutation(UPDATE_FURNITURE_DESIGN, { context: adminContext })
  const [deleteFurniture] = useMutation(DELETE_FURNITURE_DESIGN, { context: adminContext })
  const [getGlbUploadUrl] = useMutation(GET_FURNITURE_GLB_UPLOAD_URL, { context: adminContext })
  const [getThumbUploadUrl] = useMutation(GET_FURNITURE_THUMBNAIL_UPLOAD_URL, { context: adminContext })

  const wallTypes = data?.adminWallTypes || []
  const finishes  = data?.adminWallFinishes || []
  const designs   = data?.adminFurnitureDesigns || []

  const notify = (msg, isErr = false) => {
    if (isErr) { setError(msg); setTimeout(() => setError(''), 5000) }
    else        { setSuccess(msg); setTimeout(() => setSuccess(''), 4000) }
  }

  // ── Wall types ───────────────────────────────────────────────
  const emptyWallType = { key: '', name: '', illustrationUrl: '', defaultWidthCm: 180, defaultHeightCm: 210, available: true, order: 0 }
  const [wallTypeForm, setWallTypeForm]     = useState(emptyWallType)
  const [editingWallTypeId, setEditingWallTypeId] = useState(null)
  const [addingWallType, setAddingWallType] = useState(false)

  const resetWallType = () => { setWallTypeForm(emptyWallType); setEditingWallTypeId(null); setAddingWallType(false) }

  const saveWallType = async () => {
    try {
      const input = {
        key: wallTypeForm.key, name: wallTypeForm.name, illustrationUrl: wallTypeForm.illustrationUrl || '',
        defaultWidthCm: parseFloat(wallTypeForm.defaultWidthCm), defaultHeightCm: parseFloat(wallTypeForm.defaultHeightCm),
        available: wallTypeForm.available, order: parseInt(wallTypeForm.order),
      }
      if (editingWallTypeId) await updateWallType({ variables: { id: editingWallTypeId, input } })
      else await createWallType({ variables: { input } })
      refetch(); resetWallType(); notify('Pared guardada.')
    } catch (e) { notify(e.message, true) }
  }

  // ── Wall finishes ────────────────────────────────────────────
  const emptyWallFinish = { key: '', name: '', kind: 'color', colorHex: '#f7f3ec', textureUrl: '', available: true, order: 0 }
  const [wallFinishForm, setWallFinishForm]     = useState(emptyWallFinish)
  const [editingWallFinishId, setEditingWallFinishId] = useState(null)
  const [addingWallFinish, setAddingWallFinish] = useState(false)
  const [textureUploading, setTextureUploading] = useState(false)

  const resetWallFinish = () => { setWallFinishForm(emptyWallFinish); setEditingWallFinishId(null); setAddingWallFinish(false) }

  const uploadTexture = async (file) => {
    setTextureUploading(true)
    try {
      const filename = `wall-finishes/${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`
      const { data: urlData } = await getTextureUploadUrl({ variables: { filename, contentType: file.type } })
      await fetch(urlData.getWallFinishTextureUploadUrl.uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } })
      setWallFinishForm(f => ({ ...f, textureUrl: urlData.getWallFinishTextureUploadUrl.publicUrl }))
      notify('Textura subida.')
    } catch (e) { notify(e.message, true) }
    setTextureUploading(false)
  }

  const saveWallFinish = async () => {
    try {
      const input = {
        key: wallFinishForm.key, name: wallFinishForm.name, kind: wallFinishForm.kind,
        colorHex: wallFinishForm.colorHex || '', textureUrl: wallFinishForm.textureUrl || '',
        available: wallFinishForm.available, order: parseInt(wallFinishForm.order),
      }
      if (editingWallFinishId) await updateWallFinish({ variables: { id: editingWallFinishId, input } })
      else await createWallFinish({ variables: { input } })
      refetch(); resetWallFinish(); notify('Acabado guardado.')
    } catch (e) { notify(e.message, true) }
  }

  // ── Furniture designs ─────────────────────────────────────────
  const emptyFurniture = { key: '', name: '', glbUrl: '', thumbnailUrl: '', widthCm: 30, heightCm: 30, depthCm: 15, price: 20, available: true, order: 0 }
  const [furnitureForm, setFurnitureForm]     = useState(emptyFurniture)
  const [editingFurnitureId, setEditingFurnitureId] = useState(null)
  const [addingFurniture, setAddingFurniture] = useState(false)
  const [glbUploading, setGlbUploading]     = useState(false)
  const [thumbUploading, setThumbUploading] = useState(false)

  const resetFurniture = () => { setFurnitureForm(emptyFurniture); setEditingFurnitureId(null); setAddingFurniture(false) }

  const uploadGlb = async (file) => {
    setGlbUploading(true)
    try {
      const filename = `furniture/${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`
      const { data: urlData } = await getGlbUploadUrl({ variables: { filename, contentType: file.type || 'model/gltf-binary' } })
      await fetch(urlData.getFurnitureGlbUploadUrl.uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type || 'model/gltf-binary' } })
      setFurnitureForm(f => ({ ...f, glbUrl: urlData.getFurnitureGlbUploadUrl.publicUrl }))
      notify('Modelo .glb subido.')
    } catch (e) { notify(e.message, true) }
    setGlbUploading(false)
  }

  const uploadThumb = async (file) => {
    setThumbUploading(true)
    try {
      const filename = `furniture/${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`
      const { data: urlData } = await getThumbUploadUrl({ variables: { filename, contentType: file.type } })
      await fetch(urlData.getFurnitureThumbnailUploadUrl.uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } })
      setFurnitureForm(f => ({ ...f, thumbnailUrl: urlData.getFurnitureThumbnailUploadUrl.publicUrl }))
      notify('Miniatura subida.')
    } catch (e) { notify(e.message, true) }
    setThumbUploading(false)
  }

  const saveFurniture = async () => {
    try {
      const input = {
        key: furnitureForm.key, name: furnitureForm.name,
        glbUrl: furnitureForm.glbUrl || '', thumbnailUrl: furnitureForm.thumbnailUrl || '',
        widthCm: parseFloat(furnitureForm.widthCm), heightCm: parseFloat(furnitureForm.heightCm), depthCm: parseFloat(furnitureForm.depthCm),
        price: parseFloat(furnitureForm.price), available: furnitureForm.available, order: parseInt(furnitureForm.order),
      }
      if (editingFurnitureId) await updateFurniture({ variables: { id: editingFurnitureId, input } })
      else await createFurniture({ variables: { input } })
      refetch(); resetFurniture(); notify('Diseño guardado.')
    } catch (e) { notify(e.message, true) }
  }

  return (
    <>
      {queryLoading && <div className="adm-alert" style={{ background: '#f0f4ff', color: '#002169' }}>Cargando catálogo...</div>}
      {queryError   && <div className="adm-alert adm-alert--error">Error cargando datos: {queryError.message}</div>}
      {error   && <div className="adm-alert adm-alert--error">{error}</div>}
      {success && <div className="adm-alert adm-alert--success">{success}</div>}

      <div className="adm-catalog-grid">
        <div className="adm-catalog-col">

          {/* Tipos de pared */}
          <div className="adm-section">
            <div className="adm-section__header">
              <h3 className="adm-section__title">Tipos de pared</h3>
              <button className="adm-section__add" onClick={() => { resetWallType(); setAddingWallType(v => !v) }}>
                {addingWallType && !editingWallTypeId ? '× Cancelar' : '+ Agregar'}
              </button>
            </div>
            {addingWallType && (
              <WallTypeForm form={wallTypeForm} setForm={setWallTypeForm} onSave={saveWallType} onCancel={resetWallType} isEdit={!!editingWallTypeId} />
            )}
            <div className="adm-design-list">
              {wallTypes.map(wt => (
                <div key={wt.id} className="adm-design-row">
                  <div>
                    <span className="adm-design-name">{wt.name}</span>
                    <span className="adm-design-deg"> · {wt.defaultWidthCm}×{wt.defaultHeightCm} cm{!wt.available ? ' · oculto' : ''}</span>
                  </div>
                  <div className="adm-design-actions">
                    <button onClick={() => { setWallTypeForm(wt); setEditingWallTypeId(wt.id); setAddingWallType(true) }}>Editar</button>
                    <button onClick={async () => { if (confirm('¿Eliminar?')) { await deleteWallType({ variables: { id: wt.id } }); refetch() } }}>Eliminar</button>
                  </div>
                </div>
              ))}
              {wallTypes.length === 0 && <span style={{ fontSize: 13, color: '#9399a6' }}>Agrega el primer tipo de pared.</span>}
            </div>
          </div>

          {/* Acabados de pared */}
          <div className="adm-section">
            <div className="adm-section__header">
              <h3 className="adm-section__title">Acabados de pared</h3>
              <button className="adm-section__add" onClick={() => { resetWallFinish(); setAddingWallFinish(v => !v) }}>
                {addingWallFinish && !editingWallFinishId ? '× Cancelar' : '+ Agregar'}
              </button>
            </div>
            {addingWallFinish && (
              <WallFinishForm
                form={wallFinishForm} setForm={setWallFinishForm}
                onSave={saveWallFinish} onCancel={resetWallFinish}
                isEdit={!!editingWallFinishId}
                uploading={textureUploading} onUploadTexture={uploadTexture}
              />
            )}
            <div className="adm-color-grid">
              {finishes.map(f => (
                <div key={f.id} className="adm-color-item">
                  <div className="adm-color-swatch">
                    {f.kind === 'texture' && f.textureUrl
                      ? <img src={f.textureUrl} alt={f.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      : <div style={{ width: '100%', height: '100%', background: f.colorHex || '#f7f3ec' }} />
                    }
                  </div>
                  <span className="adm-color-name">{f.name}{!f.available ? ' · oculto' : ''}</span>
                  <div className="adm-color-actions">
                    <button onClick={() => { setWallFinishForm(f); setEditingWallFinishId(f.id); setAddingWallFinish(true) }}>Editar</button>
                    <span>·</span>
                    <button onClick={async () => { if (confirm('¿Eliminar?')) { await deleteWallFinish({ variables: { id: f.id } }); refetch() } }}>Eliminar</button>
                  </div>
                </div>
              ))}
              <div className="adm-color-add" onClick={() => { resetWallFinish(); setAddingWallFinish(true) }}>+</div>
            </div>
          </div>
        </div>

        <div className="adm-catalog-col">
          {/* Diseños de mueble */}
          <div className="adm-section">
            <div className="adm-section__header">
              <h3 className="adm-section__title">Diseños de mueble</h3>
              <button className="adm-section__add" onClick={() => { resetFurniture(); setAddingFurniture(v => !v) }}>
                {addingFurniture && !editingFurnitureId ? '× Cancelar' : '+ Agregar'}
              </button>
            </div>
            {addingFurniture && (
              <FurnitureForm
                form={furnitureForm} setForm={setFurnitureForm}
                onSave={saveFurniture} onCancel={resetFurniture}
                isEdit={!!editingFurnitureId}
                uploadingGlb={glbUploading} uploadingThumb={thumbUploading}
                onUploadGlb={uploadGlb} onUploadThumb={uploadThumb}
              />
            )}
            <div className="adm-charm-items">
              {designs.map(d => (
                <div key={d.id} className="adm-charm-item">
                  <div className="adm-charm-item__click" onClick={() => { setFurnitureForm(d); setEditingFurnitureId(d.id); setAddingFurniture(true) }}>
                    {d.thumbnailUrl
                      ? <img src={d.thumbnailUrl} alt={d.name} className="adm-charm-img" />
                      : <span className="adm-charm-emoji">🪵</span>
                    }
                    <span className="adm-charm-name">{d.name}</span>
                    <span style={{ fontSize: 11, color: '#9399a6' }}>{d.widthCm}×{d.heightCm}×{d.depthCm} cm · ${d.price}</span>
                    <span className={`adm-charm-status ${d.available ? 'adm-charm-status--active' : 'adm-charm-status--inactive'}`}>
                      {d.glbUrl ? '3D real' : 'placeholder'}
                    </span>
                  </div>
                  <button
                    className="adm-charm-toggle"
                    onClick={async () => { if (confirm('¿Eliminar?')) { await deleteFurniture({ variables: { id: d.id } }); refetch() } }}
                  >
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
