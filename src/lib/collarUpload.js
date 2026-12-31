// BIZ-56: subida pública de la foto del borrador de /collar.
// El backend (kubboback) expone POST /collar/upload-url, que devuelve una URL PUT prefirmada de S3
// con Content-Type y Content-Length firmados: solo image/jpeg, png o webp, máximo 5 MB,
// prefijo drafts/collar/ y 5 minutos de validez.

const GRAPHQL_URL = process.env.NEXT_PUBLIC_GRAPHQL_URL || 'https://px9avjzacw.us-east-1.awsapprunner.com/graphql'
const MAX_BYTES = 5 * 1024 * 1024

// La ruta REST vive en el mismo servidor que /graphql
export const collarUploadUrlEndpoint = () => `${GRAPHQL_URL.replace(/\/graphql\/?$/, '')}/collar/upload-url`

/**
 * Sube la foto del borrador y devuelve su clave S3, o '' si no se pudo (la foto es opcional).
 */
export async function uploadCollarDraftSnapshot(blob) {
  try {
    if (typeof Blob === 'undefined' || !(blob instanceof Blob)) return ''
    const contentType = blob.type || 'image/png'
    const contentLength = blob.size
    if (contentLength <= 0 || contentLength > MAX_BYTES) return ''

    const res = await fetch(collarUploadUrlEndpoint(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contentType, contentLength }),
    })
    if (!res.ok) return ''
    const { url, key } = await res.json()
    if (!url || !key) return ''

    // El Blob es inmutable: se envía el mismo archivo cuyo tamaño se firmó.
    // El navegador calcula y envía Content-Length a partir del body; no deja definirlo manualmente.
    const upload = await fetch(url, {
      method: 'PUT',
      headers: { 'Content-Type': contentType },
      body: blob,
    })
    return upload.ok ? key : ''
  } catch {
    return ''
  }
}
