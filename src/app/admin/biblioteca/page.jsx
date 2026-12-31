'use client'

// Admin · Biblioteca «Inspírate con MyKubbo» (VISION.md §43): publicados / ocultos, editar,
// elegir portada, ocultar y eliminar. Los diseños se crean desde /mueble con la sesión iniciada.

import React, { useState } from 'react'
import Link from 'next/link'
import { useQuery, useMutation } from '@apollo/client'
import AdminLayout from '@/components/admin/AdminLayout'
import AdminAuthGuard from '@/components/admin/AdminAuthGuard'
import {
  GET_ADMIN_LIBRARY, ADMIN_UPDATE_LIBRARY_DESIGN, ADMIN_SET_LIBRARY_STATUS, ADMIN_DELETE_LIBRARY_DESIGN,
} from '@/lib/libraryQueries'
import { piecesText } from '@/lib/libraryUtils'
import { useAdminContext } from '@/lib/useAdminContext'

const photoLabel = (p) => (p.kind === 'wall' ? `Pared ${p.wallIndex + 1}` : 'General')
const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('es-EC', { day: 'numeric', month: 'short', year: 'numeric' }) : '—')

function EditForm({ design, onSave, onCancel }) {
  const [form, setForm] = useState({
    title: design.title, creatorName: design.creatorName, creatorInstagram: design.creatorInstagram, coverKey: design.coverKey,
  })
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))
  return (
    <div className="adm-inline-form" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 14 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 14 }}>
        <div className="adm-form-group">
          <label className="adm-label">Título</label>
          <input className="adm-input" value={form.title} maxLength={60} onChange={set('title')} />
        </div>
        <div className="adm-form-group">
          <label className="adm-label">Creador</label>
          <input className="adm-input" value={form.creatorName} maxLength={40} onChange={set('creatorName')} />
        </div>
        <div className="adm-form-group">
          <label className="adm-label">Instagram (opcional)</label>
          <input className="adm-input" value={form.creatorInstagram} onChange={set('creatorInstagram')} placeholder="usuario" />
        </div>
      </div>
      {design.photos.length > 1 && (
        <div className="adm-form-group">
          <label className="adm-label">Foto principal</label>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {design.photos.map(p => (
              <button
                key={p.key}
                type="button"
                onClick={() => setForm(f => ({ ...f, coverKey: p.key }))}
                style={{
                  border: '2px solid', borderColor: form.coverKey === p.key ? '#894b8d' : 'transparent',
                  borderRadius: 12, padding: 3, background: '#f7f4f7', cursor: 'pointer', width: 112,
                }}
              >
                <img src={p.url} alt="" style={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'cover', borderRadius: 8, display: 'block' }} />
                <span style={{ fontSize: 12, color: '#686677' }}>{photoLabel(p)}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
        <button className="adm-btn adm-btn--md" onClick={() => onSave(form)}>Guardar cambios</button>
        <button className="adm-btn adm-btn--ghost" onClick={onCancel}>Cancelar</button>
      </div>
    </div>
  )
}

export default function AdminBibliotecaPage() {
  const adminContext = useAdminContext()
  const [tab, setTab] = useState('published')
  const [editing, setEditing] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const { data, loading, refetch } = useQuery(GET_ADMIN_LIBRARY, { context: adminContext, fetchPolicy: 'network-only' })
  const [updateDesign] = useMutation(ADMIN_UPDATE_LIBRARY_DESIGN, { context: adminContext })
  const [setStatus] = useMutation(ADMIN_SET_LIBRARY_STATUS, { context: adminContext })
  const [deleteDesign] = useMutation(ADMIN_DELETE_LIBRARY_DESIGN, { context: adminContext })

  const all = data?.adminLibraryDesigns || []
  const published = all.filter(d => d.status === 'published')
  const hidden = all.filter(d => d.status !== 'published')
  const list = tab === 'published' ? published : hidden

  const run = async (fn, okMsg) => {
    setError(''); setSuccess('')
    try {
      await fn()
      await refetch()
      setSuccess(okMsg)
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError(err.message)
    }
  }

  const save = (slug, form) => run(async () => {
    await updateDesign({ variables: { slug, input: form } })
    setEditing(null)
  }, 'Diseño actualizado')

  const toggle = (d) => run(
    () => setStatus({ variables: { slug: d.slug, status: d.status === 'published' ? 'pending' : 'published' } }),
    d.status === 'published' ? 'Diseño oculto: ya no se ve en el sitio' : 'Diseño publicado',
  )

  const remove = (d) => {
    if (!window.confirm(`¿Eliminar «${d.title}»? Se borran sus fotos y sus estadísticas. No se puede deshacer (para conservarlo, ocúltalo).`)) return
    run(() => deleteDesign({ variables: { slug: d.slug } }), 'Diseño eliminado')
  }

  return (
    <AdminAuthGuard>
      <AdminLayout>
        <div>
          <h2 className="adm-page-title">Biblioteca «Inspírate»</h2>
          <p className="adm-page-subtitle">
            Para agregar un diseño, arma un espacio en <Link href="/mueble">/mueble</Link> con esta sesión iniciada
            y en «Resumen» toca «Guardar en la biblioteca». La biblioteca nunca muestra precios.
          </p>
        </div>

        {error   && <div className="adm-alert adm-alert--error">{error}</div>}
        {success && <div className="adm-alert adm-alert--success">{success}</div>}

        <div className="adm-tabs">
          <button className={`adm-tab ${tab === 'published' ? 'adm-tab--active' : ''}`} onClick={() => setTab('published')}>
            Publicados · {published.length}
          </button>
          <button className={`adm-tab ${tab === 'hidden' ? 'adm-tab--active' : ''}`} onClick={() => setTab('hidden')}>
            Ocultos · {hidden.length}
          </button>
        </div>

        {loading && !data && <div className="adm-empty">Cargando…</div>}
        {data && list.length === 0 && (
          <div className="adm-empty">{tab === 'published' ? 'Aún no hay diseños publicados.' : 'No hay diseños ocultos.'}</div>
        )}

        <div className="adm-orders-list">
          {list.map(d => (
            <div key={d.slug} className="adm-section" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', alignItems: 'flex-start' }}>
                <div style={{ width: 180, aspectRatio: '4 / 3', borderRadius: 14, overflow: 'hidden', background: '#f3eaf7', flex: 'none' }}>
                  {d.coverUrl && <img src={d.coverUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                </div>
                <div style={{ flex: 1, minWidth: 220, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span className="adm-design-name" style={{ fontSize: 18 }}>{d.title}</span>
                  <span style={{ fontSize: 13, color: '#686677' }}>
                    {d.creatorName}{d.creatorInstagram ? ` · @${d.creatorInstagram}` : ''} · {d.ambientName || d.ambientKey}
                  </span>
                  <span style={{ fontSize: 13, color: '#686677' }}>{piecesText(d.pieces) || 'Sin muebles disponibles'}</span>
                  <span style={{ fontSize: 13, color: '#002169', fontWeight: 600 }}>
                    👁 {d.views} visitas · 🛠 {d.uses} usos
                  </span>
                  <span style={{ fontSize: 12, color: '#9399a6' }}>
                    {d.source === 'client' ? 'De un cliente' : 'Diseño propio'} · creado {fmtDate(d.createdAt)}
                  </span>
                </div>
                <div className="adm-design-actions" style={{ flexWrap: 'wrap' }}>
                  {d.status === 'published' && (
                    <button onClick={() => window.open(`/inspirate/${d.slug}`, '_blank', 'noopener')}>Ver</button>
                  )}
                  <button onClick={() => setEditing(editing === d.slug ? null : d.slug)}>Editar</button>
                  <button onClick={() => toggle(d)}>{d.status === 'published' ? 'Ocultar' : 'Publicar'}</button>
                  <button onClick={() => remove(d)}>Eliminar</button>
                </div>
              </div>
              {editing === d.slug && (
                <EditForm key={d.slug} design={d} onSave={form => save(d.slug, form)} onCancel={() => setEditing(null)} />
              )}
            </div>
          ))}
        </div>
      </AdminLayout>
    </AdminAuthGuard>
  )
}
