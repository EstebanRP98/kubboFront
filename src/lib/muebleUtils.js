/**
 * Build the WhatsApp order message and link
 */
export function buildMuebleWALink(order, waNumber) {
  const { code, wallType, wallFinish, widthCm, heightCm, items, totalPrice } = order

  const counts = {}
  ;(items || []).forEach(i => { counts[i.name] = (counts[i.name] || 0) + 1 })
  const piezas = Object.entries(counts).map(([name, n]) => `${n}x ${name}`).join(', ') || 'Sin muebles'

  const msg = [
    `🐾 *Pedido MyKubbo Mueble* — Código: *${code}*`,
    ``,
    `🧱 Pared: ${wallType?.name || '-'} · ${widthCm}×${heightCm} cm`,
    `🎨 Acabado: ${wallFinish?.name || '-'}`,
    `🪵 Muebles: ${piezas}`,
    ``,
    `💰 Total: $${totalPrice?.toFixed(2)} USD`,
    ``,
    `Para confirmar el pedido envíe el comprobante del 50% de anticipo ($${(totalPrice / 2).toFixed(2)} USD).`,
  ].join('\n')

  return `https://wa.me/${waNumber.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`
}

/** Sum of placed item prices — sin cargo base (ver VISION.md §17) */
export function calcMueblePrice(items) {
  return (items || []).reduce((sum, i) => sum + (i.price || 0), 0)
}

/** Fallback texture bundled locally, usado si el admin aún no subió una textura real */
export const FALLBACK_BRICK_TEXTURE = '/textures/brick.svg'
