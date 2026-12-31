// Consultas a la biblioteca desde el servidor de Next (metadatos y foto de vista previa).
const GRAPHQL_URL = process.env.NEXT_PUBLIC_GRAPHQL_URL || 'https://px9avjzacw.us-east-1.awsapprunner.com/graphql'
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.mykubbo.com'

/** { title, creatorName, ambientName, coverUrl } o null. Nunca lanza error. */
export async function fetchLibraryMeta(slug) {
  try {
    const res = await fetch(GRAPHQL_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        query: 'query($slug: String!) { libraryDesign(slug: $slug) { title creatorName ambientName coverUrl } }',
        variables: { slug },
      }),
      cache: 'no-store',
    })
    const json = await res.json()
    return json?.data?.libraryDesign || null
  } catch {
    return null
  }
}
