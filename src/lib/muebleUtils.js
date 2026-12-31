import { SHAPE_LABELS } from '@/lib/muebleGeometry'

/**
 * Build the WhatsApp order message and link.
 * Pedidos nuevos traen `space` (VISION.md Parte 3, §32); los viejos de una pared usan el formato anterior.
 */
export function buildMuebleWALink(order, waNumber) {
  const { code, wallType, wallFinish, widthCm, heightCm, items, totalPrice, space } = order

  const piezas = groupItems(items).map(g => `${g.count}x ${g.label}`).join(', ') || 'Sin muebles'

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

// ── Colores por parte (VISION.md Parte 4) ─────────────────────────
// En el configurador un ítem guarda `colors` como mapa { parte: nombreDelColor }; en el pedido
// el servidor lo devuelve como lista [{ part, label, name, hex }].

/** Colores de fábrica de un diseño: la primera opción de cada parte. */
export function defaultItemColors(design) {
  const out = {}
  ;(design?.colorParts || []).forEach(p => { if (p.options?.length) out[p.key] = p.options[0].name })
  return out
}

/** Lista [{ part, label, name, hex }] de un ítem del configurador según su diseño. */
export function itemColorList(item, design) {
  return (design?.colorParts || []).filter(p => p.options?.length).map(p => {
    const opt = p.options.find(o => o.name === item?.colors?.[p.key]) || p.options[0]
    return { part: p.key, label: p.label, name: opt.name, hex: opt.hex }
  })
}

/** "Madera: Natural, Fieltro: Gris" */
export function colorsText(colors) {
  return (colors || []).map(c => `${c.label}: ${c.name}`).join(', ')
}

/**
 * Agrupa muebles iguales (mismo nombre y mismos colores) para resúmenes y WhatsApp.
 * `getColors(item)` devuelve la lista de colores del ítem (por defecto `item.colors`).
 */
export function groupItems(items, getColors = (i) => i.colors) {
  const groups = new Map()
  ;(items || []).forEach(i => {
    const colors = Array.isArray(getColors(i)) ? getColors(i) : []
    const text = colorsText(colors)
    const key = `${i.name}|${text}`
    const g = groups.get(key) || { key, name: i.name, colors, colorsText: text, price: i.price || 0, count: 0 }
    g.count++
    groups.set(key, g)
  })
  return [...groups.values()].map(g => ({ ...g, label: g.colorsText ? `${g.name} (${g.colorsText})` : g.name }))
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
