'use client'

import React, { useState } from 'react'
import { useQuery, useMutation } from '@apollo/client'
import AdminLayout from '@/components/admin/AdminLayout'
import AdminAuthGuard from '@/components/admin/AdminAuthGuard'
import { GET_PENDING_ORDERS, GET_CONFIRMED_ORDERS, CONFIRM_ORDER, DELETE_DRAFT_ORDER } from '@/lib/adminQueries'
import { useAdminContext } from '@/lib/useAdminContext'

function timeLeft(expiresAt) {
  const diff = new Date(expiresAt) - Date.now()
  if (diff <= 0) return { text: 'Expirado', urgent: true, pct: 0 }
  const h   = Math.floor(diff / 3_600_000)
  const m   = Math.floor((diff % 3_600_000) / 60_000)
  const pct = Math.max(0, Math.min(100, diff / (72 * 3_600_000) * 100))
  return { text: `${h}h ${m}m`, urgent: diff < 6 * 3_600_000, pct }
}

function braidStyle(color, deg) {
  if (!color?.lightHex) return { background: '#cab9ed' }
  return { background: `repeating-linear-gradient(${deg}deg,${color.lightHex} 0 5px,${color.darkHex} 5px 10px)` }
}

// Human-readable description for a pending order, items in drag order
function orderDesc(order) {
  const sorted  = [...(order.items || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  const charms  = sorted.filter(i => i.type === 'charm')
  const letters = sorted.filter(i => i.type === 'letter').map(l => l.name).join('')
  return [
    order.collarColor?.name,
    order.size,
    charms.length  && `${charms.length} charm${charms.length > 1 ? 's' : ''}`,
    letters        && `"${letters}"`,
  ].filter(Boolean).join(' · ')
}

// Plain-text description used for confirmed order storage
function itemsDescText(items) {
  return [...(items || [])]
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((item, i) => {
      if (item.type === 'charm') return `${i + 1}. ${item.name} [charm]`
      const color = item.color ? `, ${item.color}` : ''
      return `${i + 1}. ${item.name} [letra${color}]`
    })
    .join(' · ') || '—'
}

// Rich JSX list of items with color swatches
function ItemsList({ items }) {
  const sorted = [...(items || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  if (!sorted.length) return <span style={{ color: '#9399a6', fontSize: 12 }}>—</span>
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 8px', alignItems: 'center' }}>
      {sorted.map((item, i) => (
        <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#686677' }}>
          {i > 0 && <span style={{ color: '#d0ccd8', marginRight: 2 }}>·</span>}
          <span style={{ color: '#9399a6', fontVariantNumeric: 'tabular-nums' }}>{i + 1}.</span>
          {item.type === 'charm'
            ? <>
                {item.imageUrl
                  ? <img src={item.imageUrl} alt={item.name} style={{ width: 16, height: 16, objectFit: 'contain', borderRadius: 3 }} />
                  : <span>🐾</span>
                }
                <span>{item.name}</span>
                <span style={{ color: '#b0adb8', fontSize: 11 }}>[charm]</span>
              </>
            : <>
                {item.color && (
                  <span style={{
                    display: 'inline-block', width: 12, height: 12, borderRadius: '50%',
                    background: item.color, border: '1.5px solid rgba(0,0,0,.12)', flexShrink: 0,
                  }} />
                )}
                <span style={{ fontWeight: 600, color: '#002169' }}>{item.name}</span>
                <span style={{ color: '#b0adb8', fontSize: 11 }}>[letra]</span>
              </>
          }
        </span>
      ))}
    </div>
  )
}

function BraidPreviewLarge({ collarColor, degTop, items }) {
  const sorted = [...(items || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  return (
    <div style={{ padding: '24px 24px 8px', background: '#f5f3fa', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <div style={{ width: '100%', borderRadius: 10, overflow: 'hidden' }}>
        <div style={{ height: 18, ...braidStyle(collarColor, degTop ?? 58) }} />
        <div style={{ height: 18, ...braidStyle(collarColor, -(degTop ?? 58)) }} />
      </div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', paddingTop: 2 }}>
        {sorted.map((it, i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0 }}>
            <div style={{ width: 2, height: 12, background: '#9399a6' }} />
            {it.type === 'letter'
              ? <div style={{
                  width: 32, height: 32, borderRadius: '50%',
                  background: it.color || '#894b8d',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#fff', fontSize: 15, fontWeight: 700,
                }}>{it.name}</div>
              : it.imageUrl
                ? <img src={it.imageUrl} alt={it.name} style={{ width: 34, height: 34, objectFit: 'contain' }} />
                : <span style={{ fontSize: '1.6rem' }}>🐾</span>
            }
          </div>
        ))}
      </div>
    </div>
  )
}

function SnapshotLightbox({ item, onClose }) {
  if (!item) return null
  return (
    <div className="adm-lightbox" onClick={onClose}>
      <div className="adm-lightbox__box" onClick={e => e.stopPropagation()}>
        <button className="adm-lightbox__close" onClick={onClose}>✕</button>
        {item.mode === 'braid'
          ? <BraidPreviewLarge collarColor={item.collarColor} degTop={item.degTop} items={item.items} />
          : <img src={item.url} alt={item.code} className="adm-lightbox__img" />
        }
        <div className="adm-lightbox__footer">
          <span className="adm-lightbox__code">{item.code}</span>
          {item.items && <ItemsList items={item.items} />}
        </div>
      </div>
    </div>
  )
}

export default function AdminPedidosPage() {
  const adminContext = useAdminContext()
  const [tab, setTab]       = useState('pending')
  const [notes, setNotes]   = useState({})
  const [success, setSuccess] = useState('')
  const [error, setError]     = useState('')
  const [lightbox, setLightbox] = useState(null)   // { url, code, desc }

  const { data: pendingData,   refetch: refetchPending   } = useQuery(GET_PENDING_ORDERS,   { context: adminContext })
  const { data: confirmedData, refetch: refetchConfirmed } = useQuery(GET_CONFIRMED_ORDERS, { context: adminContext })

  const [confirmOrder, { loading: confirming }] = useMutation(CONFIRM_ORDER,    { context: adminContext })
  const [deleteDraft]                           = useMutation(DELETE_DRAFT_ORDER, { context: adminContext })

  const pending   = pendingData?.adminPendingOrders   || []
  const confirmed = confirmedData?.adminConfirmedOrders || []

  const notify = (msg, isErr = false) => {
    if (isErr) { setError(msg); setTimeout(() => setError(''), 5000) }
    else        { setSuccess(msg); setTimeout(() => setSuccess(''), 4000) }
  }

  const handleConfirm = async (code) => {
    try {
      await confirmOrder({ variables: { code, adminNotes: notes[code] || '' } })
      notify(`Pedido ${code} confirmado.`)
      refetchPending(); refetchConfirmed()
    } catch (err) { notify(err.message, true) }
  }

  const handleDelete = async (code) => {
    if (!confirm(`¿Eliminar pedido ${code}?`)) return
    await deleteDraft({ variables: { code } })
    refetchPending()
  }

  return (
    <AdminAuthGuard>
      <AdminLayout>
        {/* Header */}
        <div>
          <h2 className="adm-page-title">Pedidos</h2>
          <p className="adm-page-subtitle">Los borradores expiran a las 72 horas de creados.</p>
        </div>

        {error   && <div className="adm-alert adm-alert--error">{error}</div>}
        {success && <div className="adm-alert adm-alert--success">{success}</div>}

        {/* Tabs */}
        <div className="adm-tabs">
          <button
            className={`adm-tab ${tab === 'pending'   ? 'adm-tab--active' : ''}`}
            onClick={() => setTab('pending')}
          >
            Pendientes · {pending.length}
          </button>
          <button
            className={`adm-tab ${tab === 'confirmed' ? 'adm-tab--active' : ''}`}
            onClick={() => setTab('confirmed')}
          >
            Confirmados · {confirmed.length}
          </button>
        </div>

        {/* ── Pending ── */}
        {tab === 'pending' && (
          pending.length === 0
            ? <div className="adm-empty">No hay pedidos pendientes. 🎉</div>
            : (
              <div className="adm-orders-list">
                {pending.map(order => {
                  const exp = timeLeft(order.expiresAt)
                  return (
                    <div key={order.id} className="adm-order-card">
                      {/* Mini collar preview */}
                      <div
                        className="adm-order-preview adm-order-preview--clickable"
                        title="Ver diseño ampliado"
                        onClick={() => setLightbox({
                          mode: 'braid',
                          code: order.code,
                          collarColor: order.collarColor,
                          degTop: 58,
                          items: order.items,
                        })}
                      >
                        <div className="adm-order-braid">
                          <div className="adm-order-braid__top" style={braidStyle(order.collarColor, 58)} />
                          <div className="adm-order-braid__bot" style={braidStyle(order.collarColor, -58)} />
                        </div>
                        <div className="adm-order-items-row">
                          {[...(order.items || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)).slice(0, 6).map((it, i) => (
                            <span key={i} className="adm-order-item">
                              {it.type === 'letter'
                                ? <span style={{ display:'inline-flex', alignItems:'center', justifyContent:'center', width:18, height:18, borderRadius:'50%', background: it.color || '#894b8d', color:'#fff', fontSize:10, fontWeight:700 }}>{it.name}</span>
                                : it.imageUrl
                                  ? <img src={it.imageUrl} alt={it.name} style={{ width:20, height:20, objectFit:'contain' }} />
                                  : '🐾'
                              }
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Snapshot */}
                      {order.snapshotImageUrl && (
                        <img
                          src={order.snapshotImageUrl}
                          alt="snapshot"
                          className="adm-order-snapshot adm-order-snapshot--clickable"
                          onClick={() => setLightbox({
                            url:   order.snapshotImageUrl,
                            code:  order.code,
                            items: order.items,
                          })}
                        />
                      )}

                      {/* Info */}
                      <div className="adm-order-info">
                        <span className="adm-order-code">{order.code}</span>
                        <span className="adm-order-desc">{orderDesc(order)}</span>
                        <ItemsList items={order.items} />
                        <span className="adm-order-date">
                          Creado {new Date(order.createdAt).toLocaleDateString('es-EC')}
                        </span>
                      </div>

                      {/* Expiry */}
                      <div className="adm-order-expiry">
                        <span className="adm-order-expiry__label">Expira en</span>
                        <span className={`adm-order-expiry__time ${exp.urgent ? 'adm-order-expiry__time--urgent' : ''}`}>
                          {exp.text}
                        </span>
                        <div className="adm-order-expiry__bar-bg">
                          <div
                            className={`adm-order-expiry__bar-fill ${exp.urgent ? 'adm-order-expiry__bar-fill--urgent' : ''}`}
                            style={{ width: `${exp.pct}%` }}
                          />
                        </div>
                      </div>

                      {/* Total */}
                      <span className="adm-order-total">${order.totalPrice?.toFixed(2)}</span>

                      {/* Notes + actions */}
                      <div className="adm-order-actions">
                        <input
                          className="adm-notes-input"
                          placeholder="Notas..."
                          value={notes[order.code] || ''}
                          onChange={e => setNotes(n => ({ ...n, [order.code]: e.target.value }))}
                        />
                        <button
                          className="adm-btn adm-btn--md adm-btn--success"
                          onClick={() => handleConfirm(order.code)}
                          disabled={confirming}
                        >
                          ✓ Confirmar
                        </button>
                        <button
                          className="adm-btn adm-btn--md adm-btn--danger"
                          onClick={() => handleDelete(order.code)}
                        >
                          🗑
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )
        )}

        {/* ── Confirmed ── */}
        {tab === 'confirmed' && (
          confirmed.length === 0
            ? <div className="adm-empty">No hay pedidos confirmados todavía.</div>
            : (
              <div className="adm-table-wrap">
                <div className="adm-table-header">
                  <span>Código</span>
                  <span>Orden del collar</span>
                  <span>Vista</span>
                  <span>Confirmado</span>
                  <span>Total</span>
                </div>
                {confirmed.map(order => {
                  const snap = order.collarSnapshot ? (() => { try { return JSON.parse(order.collarSnapshot) } catch { return null } })() : null
                  return (
                    <div key={order.id} className="adm-table-row">
                      <span className="adm-table-code">{order.code}</span>
                      <span className="adm-table-desc" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                        <span style={{ fontWeight: 600, color: '#002169', fontSize: 13 }}>
                          {[snap?.collarColor?.name, snap?.size].filter(Boolean).join(' · ') || '—'}
                        </span>
                        <ItemsList items={snap?.items} />
                      </span>
                      <span>
                        {order.snapshotImageUrl
                          ? <img
                              src={order.snapshotImageUrl}
                              alt="snapshot"
                              className="adm-order-snapshot adm-order-snapshot--clickable"
                              onClick={() => setLightbox({
                                url:   order.snapshotImageUrl,
                                code:  order.code,
                                items: snap?.items,
                              })}
                            />
                          : <span style={{ color: '#9399a6', fontSize: 13 }}>sin foto</span>
                        }
                      </span>
                      <span className="adm-table-date">
                        {new Date(order.confirmedAt).toLocaleDateString('es-EC')}
                      </span>
                      <span className="adm-table-total">${order.totalPrice?.toFixed(2)}</span>
                    </div>
                  )
                })}
              </div>
            )
        )}
        <SnapshotLightbox item={lightbox} onClose={() => setLightbox(null)} />
      </AdminLayout>
    </AdminAuthGuard>
  )
}
