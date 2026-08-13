'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export default function AdminAuthGuard({ children }) {
  const router = useRouter()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('adminToken')
    if (!token) {
      router.replace('/admin')
    } else {
      setReady(true)
    }
  }, [router])

  if (!ready) return null
  return children
}
