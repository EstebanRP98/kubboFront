'use client'

import React, { useState } from 'react'
import { useQuery, useMutation } from '@apollo/client'
import AdminLayout from '@/components/admin/AdminLayout'
import AdminAuthGuard from '@/components/admin/AdminAuthGuard'
import {
  GET_ADMIN_CATALOG,
  UPDATE_COLLAR_PRICING,
  CREATE_COLLAR_COLOR, UPDATE_COLLAR_COLOR, DELETE_COLLAR_COLOR,
  CREATE_COLLAR_DESIGN, UPDATE_COLLAR_DESIGN, DELETE_COLLAR_DESIGN,
  CREATE_COLLAR_CHARM, UPDATE_COLLAR_CHARM, DELETE_COLLAR_CHARM,
  GET_CHARM_UPLOAD_URL,
  CREATE_CHARM_CATEGORY, RENAME_CHARM_CATEGORY, DELETE_CHARM_CATEGORY,
  SET_COLLAR_CHARM_AVAILABLE, SET_CHARM_CATEGORY_AVAILABLE,
  GET_ADMIN_MUEBLE_CATALOG,
  CREATE_WALL_TYPE, UPDATE_WALL_TYPE, DELETE_WALL_TYPE,
  CREATE_WALL_FINISH, UPDATE_WALL_FINISH, DELETE_WALL_FINISH, GET_WALL_FINISH_TEXTURE_UPLOAD_URL,
  CREATE_FURNITURE_DESIGN, UPDATE_FURNITURE_DESIGN, DELETE_FURNITURE_DESIGN,
  GET_FURNITURE_GLB_UPLOAD_URL, GET_FURNITURE_THUMBNAIL_UPLOAD_URL,
} from '@/lib/adminQueries'
import MuebleCatalogSection from '@/components/admin/MuebleCatalogSection'
import { useAdminContext } from '@/lib/useAdminContext'


function braidStyle(deg, light, dark) {
  return { background: `repeating-linear-gradient(${deg}deg,${light} 0 5px,${dark} 5px 10px)` }
}

// ── Inline charm form ────────────────────────────────────────────
function CharmForm({ form, setForm, onSave, onCancel, uploading, onUpload, isEdit, categories }) {
  return (
    <div className="adm-inline-form">
      {/* Image upload */}
      <div className="adm-img-upload">
        <label className="adm-img-upload__btn">
          {form.imageUrl
            ? <img src={form.imageUrl} alt="preview" className="adm-img-preview" />
            : <>
                <span className="adm-img-upload__icon">+</span>
                <span className="adm-img-upload__text">imagen</span>
              </>
          }
          <input type="file" accept="image/png,image/jpeg,image/webp" style={{ display: 'none' }}
            onChange={e => e.target.files[0] && onUpload(e.target.files[0])} />
        </label>
        {uploading && <span style={{ fontSize: 11, color: '#9399a6' }}>Subiendo...</span>}
        <span className="adm-img-upload__hint">PNG con fondo transparente</span>
      </div>

      {/* Fields */}
      <div className="adm-form-row">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <div className="adm-form-group">
            <label className="adm-label">Clave (slug)</label>
            <input className="adm-input" value={form.key}
              onChange={e => setForm(f => ({ ...f, key: e.target.value }))} placeholder="ej. cascabel" />
          </div>
          <div className="adm-form-group">
            <label className="adm-label">Nombre del charm</label>
            <input className="adm-input" value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="ej. Cascabel corazón" />
          </div>
          <div className="adm-form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="adm-label">Categorías</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {categories.length === 0
                ? <span style={{ fontSize: 13, color: '#9399a6' }}>Sin categorías — créalas primero</span>
                : categories.map(cat => {
                    const selected = (form.categories || []).includes(cat.name)
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setForm(f => {
                          const cats = f.categories || []
                          return {
                            ...f,
                            categories: selected
                              ? cats.filter(c => c !== cat.name)
                              : [...cats, cat.name]
                          }
                        })}
                        style={{
                          padding: '6px 14px', borderRadius: 100, border: '2px solid',
                          borderColor: selected ? '#894b8d' : '#d0ccd8',
                          background: selected ? '#f3eaf7' : '#fff',
                          color: selected ? '#894b8d' : '#9399a6',
                          fontSize: 13, fontWeight: selected ? 700 : 400,
                          cursor: 'pointer', transition: 'all .15s',
                        }}
                      >
                        {selected ? '✓ ' : ''}{cat.name}
                      </button>
                    )
                  })
              }
            </div>
          </div>
          <div className="adm-form-group">
            <label className="adm-label">Orden</label>
            <input type="number" className="adm-input" value={form.order}
              onChange={e => setForm(f => ({ ...f, order: e.target.value }))} />
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button className="adm-btn adm-btn--md" onClick={onSave}>
            {isEdit ? 'Actualizar charm' : 'Guardar charm'}
          </button>
          <button className="adm-btn adm-btn--ghost" onClick={onCancel}>Cancelar</button>
        </div>
      </div>
    </div>
  )
}

// ── Inline color form ────────────────────────────────────────────
function ColorForm({ form, setForm, onSave, onCancel, isEdit }) {
  return (
    <div className="adm-inline-form" style={{ flexWrap: 'wrap', gap: 14 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 14, flex: 1 }}>
        <div className="adm-form-group">
          <label className="adm-label">Clave (slug)</label>
          <input className="adm-input" value={form.key}
            onChange={e => setForm(f => ({ ...f, key: e.target.value }))} placeholder="ej. morado" />
        </div>
        <div className="adm-form-group">
          <label className="adm-label">Nombre</label>
          <input className="adm-input" value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="ej. Morado" />
        </div>
        <div className="adm-form-group">
          <label className="adm-label">Color claro</label>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input type="color" value={form.lightHex}
              onChange={e => setForm(f => ({ ...f, lightHex: e.target.value }))}
              style={{ width: 40, height: 40, borderRadius: 10, border: '1.5px solid #ccd2e1', cursor: 'pointer' }} />
            <span style={{ fontSize: 12, color: '#9399a6' }}>{form.lightHex}</span>
          </div>
        </div>
        <div className="adm-form-group">
          <label className="adm-label">Color oscuro</label>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input type="color" value={form.darkHex}
              onChange={e => setForm(f => ({ ...f, darkHex: e.target.value }))}
              style={{ width: 40, height: 40, borderRadius: 10, border: '1.5px solid #ccd2e1', cursor: 'pointer' }} />
            <span style={{ fontSize: 12, color: '#9399a6' }}>{form.darkHex}</span>
          </div>
        </div>
        <div className="adm-form-group">
          <label className="adm-label">Orden</label>
          <input type="number" className="adm-input" value={form.order}
            onChange={e => setForm(f => ({ ...f, order: e.target.value }))} />
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, width: '100%' }}>
        <button className="adm-btn adm-btn--md" onClick={onSave}>{isEdit ? 'Actualizar' : 'Guardar color'}</button>
        <button className="adm-btn adm-btn--ghost" onClick={onCancel}>Cancelar</button>
      </div>
    </div>
  )
}

export default function AdminCatalogoPage() {
  const adminContext = useAdminContext()
  const [section, setSection] = useState('collar') // collar | mueble
  const [success, setSuccess] = useState('')
  const [error, setError]     = useState('')

  const { data, refetch, error: queryError, loading: queryLoading } = useQuery(GET_ADMIN_CATALOG, {
    context: adminContext,
    errorPolicy: 'all',
  })

  const [updatePricing]     = useMutation(UPDATE_COLLAR_PRICING,  { context: adminContext })
  const [createColor]       = useMutation(CREATE_COLLAR_COLOR,    { context: adminContext })
  const [updateColor]       = useMutation(UPDATE_COLLAR_COLOR,    { context: adminContext })
  const [deleteColor]       = useMutation(DELETE_COLLAR_COLOR,    { context: adminContext })
  const [createDesign]      = useMutation(CREATE_COLLAR_DESIGN,   { context: adminContext })
  const [updateDesign]      = useMutation(UPDATE_COLLAR_DESIGN,   { context: adminContext })
  const [deleteDesign]      = useMutation(DELETE_COLLAR_DESIGN,   { context: adminContext })
  const [createCharm]       = useMutation(CREATE_COLLAR_CHARM,    { context: adminContext })
  const [updateCharm]       = useMutation(UPDATE_COLLAR_CHARM,    { context: adminContext })
  const [deleteCharm]       = useMutation(DELETE_COLLAR_CHARM,    { context: adminContext })
  const [getCharmUploadUrl] = useMutation(GET_CHARM_UPLOAD_URL,   { context: adminContext })
  const [createCategory]    = useMutation(CREATE_CHARM_CATEGORY,       { context: adminContext })
  const [renameCategory]    = useMutation(RENAME_CHARM_CATEGORY,       { context: adminContext })
  const [deleteCategory]    = useMutation(DELETE_CHARM_CATEGORY,       { context: adminContext })
  const [setCharmAvailable]    = useMutation(SET_COLLAR_CHARM_AVAILABLE,    { context: adminContext })
  const [setCategoryAvailable] = useMutation(SET_CHARM_CATEGORY_AVAILABLE,  { context: adminContext })

  const pricing    = data?.collarPricing
  const colors     = data?.adminCollarColors     || []
  const designs    = data?.collarDesigns         || []
  const charms     = data?.adminCollarCharms     || []
  const categories = data?.adminCharmCategories  || []

  const notify = (msg, isErr = false) => {
    if (isErr) { setError(msg); setTimeout(() => setError(''), 5000) }
    else        { setSuccess(msg); setTimeout(() => setSuccess(''), 4000) }
  }

  // ── Pricing ────────────────────────────────────────────────────
  const [pricingForm, setPricingForm] = useState({})
  React.useEffect(() => {
    if (pricing) setPricingForm({
      basePrice: pricing.basePrice, charmPrice: pricing.charmPrice,
      letterPrice: pricing.letterPrice, maxCharms: pricing.maxCharms,
      maxLetters: pricing.maxLetters, whatsappNumber: pricing.whatsappNumber,
    })
  }, [pricing])

  const savePricing = async () => {
    try {
      await updatePricing({ variables: { input: {
        basePrice: parseFloat(pricingForm.basePrice), charmPrice: parseFloat(pricingForm.charmPrice),
        letterPrice: parseFloat(pricingForm.letterPrice), maxCharms: parseInt(pricingForm.maxCharms),
        maxLetters: parseInt(pricingForm.maxLetters), whatsappNumber: pricingForm.whatsappNumber,
      }}})
      refetch(); notify('Configuración guardada.')
    } catch (e) { notify(e.message, true) }
  }

  // ── Colors ─────────────────────────────────────────────────────
  const emptyColor = { key: '', name: '', lightHex: '#c58fc9', darkHex: '#7a3f7e', showFirst: false, available: true, order: 0 }
  const [colorForm, setColorForm]         = useState(emptyColor)
  const [editingColorId, setEditingColorId] = useState(null)
  const [addingColor, setAddingColor]       = useState(false)

  const resetColor = () => { setColorForm(emptyColor); setEditingColorId(null); setAddingColor(false) }
  const startEditColor = (c) => { setColorForm(c); setEditingColorId(c.id); setAddingColor(true) }

  const saveColor = async () => {
    try {
      const input = { key: colorForm.key, name: colorForm.name, lightHex: colorForm.lightHex, darkHex: colorForm.darkHex, showFirst: colorForm.showFirst, available: colorForm.available, order: parseInt(colorForm.order) }
      if (editingColorId) await updateColor({ variables: { id: editingColorId, input } })
      else await createColor({ variables: { input } })
      refetch(); resetColor(); notify('Color guardado.')
    } catch (e) { notify(e.message, true) }
  }

  // ── Designs ────────────────────────────────────────────────────
  const emptyDesign = { name: '', degTop: 58, degBottom: 122, available: true, order: 0 }
  const [designForm, setDesignForm]         = useState(emptyDesign)
  const [editingDesignId, setEditingDesignId] = useState(null)
  const [addingDesign, setAddingDesign]       = useState(false)

  const resetDesign = () => { setDesignForm(emptyDesign); setEditingDesignId(null); setAddingDesign(false) }

  const saveDesign = async () => {
    try {
      const input = { name: designForm.name, degTop: parseFloat(designForm.degTop), degBottom: parseFloat(designForm.degBottom), available: designForm.available, order: parseInt(designForm.order) }
      if (editingDesignId) await updateDesign({ variables: { id: editingDesignId, input } })
      else await createDesign({ variables: { input } })
      refetch(); resetDesign(); notify('Diseño guardado.')
    } catch (e) { notify(e.message, true) }
  }

  // ── Category CRUD ──────────────────────────────────────────────
  const [newCatName, setNewCatName]     = useState('')
  const [addingCat, setAddingCat]       = useState(false)
  const [renamingCat, setRenamingCat]   = useState(null) // { id, name }

  const saveCat = async () => {
    if (!newCatName.trim()) return
    try {
      await createCategory({ variables: { name: newCatName.trim() } })
      refetch(); setNewCatName(''); setAddingCat(false); notify('Categoría creada.')
    } catch (e) { notify(e.message, true) }
  }

  const saveRenameCat = async () => {
    if (!renamingCat?.name.trim()) return
    try {
      await renameCategory({ variables: { id: renamingCat.id, name: renamingCat.name.trim() } })
      refetch(); setRenamingCat(null); notify('Categoría renombrada.')
    } catch (e) { notify(e.message, true) }
  }

  const deleteCat = async (id, name) => {
    const getCharmCats = (c) => c.categories?.length ? c.categories : (c.category ? [c.category] : [])
    const charmsInCat = charms.filter(c => getCharmCats(c).includes(name)).length
    const msg = charmsInCat > 0
      ? `¿Eliminar categoría "${name}"? Los ${charmsInCat} charms de esta categoría quedarán sin ella.`
      : `¿Eliminar categoría "${name}"?`
    if (!confirm(msg)) return
    try {
      await deleteCategory({ variables: { id } })
      refetch(); notify('Categoría eliminada.')
    } catch (e) { notify(e.message, true) }
  }

  // ── Charms ─────────────────────────────────────────────────────
  const emptyCharm = { key: '', name: '', categories: [], imageUrl: '', showFirst: false, available: true, order: 0 }
  const [charmForm, setCharmForm]           = useState(emptyCharm)
  const [editingCharmId, setEditingCharmId]   = useState(null)
  const [addingCharm, setAddingCharm]         = useState(false)
  const [charmUploading, setCharmUploading]   = useState(false)

  const resetCharm = () => { setCharmForm({ ...emptyCharm }); setEditingCharmId(null); setAddingCharm(false) }
  const startEditCharm = (c) => {
    const cats = c.categories?.length ? c.categories : (c.category ? [c.category] : [])
    const validCatNames = new Set(categories.map(cat => cat.name))
    const validCats = cats.filter(c => validCatNames.has(c))
    setCharmForm({ ...c, categories: validCats })
    setEditingCharmId(c.id)
    setAddingCharm(true)
  }

  const uploadCharmImage = async (file) => {
    setCharmUploading(true)
    try {
      const filename = `charms/${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`
      const { data: urlData } = await getCharmUploadUrl({ variables: { filename, contentType: file.type, contentLength: file.size } })
      await fetch(urlData.getCharmUploadUrl.uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } })
      setCharmForm(f => ({ ...f, imageUrl: urlData.getCharmUploadUrl.publicUrl }))
      notify('Imagen subida.')
    } catch (e) { notify(e.message, true) }
    setCharmUploading(false)
  }

  const saveCharm = async () => {
    try {
      const cats = charmForm.categories?.length ? charmForm.categories : []
      const input = {
        key: charmForm.key, name: charmForm.name,
        category: cats[0] || '',   // legacy compat
        categories: cats,
        imageUrl: charmForm.imageUrl || '',
        showFirst: charmForm.showFirst, available: charmForm.available,
        order: parseInt(charmForm.order)
      }
      if (editingCharmId) await updateCharm({ variables: { id: editingCharmId, input } })
      else await createCharm({ variables: { input } })
      refetch(); resetCharm(); notify('Charm guardado.')
    } catch (e) { notify(e.message, true) }
  }

  return (
    <AdminAuthGuard>
      <AdminLayout>
        {/* Header */}
        <div className="adm-catalog-topbar">
          <div>
            <h2 className="adm-page-title">Catálogo</h2>
            <p className="adm-page-subtitle">Lo que el cliente puede elegir en el configurador.</p>
          </div>
          {section === 'collar' && (
            <button className="adm-btn adm-btn--md" onClick={savePricing}>Guardar precios</button>
          )}
        </div>

        <div className="adm-tabs">
          <button className={`adm-tab ${section === 'collar' ? 'adm-tab--active' : ''}`} onClick={() => setSection('collar')}>
            Collares
          </button>
          <button className={`adm-tab ${section === 'mueble' ? 'adm-tab--active' : ''}`} onClick={() => setSection('mueble')}>
            Muebles
          </button>
        </div>

        {section === 'mueble' && <MuebleCatalogSection />}

        {section === 'collar' && <>
        {queryLoading && <div className="adm-alert" style={{ background: '#f0f4ff', color: '#002169' }}>Cargando catálogo...</div>}
        {queryError   && <div className="adm-alert adm-alert--error">Error cargando datos: {queryError.message}</div>}
        {error   && <div className="adm-alert adm-alert--error">{error}</div>}
        {success && <div className="adm-alert adm-alert--success">{success}</div>}

        <div className="adm-catalog-grid">

          {/* ── LEFT COLUMN ─────────────────────────────── */}
          <div className="adm-catalog-col">

            {/* Colores */}
            <div className="adm-section">
              <div className="adm-section__header">
                <h3 className="adm-section__title">Colores de tela</h3>
                <button className="adm-section__add" onClick={() => setAddingColor(v => !v)}>
                  {addingColor && !editingColorId ? '× Cancelar' : '+ Agregar color'}
                </button>
              </div>

              {addingColor && (
                <ColorForm
                  form={colorForm} setForm={setColorForm}
                  onSave={saveColor} onCancel={resetColor}
                  isEdit={!!editingColorId}
                />
              )}

              <div className="adm-color-grid">
                {colors.map(color => (
                  <div key={color.id} className="adm-color-item">
                    <div className="adm-color-swatch">
                      <div className="adm-color-swatch__top" style={braidStyle(58,  color.lightHex, color.darkHex)} />
                      <div className="adm-color-swatch__bot" style={braidStyle(-58, color.lightHex, color.darkHex)} />
                    </div>
                    <span className="adm-color-name">{color.name}</span>
                    <div className="adm-color-actions">
                      <button onClick={() => startEditColor(color)}>Editar</button>
                      <span>·</span>
                      <button onClick={async () => { if (confirm('¿Eliminar?')) { await deleteColor({ variables: { id: color.id } }); refetch() } }}>Eliminar</button>
                    </div>
                  </div>
                ))}
                <div className="adm-color-add" onClick={() => { setAddingColor(true); setEditingColorId(null); setColorForm(emptyColor) }}>+</div>
              </div>
            </div>

            {/* Charms */}
            <div className="adm-section">
              <div className="adm-section__header">
                <h3 className="adm-section__title">Charms</h3>
                <div style={{ display: 'flex', gap: 16 }}>
                  <button className="adm-section__add" onClick={() => { setAddingCat(v => !v); setNewCatName('') }}>
                    {addingCat ? '× Cancelar' : '+ Nueva categoría'}
                  </button>
                  <button className="adm-section__add" onClick={() => { resetCharm(); setAddingCharm(v => !v) }}>
                    {addingCharm && !editingCharmId ? '× Cancelar' : '+ Agregar charm'}
                  </button>
                </div>
              </div>

              {/* Nueva categoría inline */}
              {addingCat && (
                <div style={{ background: '#f9eadc', borderRadius: 16, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <input
                    className="adm-input"
                    value={newCatName}
                    onChange={e => setNewCatName(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && saveCat()}
                    placeholder="Nombre de la categoría (ej. Halloween)"
                    autoFocus
                  />
                  <button className="adm-btn adm-btn--md" onClick={saveCat}>Crear</button>
                  <button className="adm-btn adm-btn--ghost" onClick={() => { setAddingCat(false); setNewCatName('') }}>Cancelar</button>
                </div>
              )}

              {addingCharm && (
                <CharmForm
                  form={charmForm} setForm={setCharmForm}
                  onSave={saveCharm} onCancel={resetCharm}
                  uploading={charmUploading} onUpload={uploadCharmImage}
                  isEdit={!!editingCharmId}
                  categories={categories}
                />
              )}

              {/* Categorías dinámicas */}
              {categories.map(cat => {
                const getCharmCats = (c) => c.categories?.length ? c.categories : (c.category ? [c.category] : [])
                const list = charms.filter(c => getCharmCats(c).includes(cat.name))
                return (
                  <div key={cat.id} className="adm-charm-cat">
                    <div className="adm-charm-cat-header">
                      {renamingCat?.id === cat.id ? (
                        <>
                          <input
                            className="adm-input"
                            style={{ maxWidth: 180 }}
                            value={renamingCat.name}
                            onChange={e => setRenamingCat(r => ({ ...r, name: e.target.value }))}
                            onKeyDown={e => e.key === 'Enter' && saveRenameCat()}
                            autoFocus
                          />
                          <button className="adm-btn adm-btn--sm" onClick={saveRenameCat}>OK</button>
                          <button className="adm-btn adm-btn--ghost" onClick={() => setRenamingCat(null)}>×</button>
                        </>
                      ) : (
                        <>
                          <span className="adm-charm-cat-name" style={{ color: cat.available ? undefined : '#b0adb8' }}>
                            {cat.name}
                            {!cat.available && <span style={{ fontSize: 11, marginLeft: 6, color: '#e07a3f', fontWeight: 400 }}>· desactivada</span>}
                          </span>
                          <span className="adm-charm-cat-count">{list.length} charms</span>
                          <div className="adm-charm-cat-divider" />
                          <span className="adm-charm-cat-actions" style={{ display: 'flex', gap: 10 }}>
                            <button style={{ background:'none', border:'none', color:'#894b8d', fontSize:12, cursor:'pointer', fontFamily:'inherit' }}
                              onClick={() => setRenamingCat({ id: cat.id, name: cat.name })}>
                              Renombrar
                            </button>
                            <button style={{ background:'none', border:'none', color: cat.available ? '#e07a3f' : '#5ab552', fontSize:12, cursor:'pointer', fontFamily:'inherit' }}
                              onClick={async () => {
                                await setCategoryAvailable({ variables: { id: cat.id, available: !cat.available } })
                                refetch()
                              }}>
                              {cat.available ? 'Desactivar' : 'Activar'}
                            </button>
                            <button style={{ background:'none', border:'none', color:'#ed1730', fontSize:12, cursor:'pointer', fontFamily:'inherit' }}
                              onClick={() => deleteCat(cat.id, cat.name)}>
                              Eliminar
                            </button>
                          </span>
                        </>
                      )}
                    </div>

                    {list.length === 0 && (
                      <span style={{ fontSize: 12.5, color: '#9399a6', marginTop: -4 }}>
                        Categoría vacía — todavía no aparece en el configurador.
                      </span>
                    )}

                    <div className="adm-charm-items">
                      {list.map(charm => (
                        <div key={charm.id} className="adm-charm-item">
                          <div className="adm-charm-item__click" onClick={() => startEditCharm(charm)}>
                            {charm.imageUrl
                              ? <img src={charm.imageUrl} alt={charm.name} className="adm-charm-img" />
                              : <span className="adm-charm-emoji">🐾</span>
                            }
                            <span className="adm-charm-name">{charm.name}</span>
                            <span className={`adm-charm-status ${charm.available ? 'adm-charm-status--active' : 'adm-charm-status--inactive'}`}>
                              {charm.available ? 'activo' : 'oculto'}
                            </span>
                          </div>
                          <button
                            className={`adm-charm-toggle ${charm.available ? 'adm-charm-toggle--on' : 'adm-charm-toggle--off'}`}
                            onClick={async (e) => {
                              e.stopPropagation()
                              await setCharmAvailable({ variables: { id: charm.id, available: !charm.available } })
                              refetch()
                            }}
                          >
                            {charm.available ? 'Desactivar' : 'Activar'}
                          </button>
                        </div>
                      ))}
                      <div className="adm-charm-add"
                        onClick={() => { resetCharm(); setCharmForm(f => ({ ...f, categories: [cat.name] })); setAddingCharm(true) }}>
                        +
                      </div>
                    </div>
                  </div>
                )
              })}

              {categories.length === 0 && (
                <span style={{ fontSize: 13, color: '#9399a6' }}>
                  Crea una categoría primero y luego agrega charms.
                </span>
              )}

              {/* Charms sin categoría válida (categoría obsoleta o sin asignar) */}
              {(() => {
                const validCatNames = new Set(categories.map(c => c.name))
                const getCharmCats = (c) => c.categories?.length ? c.categories : (c.category ? [c.category] : [])
                const orphans = charms.filter(c => {
                  const cats = getCharmCats(c)
                  return !cats.some(cat => validCatNames.has(cat))
                })
                if (!orphans.length) return null
                return (
                  <div className="adm-charm-cat">
                    <div className="adm-charm-cat-header">
                      <span className="adm-charm-cat-name" style={{ color: '#e07a3f' }}>Sin categoría</span>
                      <span className="adm-charm-cat-count">{orphans.length} charms · categoría obsoleta</span>
                    </div>
                    <div className="adm-charm-items">
                      {orphans.map(charm => (
                        <div key={charm.id} className="adm-charm-item" onClick={() => startEditCharm(charm)}>
                          {charm.imageUrl
                            ? <img src={charm.imageUrl} alt={charm.name} className="adm-charm-img" />
                            : <span className="adm-charm-emoji">🐾</span>
                          }
                          <span className="adm-charm-name">{charm.name}</span>
                          <span className="adm-charm-status" style={{ color: '#e07a3f', background: '#fff3e0' }}>
                            {charm.category || 'sin cat.'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })()}
            </div>
          </div>

          {/* ── RIGHT COLUMN ────────────────────────────── */}
          <div className="adm-catalog-col">

            {/* Diseños */}
            <div className="adm-section">
              <div className="adm-section__header">
                <h3 className="adm-section__title">Diseños de trenzado</h3>
                <button className="adm-section__add" onClick={() => { setAddingDesign(v => !v); setDesignForm(emptyDesign); setEditingDesignId(null) }}>
                  {addingDesign ? '× Cancelar' : '+ Agregar'}
                </button>
              </div>

              {addingDesign && (
                <div className="adm-inline-form" style={{ flexWrap: 'wrap', gap: 14 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, flex: 1 }}>
                    <div className="adm-form-group">
                      <label className="adm-label">Nombre</label>
                      <input className="adm-input" value={designForm.name}
                        onChange={e => setDesignForm(f => ({ ...f, name: e.target.value }))} placeholder="ej. Trenza clásica" />
                    </div>
                    <div className="adm-form-group">
                      <label className="adm-label">Ángulo superior (deg)</label>
                      <input type="number" className="adm-input" value={designForm.degTop}
                        onChange={e => setDesignForm(f => ({ ...f, degTop: e.target.value }))} />
                    </div>
                    <div className="adm-form-group">
                      <label className="adm-label">Ángulo inferior (deg)</label>
                      <input type="number" className="adm-input" value={designForm.degBottom}
                        onChange={e => setDesignForm(f => ({ ...f, degBottom: e.target.value }))} />
                    </div>
                    <div className="adm-form-group">
                      <label className="adm-label">Orden</label>
                      <input type="number" className="adm-input" value={designForm.order}
                        onChange={e => setDesignForm(f => ({ ...f, order: e.target.value }))} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 16, alignItems: 'center', width: '100%' }}>
                    <button className="adm-btn adm-btn--md" onClick={saveDesign}>
                      {editingDesignId ? 'Actualizar' : 'Guardar diseño'}
                    </button>
                    <button className="adm-btn adm-btn--ghost" onClick={resetDesign}>Cancelar</button>
                  </div>
                </div>
              )}

              <div className="adm-design-list">
                {designs.map(design => (
                  <div key={design.id} className="adm-design-row">
                    <div className="adm-design-braid">
                      <div className="adm-design-braid__top" style={braidStyle(design.degTop,  '#c58fc9', '#7a3f7e')} />
                      <div className="adm-design-braid__bot" style={braidStyle(design.degBottom, '#c58fc9', '#7a3f7e')} />
                    </div>
                    <div>
                      <span className="adm-design-name">{design.name}</span>
                      <span className="adm-design-deg"> · {design.degTop}°</span>
                    </div>
                    <div className="adm-design-actions">
                      <button onClick={() => { setDesignForm(design); setEditingDesignId(design.id); setAddingDesign(true) }}>Editar</button>
                      <button onClick={async () => { if (confirm('¿Eliminar?')) { await deleteDesign({ variables: { id: design.id } }); refetch() } }}>Eliminar</button>
                    </div>
                  </div>
                ))}
                {designs.length === 0 && <span style={{ fontSize: 13, color: '#9399a6' }}>Agrega el primer diseño.</span>}
              </div>
            </div>

            {/* Precios */}
            <div className="adm-section">
              <h3 className="adm-section__title">Precios</h3>
              <div className="adm-pricing-rows">
                {[
                  { key: 'basePrice',   label: 'Collar base',  step: '0.01', currency: true },
                  { key: 'charmPrice',  label: 'Por charm',    step: '0.01', currency: true },
                  { key: 'letterPrice', label: 'Por letra',    step: '0.01', currency: true },
                ].map(f => (
                  <div key={f.key} className="adm-pricing-row">
                    <span className="adm-pricing-row__label">{f.label}</span>
                    <div className="adm-pricing-row__right">
                      <span className="adm-pricing-row__currency">$</span>
                      <input
                        type="number" step={f.step} className="adm-input adm-input--sm"
                        value={pricingForm[f.key] ?? ''}
                        onChange={e => setPricingForm(p => ({ ...p, [f.key]: e.target.value }))}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <span className="adm-pricing-hint">Se aplican al instante en el configurador público.</span>
            </div>

            {/* Límites */}
            <div className="adm-section">
              <h3 className="adm-section__title">Límites del collar</h3>
              <div className="adm-pricing-rows">
                {[
                  { key: 'maxCharms',  label: 'Máximo de charms' },
                  { key: 'maxLetters', label: 'Máximo de letras' },
                ].map(f => (
                  <div key={f.key} className="adm-pricing-row">
                    <span className="adm-pricing-row__label">{f.label}</span>
                    <input
                      type="number" className="adm-input adm-input--sm"
                      value={pricingForm[f.key] ?? ''}
                      onChange={e => setPricingForm(p => ({ ...p, [f.key]: e.target.value }))}
                    />
                  </div>
                ))}
              </div>
              <span className="adm-pricing-hint">Cámbialos y verás el efecto en el configurador.</span>
            </div>

            {/* WhatsApp */}
            <div className="adm-section">
              <h3 className="adm-section__title">WhatsApp</h3>
              <div className="adm-form-group">
                <label className="adm-label">Número de contacto</label>
                <input
                  type="tel" className="adm-input adm-input--wa"
                  value={pricingForm.whatsappNumber ?? ''}
                  onChange={e => setPricingForm(p => ({ ...p, whatsappNumber: e.target.value }))}
                  placeholder="+593992958177"
                />
              </div>
              <button className="adm-btn adm-btn--md" onClick={savePricing} style={{ alignSelf: 'flex-start' }}>
                Guardar todo
              </button>
            </div>

          </div>
        </div>
        </>}
      </AdminLayout>
    </AdminAuthGuard>
  )
}
