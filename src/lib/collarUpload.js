// BIZ-56: subida pública de la foto del borrador de /collar.
// El backend (kubboback) expone POST /collar/upload-url, que devuelve un POST prefirmado de S3
// limitado a image/jpeg, png o webp, máximo 5 MB, prefijo drafts/collar/ y 5 minutos de validez.

const GRAPHQL_URL = process.env.NEXT_PUBLIC_GRAPHQL_URL || 'https://px9avjzacw.us-east-1.awsapprunner.com/graphql'

// La ruta REST vive en el mismo servidor que /graphql
export const collarUploadUrlEndpoint = () => `${GRAPHQL_URL.replace(/\/graphql\/?$/, '')}/collar/upload-url`

/**
 * Sube la foto del borrador y devuelve su clave S3, o '' si no se pudo (la foto es opcional).
 */
export async function uploadCollarDraftSnapshot(blob) {
  try {
    const contentType = blob.type || 'image/png'
    const res = await fetch(collarUploadUrlEndpoint(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contentType }),
    })
    if (!res.ok) return ''
    const { url, fields, key } = await res.json()
    if (!url || !fields || !key) return ''

    const form = new FormData()
    Object.entries(fields).forEach(([name, value]) => form.append(name, value))
    form.append('file', blob) // el archivo va al final
    const upload = await fetch(url, { method: 'POST', body: form })
    return upload.ok ? key : ''
  } catch {
    return ''
  }
}
