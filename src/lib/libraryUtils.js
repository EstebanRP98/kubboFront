'use client'

// Utilidades de la biblioteca «Inspírate con MyKubbo» (VISION.md §39–§40).

/** Id aleatorio del navegador: el servidor cuenta una visita/uso por diseño, navegador y día. */
export function getDeviceId() {
  try {
    let id = localStorage.getItem('kubboDeviceId')
    if (!id) {
      id = (crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`).replace(/[^A-Za-z0-9_-]/g, '')
      localStorage.setItem('kubboDeviceId', id)
    }
    return id
  } catch {
    return ''
  }
}

/** ¿Hay una sesión de admin vigente en este navegador? (solo para mostrar opciones; el servidor valida). */
export function hasAdminSession() {
  try {
    const t = localStorage.getItem('adminToken')
    if (!t) return false
    const payload = JSON.parse(atob(t.split('.')[1]))
    return !payload.exp || payload.exp * 1000 > Date.now()
  } catch {
    return false
  }
}

export function adminContext() {
  try {
    const t = localStorage.getItem('adminToken')
    return t ? { headers: { authorization: `Bearer ${t}` } } : {}
  } catch {
    return {}
  }
}

export const libraryUrl = (slug) => `/inspirate/${slug}`

/** "2 Torre Medium · 1 Repisa circular" */
export function piecesText(pieces) {
  return (pieces || []).map(p => `${p.count} ${p.name}`).join(' · ')
}
