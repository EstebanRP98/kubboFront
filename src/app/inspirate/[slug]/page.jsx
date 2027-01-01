import { Store } from '@/app/Store'
import LibraryDesignView from '@/components/inspirate/LibraryDesignView'
import { fetchLibraryMeta, SITE_URL } from '@/lib/libraryServer'

// Vista previa al compartir (WhatsApp, Instagram…): título + foto servida por el propio sitio
// con una dirección estable (las URLs firmadas de S3 caducan en 1 h).
export async function generateMetadata({ params }) {
  const { slug } = await params
  const meta = await fetchLibraryMeta(slug)
  if (!meta) return { title: 'Inspírate con MyKubbo | MyKubbo' }
  const title = `${meta.title} · Inspírate con MyKubbo`
  const description = `Diseño de ${meta.creatorName}${meta.ambientName ? ` · ${meta.ambientName}` : ''}. Ábrelo y personalízalo con muebles MyKubbo.`
  const image = meta.coverUrl ? [{ url: `${SITE_URL}/inspirate/${slug}/foto`, alt: meta.title }] : []
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    openGraph: { title, description, images: image, type: 'article', url: `/inspirate/${slug}` },
    twitter: { card: 'summary_large_image', title, description, images: image.map(i => i.url) },
  }
}

export default async function LibraryDesignPage({ params }) {
  const { slug } = await params
  return (
    <Store>
      <LibraryDesignView slug={slug} />
    </Store>
  )
}
