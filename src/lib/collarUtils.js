/**
 * Build the WhatsApp order message and link
 */
export function buildCollarWALink(order, waNumber) {
  const { code, collarColor, collarDesign, size, items, totalPrice } = order

  const charms = items.filter(i => i.type === 'charm').map(i => i.name).join(', ') || 'Sin charms'
  const letters = items.filter(i => i.type === 'letter').map(i => i.name).join('') || 'Sin nombre'

  const msg = [
    `🐾 *Pedido MyKubbo Collar* — Código: *${code}*`,
    ``,
    `🎨 Color: ${collarColor?.name || '-'}`,
    `🪢 Diseño: ${collarDesign?.name || '-'}`,
    `📏 Talla: ${size}`,
    `🦴 Charms: ${charms}`,
    `🔤 Letras: ${letters}`,
    ``,
    `💰 Total: $${totalPrice?.toFixed(2)} USD`,
    ``,
    `Para confirmar el pedido envíe el comprobante del 50% de anticipo ($${(totalPrice / 2).toFixed(2)} USD).`,
  ].join('\n')

  return `https://wa.me/${waNumber.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`
}

/**
 * Upload a canvas snapshot to S3 via presigned URL
 * Returns the public URL or empty string on failure
 */
export async function uploadSnapshot(canvasEl, code, apolloClient, getUploadUrlMutation) {
  try {
    const blob = await new Promise(resolve => canvasEl.toBlob(resolve, 'image/png'))
    if (!blob) return ''

    const filename = `drafts/snapshots/${code}.png`
    const { data } = await apolloClient.mutate({
      mutation: getUploadUrlMutation,
      variables: { filename, contentType: 'image/png' },
    })
    const { uploadUrl, publicUrl } = data.getUploadUrl

    await fetch(uploadUrl, {
      method: 'PUT',
      body: blob,
      headers: { 'Content-Type': 'image/png' },
    })

    return publicUrl
  } catch {
    return ''
  }
}

/** Calculate collar price from config and selection */
export function calcPrice(pricing, charmCount, letterCount) {
  if (!pricing) return 0
  return pricing.basePrice
    + charmCount * pricing.charmPrice
    + letterCount * pricing.letterPrice
}

/** Default letter bead colors (auto-cycle when no custom color set) */
export const BEAD_COLORS = [
  '#e2574c', '#ffbe17', '#4fa3a5', '#894b8d', '#3a7bd5', '#e07a3f',
]

/** Full palette available for custom letter bead color selection */
export const LETTER_PALETTE = [
  '#e2574c', '#e07a3f', '#f5c84a', '#5ab552',
  '#4fa3a5', '#3a7bd5', '#894b8d', '#d63c8a',
  '#c0392b', '#16a085', '#8e44ad', '#002169',
]

export function beadColor(letter, index) {
  const idx = index % BEAD_COLORS.length
  return BEAD_COLORS[idx]
}

/** Build repeating-linear-gradient for braid preview */
export function braidGradient(color, design) {
  if (!color || !design) return '#cab9ed'
  const { lightHex, darkHex } = color
  const { degTop } = design
  return `repeating-linear-gradient(
    ${degTop}deg,
    ${lightHex} 0px, ${lightHex} 4px,
    ${darkHex} 4px, ${darkHex} 8px
  )`
}
