'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@apollo/client'
import { GET_DRAFT_MUEBLE_ORDER } from '@/lib/muebleQueries'
import { buildMuebleWALink } from '@/lib/muebleUtils'
import { ArrowIcon } from '@/components/mueble/MuebleIcons'

export default function MuebleSummaryView({ code, onBack }) {
  const router = useRouter()
  const handleBack = onBack ?? (() => router.push('/mueble'))

  const { data, loading, error } = useQuery(GET_DRAFT_MUEBLE_ORDER, {
    variables: { code },
    fetchPolicy: 'network-only',
  })

  if (loading) return (
    <div className="mueble-page">
      <div className="mueble-loading"><div className="mueble-loading__spinner" /><p>Cargando tu pedido...</p></div>
    </div>
  )

  if (error || !data?.draftMuebleOrder) return (
    <div className="mueble-page">
      <div className="mueble-loading">
        <p>Pedido no encontrado o expirado.</p>
        <button className="mueble-btn mueble-btn--outline" style={{ marginTop: 16 }} onClick={handleBack}>
          <ArrowIcon back /> Volver al configurador
        </button>
      </div>
    </div>
  )

  const order = data.draftMuebleOrder
  const waNumber = process.env.NEXT_PUBLIC_WA_NUMBER || '+593992958177'
  const waLink = buildMuebleWALink(order, waNumber)

  const counts = new Map()
  ;(order.items || []).forEach(i => counts.set(i.name, (counts.get(i.name) || 0) + 1))

  const expiresDate = new Date(order.expiresAt)
  const expiresStr = expiresDate.toLocaleDateString('es-EC', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })

  return (
    <div className="mueble-page">
      <div className="mueble-card">
        <div className="mueble-nav">
          <button className="mueble-nav__back" onClick={handleBack} aria-label="Volver"><ArrowIcon back /></button>
          <img className="mueble-nav__logo" src="/logo/logo1.png" alt="My Kubbo" />
          <span className="mueble-nav__step">{order.space ? 'Paso 5 de 5' : 'Paso 4 de 4'}</span>
        </div>

        <div className="mueble-step-body">
          <h3 className="mueble-step-title">{order.space ? 'Así quedaría en tu espacio' : 'Así quedaría en tu pared'}</h3>

          {order.snapshotImageUrl && (
            <img src={order.snapshotImageUrl} alt="Tu diseño" className="mueble-summary-snapshot" />
          )}
          {order.wallSnapshots?.length > 0 && (
            <div className="mueble-summary-walls">
              {order.wallSnapshots.map(ws => (
                <figure key={ws.wallIndex}>
                  <img src={ws.url} alt={`Pared ${ws.wallIndex + 1}`} />
                  <figcaption>Pared {ws.wallIndex + 1}</figcaption>
                </figure>
              ))}
            </div>
          )}

          <div className="mueble-panel-summary mueble-panel-summary--static">
            {order.space ? (
              <>
                <div className="mueble-summary-row"><span>Espacio</span><span>{order.space.ambient?.name} · {order.space.layout?.name}</span></div>
                <div className="mueble-summary-row"><span>Alto</span><span>{Math.round(order.space.heightCm)} cm</span></div>
                {(order.space.walls || []).map(w => (
                  <div key={w.index} className="mueble-summary-row">
                    <span>{w.label}</span><span>{Math.round(w.lengthCm)} cm · {w.finish?.name}</span>
                  </div>
                ))}
                <div className="mueble-summary-row"><span>Piso</span><span>{order.space.floorFinish?.name}</span></div>
              </>
            ) : (
              <>
                <div className="mueble-summary-row"><span>Pared</span><span>{order.wallType?.name} · {order.widthCm}×{order.heightCm} cm</span></div>
                <div className="mueble-summary-row"><span>Acabado</span><span>{order.wallFinish?.name}</span></div>
              </>
            )}
            <div className="mueble-summary-divider" />
            {[...counts.entries()].map(([name, n]) => {
              const price = order.items.find(i => i.name === name)?.price || 0
              return (
                <div key={name} className="mueble-summary-row">
                  <span>{n} {name}{n > 1 ? 's' : ''} × ${price}</span>
                  <span>${(n * price).toFixed(2)}</span>
                </div>
              )
            })}
            <div className="mueble-summary-divider" />
            <div className="mueble-summary-total">
              <span>Total</span>
              <span>${order.totalPrice?.toFixed(2)}</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <a href={waLink} target="_blank" rel="noopener noreferrer" className="mueble-btn mueble-btn--wa">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              Solicitar por WhatsApp
            </a>
            <p className="mueble-summary-code-note">
              Te abriremos el chat con tu diseño y el código <strong>{order.code}</strong>.<br />
              Guardamos tu borrador 72 horas.
            </p>
          </div>

          <div className="mueble-expires-note">⏱ Tu pedido expira el {expiresStr}</div>
        </div>
      </div>
    </div>
  )
}
