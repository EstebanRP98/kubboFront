import { SHAPE_LABELS } from '@/lib/muebleGeometry'

/**
 * Build the WhatsApp order message and link.
 * Pedidos nuevos traen `space` (VISION.md Parte 3, §32); los viejos de una pared usan el formato anterior.
 */
export function buildMuebleWALink(order, waNumber) {
  const { code, wallType, wallFinish, widthCm, heightCm, items, totalPrice, space } = order

  const counts = {}
  ;(items || []).forEach(i => { counts[i.name] = (counts[i.name] || 0) + 1 })
  const piezas = Object.entries(counts).map(([name, n]) => `${n}x ${name}`).join(', ') || 'Sin muebles'

  const spaceLines = space
    ? [
        `🏠 ${space.ambient?.name || '-'} · ${space.layout?.name || SHAPE_LABELS[space.layout?.shape] || '-'} · alto ${Math.round(space.heightCm)} cm`,
        `🧱 Paredes: ${(space.walls || []).map(w => `P${w.index + 1} ${Math.round(w.lengthCm)} cm (${w.finish?.name || '-'})`).join(' · ')}`,
        `🟫 Piso: ${space.floorFinish?.name || '-'}`,
      ]
    : [
        `🧱 Pared: ${wallType?.name || '-'} · ${widthCm}×${heightCm} cm`,
        `🎨 Acabado: ${wallFinish?.name || '-'}`,
      ]

  const msg = [
    `🐾 *Pedido MyKubbo Mueble* — Código: *${code}*`,
    ``,
    ...spaceLines,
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

// Texturas de respaldo por key de acabado (se usan mientras el admin no suba una imagen real)
const FALLBACK_TEXTURES = {
  ladrillo: '/textures/brick.svg',
  cerca_madera: '/textures/fence.svg',
  madera_clara: '/textures/wood.svg',
  cesped: '/textures/grass.svg',
  deck: '/textures/deck.svg',
}

/** URL de la textura de un acabado (pared o piso) con respaldo local. */
export function finishTextureUrl(finish) {
  if (!finish || finish.kind !== 'texture') return null
  return finish.textureUrl || FALLBACK_TEXTURES[finish.key] || FALLBACK_BRICK_TEXTURE
}

/** ¿El acabado o mueble sirve para este ambiente? (interior / exterior / both) */
export function scopeFits(scope, outdoor) {
  const s = scope || 'both'
  return s === 'both' || (outdoor ? s === 'exterior' : s === 'interior')
}
