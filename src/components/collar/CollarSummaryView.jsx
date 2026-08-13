'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@apollo/client'
import { GET_DRAFT_ORDER, GET_COLLAR_PRICING } from '@/lib/collarQueries'
import { buildCollarWALink } from '@/lib/collarUtils'

const BEAD_COLORS = ['#e2574c','#ffbe17','#4fa3a5','#894b8d','#3a7bd5','#e07a3f']

function braidStyle(color, deg) {
  if (!color) return { background: '#cab9ed' }
  return { background: `repeating-linear-gradient(${deg}deg, ${color.lightHex} 0px, ${color.lightHex} 5px, ${color.darkHex} 5px, ${color.darkHex} 10px)` }
}

export default function CollarSummaryView({ code, onBack }) {
  const router = useRouter()
  const handleBack = onBack ?? (() => router.push('/collar'))

  const { data, loading, error } = useQuery(GET_DRAFT_ORDER, {
    variables: { code },
    fetchPolicy: 'network-only',
  })
  const { data: pricingData } = useQuery(GET_COLLAR_PRICING)

  if (loading) return (
    <div className="collar-page">
      <div className="collar-loading">
        <div className="collar-loading__spinner" />
        <p>Cargando tu pedido...</p>
      </div>
    </div>
  )

  if (error || !data?.draftOrder) return (
    <div className="collar-page">
      <div className="collar-loading">
        <p>Pedido no encontrado o expirado.</p>
        <button className="collar-btn collar-btn--outline" style={{ marginTop: 16 }} onClick={handleBack}>
          ← Volver al configurador
        </button>
      </div>
    </div>
  )

  const order      = data.draftOrder
  const pricing    = pricingData?.collarPricing
  const waNumber   = pricing?.whatsappNumber || process.env.NEXT_PUBLIC_WA_NUMBER || '+593992958177'
  const waLink     = buildCollarWALink(order, waNumber)

  const colorObj   = order.collarColor
  const designObj  = order.collarDesign

  // All items sorted by their saved order — preserves the drag-and-drop arrangement from step 1
  const allItemsSorted = [...(order.items || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))

  const charmItems  = allItemsSorted.filter(i => i.type === 'charm')
  const letterItems = allItemsSorted.filter(i => i.type === 'letter')
  const nameShown   = letterItems.map(l => l.name).join('') || '—'
  const charmNames  = charmItems.map(c => c.name).join(', ') || '—'

  const totalPrice  = order.totalPrice ?? 0
  const charmCount  = charmItems.length
  const letterCount = letterItems.length
  const basePrice   = pricing?.basePrice ?? 4
  const charmPrice  = pricing?.charmPrice ?? 1
  const letterPrice = pricing?.letterPrice ?? 0.5

  const expiresDate = new Date(order.expiresAt)
  const expiresStr  = expiresDate.toLocaleDateString('es-EC', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })

  const SIZE_FULL = { S: 'S (18–24 cm)', M: 'M (25–34 cm)', L: 'L (35–44 cm)' }

  return (
    <div className="collar-page">
      <div className="collar-card">
        {/* nav */}
        <div className="collar-nav">
          <button className="collar-nav__back" onClick={handleBack}>←</button>
          <span className="collar-nav__logo">MyKubbo</span>
          <span className="collar-nav__step">Paso 2 de 2</span>
        </div>

        <div className="collar-summary-body">
          <h2 className="collar-summary-title">Tu collar quedó así</h2>

          {/* preview — items in the exact order the user arranged them */}
          <div className="collar-summary-preview">
            <div className="collar-band collar-band--summary" style={{ width: '100%' }}>
              <div className="collar-band__top" style={braidStyle(colorObj, designObj?.degTop ?? 58)} />
              <div className="collar-band__bot" style={braidStyle(colorObj, -(designObj?.degTop ?? 58))} />
            </div>
            <div style={{ display: 'flex', gap: 6, paddingTop: 3, flexWrap: 'wrap', justifyContent: 'center' }}>
              {allItemsSorted.map((item, idx) => {
                if (item.type === 'charm') {
                  return (
                    <div key={idx} className="collar-item-wrap">
                      <div className="collar-item-ring" />
                      <div className="collar-item-hang">
                        {item.imageUrl
                          ? <img src={item.imageUrl} alt={item.name} style={{ width: 30, height: 30, objectFit: 'contain' }} />
                          : <span style={{ fontSize: '1.3rem' }}>🐾</span>
                        }
                      </div>
                    </div>
                  )
                }
                // letter — use stored color, fall back to auto-cycle
                const letterIdx = parseInt(item.key?.split('-')[1] ?? String(idx))
                const beadBg = item.color || BEAD_COLORS[letterIdx % BEAD_COLORS.length]
                return (
                  <div key={idx} className="collar-item-wrap">
                    <div className="collar-item-ring" />
                    <div className="collar-item-hang">
                      <div className="collar-bead-outer" style={{ background: beadBg }}>
                        <span className="collar-bead-char">{item.name}</span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* details */}
          <div className="collar-summary-details">
            <div className="collar-summary-row">
              <span className="collar-summary-row__label">Color de tela</span>
              <span className="collar-summary-row__value">{colorObj?.name || '—'}</span>
            </div>
            <div className="collar-summary-row">
              <span className="collar-summary-row__label">Talla</span>
              <span className="collar-summary-row__value">{SIZE_FULL[order.size] || order.size}</span>
            </div>
            <div className="collar-summary-row">
              <span className="collar-summary-row__label">Charms</span>
              <span className="collar-summary-row__value">{charmNames}</span>
            </div>
            <div className="collar-summary-row">
              <span className="collar-summary-row__label">Nombre</span>
              <span className="collar-summary-row__value">{nameShown}</span>
            </div>
          </div>

          {/* price box */}
          <div className="collar-summary-price-box">
            <div className="collar-price-row">
              <span>Collar base</span><span>${basePrice.toFixed(2)}</span>
            </div>
            <div className="collar-price-row">
              <span>Charms × {charmCount} · ${charmPrice.toFixed(2)}</span>
              <span>${(charmCount * charmPrice).toFixed(2)}</span>
            </div>
            <div className="collar-price-row">
              <span>Letras × {letterCount} · ${letterPrice.toFixed(2)}</span>
              <span>${(letterCount * letterPrice).toFixed(2)}</span>
            </div>
            <div className="collar-price-divider" />
            <div className="collar-price-total">
              <span className="collar-price-total__label">Total</span>
              <span className="collar-price-total__amount">${totalPrice.toFixed(2)}</span>
            </div>
          </div>

          {/* CTA */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <a href={waLink} target="_blank" rel="noopener noreferrer" className="collar-btn collar-btn--wa"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, textDecoration: 'none' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              Solicitar por WhatsApp
            </a>
            <p className="collar-summary-code-note">
              Te abriremos el chat con tu diseño y el código <strong>{order.code}</strong>.<br />
              Guardamos tu borrador 72 horas.
            </p>
          </div>

          <div className="collar-expires-note">
            ⏱ Tu pedido expira el {expiresStr}
          </div>
        </div>
      </div>
    </div>
  )
}
