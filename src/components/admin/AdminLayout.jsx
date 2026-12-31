'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'

const NAV = [
  { href: '/admin/dashboard', label: 'Inicio' },
  { href: '/admin/catalogo',  label: 'Catálogo' },
  { href: '/admin/pedidos',   label: 'Pedidos' },
  { href: '/admin/biblioteca', label: 'Biblioteca' },
]

export default function AdminLayout({ children }) {
  const pathname = usePathname()
  const router   = useRouter()

  const logout = () => {
    localStorage.removeItem('adminToken')
    router.push('/admin')
  }

  const username = typeof window !== 'undefined'
    ? (() => { try { const t = localStorage.getItem('adminToken'); if (!t) return 'admin'; const p = JSON.parse(atob(t.split('.')[1])); return p.username || 'admin' } catch { return 'admin' } })()
    : 'admin'

  return (
    <div className="adm-wrap">
      <aside className="adm-sidebar">
        <span className="adm-sidebar__logo">MyKubbo</span>

        <nav className="adm-sidebar__nav">
          {NAV.map(link => (
            <Link
              key={link.href}
              href={link.href}
              className={`adm-nav-item ${pathname === link.href ? 'adm-nav-item--active' : ''}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="adm-sidebar__footer">
          Sesión: {username}<br />
          <button className="adm-sidebar__logout" onClick={logout}>Salir</button>
        </div>
      </aside>

      <main className="adm-main">
        {children}
      </main>
    </div>
  )
}
