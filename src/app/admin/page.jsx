'use client'

import React, { useState, useEffect } from 'react'
import { useMutation } from '@apollo/client'
import { useRouter } from 'next/navigation'
import { ADMIN_LOGIN } from '@/lib/adminQueries'

export default function AdminLoginPage() {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')

  const [login, { loading }] = useMutation(ADMIN_LOGIN)

  useEffect(() => {
    if (typeof window !== 'undefined' && localStorage.getItem('adminToken')) {
      router.replace('/admin/dashboard')
    }
  }, [router])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const { data } = await login({ variables: { username, password } })
      localStorage.setItem('adminToken', data.adminLogin.token)
      router.push('/admin/dashboard')
    } catch (err) {
      setError(err.message || 'Error al iniciar sesión')
    }
  }

  return (
    <div className="adm-login">
      {/* Left — gradient panel */}
      <div className="adm-login__left">
        <span className="adm-login__brand">MyKubbo</span>

        <div className="adm-login__center">
          <div className="adm-login__braid">
            <div className="adm-login__braid-top" />
            <div className="adm-login__braid-bot" />
          </div>
          <h2 className="adm-login__title">Panel de<br />Arma tu Collar</h2>
          <p className="adm-login__desc">Catálogo, precios y pedidos pendientes en un solo lugar.</p>
        </div>

        <span className="adm-login__note">Acceso solo para el equipo</span>
      </div>

      {/* Right — form */}
      <div className="adm-login__right">
        <h3 className="adm-login__form-title">Iniciar sesión</h3>

        {error && <div className="adm-alert adm-alert--error">{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div className="adm-form-group">
            <label className="adm-label">Usuario</label>
            <input
              type="text"
              className="adm-input"
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
              autoComplete="username"
            />
          </div>
          <div className="adm-form-group">
            <label className="adm-label">Contraseña</label>
            <input
              type="password"
              className="adm-input"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>
          <button type="submit" className="adm-btn adm-btn--lg" disabled={loading}>
            {loading ? 'Ingresando...' : 'Entrar'}
          </button>
        </form>

        <span className="adm-login__hint">¿Olvidaste la contraseña? Escríbele a soporte.</span>
      </div>
    </div>
  )
}
