'use client'

import React from 'react'
import Link from 'next/link'
import { useQuery } from '@apollo/client'
import AdminLayout from '@/components/admin/AdminLayout'
import AdminAuthGuard from '@/components/admin/AdminAuthGuard'
import { GET_PENDING_ORDERS, GET_CONFIRMED_ORDERS } from '@/lib/adminQueries'
import { useAdminContext } from '@/lib/useAdminContext'

export default function AdminDashboardPage() {
  const adminContext = useAdminContext()
  const { data: pendingData }   = useQuery(GET_PENDING_ORDERS,   { context: adminContext })
  const { data: confirmedData } = useQuery(GET_CONFIRMED_ORDERS, { context: adminContext })

  const pending   = pendingData?.adminPendingOrders   || []
  const confirmed = confirmedData?.adminConfirmedOrders || []

  // Soonest expiry alert
  const soonest = pending.reduce((min, o) => {
    const diff = new Date(o.expiresAt) - Date.now()
    return (diff > 0 && diff < min) ? diff : min
  }, Infinity)
  const soonestH = soonest < Infinity ? Math.floor(soonest / 3_600_000) : null

  const totalRevenue = confirmed.reduce((s, o) => s + (o.totalPrice || 0), 0)

  return (
    <AdminAuthGuard>
      <AdminLayout>
        {/* Header */}
        <div>
          <h2 className="adm-page-title">
            Hola de nuevo 🐾
          </h2>
          <p className="adm-page-subtitle">Esto es lo que pasó con Arma tu Collar hoy.</p>
        </div>

        {/* Stats */}
        <div className="adm-stats-grid">
          <div className="adm-stat-card">
            <span className="adm-stat-card__label">Pedidos pendientes</span>
            <span className="adm-stat-card__number">{pending.length}</span>
            {soonestH !== null && (
              <span className="adm-stat-card__sub--alert">
                {soonestH === 0 ? 'Uno expira pronto' : `1 expira en ${soonestH} h`}
              </span>
            )}
            {soonestH === null && pending.length === 0 && (
              <span className="adm-stat-card__sub">Sin pedidos pendientes</span>
            )}
          </div>

          <div className="adm-stat-card">
            <span className="adm-stat-card__label">Confirmados en total</span>
            <span className="adm-stat-card__number">{confirmed.length}</span>
            <span className="adm-stat-card__sub">${totalRevenue.toFixed(2)} en total</span>
          </div>

          <div className="adm-stat-card">
            <span className="adm-stat-card__label">Promedio por pedido</span>
            <span className="adm-stat-card__number">
              ${confirmed.length ? (totalRevenue / confirmed.length).toFixed(2) : '0.00'}
            </span>
            <span className="adm-stat-card__sub">sobre {confirmed.length} confirmados</span>
          </div>
        </div>

        {/* Action cards */}
        <div className="adm-action-grid">
          <Link href="/admin/catalogo" className="adm-action-card">
            <div className="adm-action-card__icon">
              <div className="adm-action-braid">
                <div className="adm-action-braid__top" />
                <div className="adm-action-braid__bot" />
              </div>
            </div>
            <h3 className="adm-action-card__title">Catálogo</h3>
            <p className="adm-action-card__desc">Colores de tela, diseños de trenzado, charms y los tres precios.</p>
            <span className="adm-action-card__link">Administrar →</span>
          </Link>

          <Link href="/admin/pedidos" className="adm-action-card">
            <div className="adm-action-card__icon" style={{ fontSize: 24 }}>🛍</div>
            <h3 className="adm-action-card__title">Pedidos</h3>
            <p className="adm-action-card__desc">Borradores pendientes con su cuenta regresiva y pedidos confirmados.</p>
            <span className="adm-action-card__link">Ver pedidos →</span>
          </Link>
        </div>
      </AdminLayout>
    </AdminAuthGuard>
  )
}
