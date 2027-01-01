import { fetchLibraryMeta } from '@/lib/libraryServer'

// Foto principal de un diseño con dirección estable, para las vistas previas al compartir.
export const dynamic = 'force-dynamic'

export async function GET(_req, { params }) {
  const { slug } = await params
  const meta = await fetchLibraryMeta(slug)
  if (!meta?.coverUrl) return new Response('No encontrado', { status: 404 })
  try {
    const img = await fetch(meta.coverUrl, { cache: 'no-store' })
    if (!img.ok) return new Response('No encontrado', { status: 404 })
    return new Response(img.body, {
      headers: {
        'content-type': img.headers.get('content-type') || 'image/jpeg',
        'cache-control': 'public, max-age=3600, s-maxage=86400',
      },
    })
  } catch {
    return new Response('No disponible', { status: 502 })
  }
}
