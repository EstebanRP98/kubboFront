'use client'

// Planta del espacio vista desde arriba: piso, paredes numeradas y (opcional) su largo.
// La pared del fondo queda arriba, como la ve el cliente parado dentro del espacio.
export default function MuebleShapePlan({ space, showLengths = false, showNumbers = true, highlight = null, width = 240, height = 170 }) {
  if (!space) return null
  const pad = showLengths ? 34 : 16
  const { minX, maxX, minZ, maxZ } = space.bounds
  const spanX = Math.max(1, maxX - minX)
  const spanZ = Math.max(1, maxZ - minZ)
  const k = Math.min((width - pad * 2) / spanX, (height - pad * 2) / spanZ)
  const ox = (width - spanX * k) / 2 - minX * k
  const oz = (height - spanZ * k) / 2 - minZ * k
  const P = ([x, z]) => [ox + x * k, oz + z * k]

  const floorPts = space.floor.map(p => P(p).join(',')).join(' ')

  return (
    <svg className="mueble-plan" viewBox={`0 0 ${width} ${height}`} width="100%" role="img" aria-label="Planta del espacio">
      <polygon points={floorPts} className="mueble-plan__floor" />
      {space.walls.map(w => {
        const [x1, y1] = P(w.a)
        const [x2, y2] = P(w.b)
        const mx = (x1 + x2) / 2
        const my = (y1 + y2) / 2
        // etiqueta del número hacia adentro; el largo hacia afuera
        const inX = mx + w.n[0] * 14
        const inY = my + w.n[1] * 14
        const outX = mx - w.n[0] * 15
        const outY = my - w.n[1] * 15
        const active = highlight === w.index
        return (
          <g key={w.index}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} className={`mueble-plan__wall ${active ? 'active' : ''}`} />
            {showNumbers && (
              <text x={inX} y={inY} className="mueble-plan__num" textAnchor="middle" dominantBaseline="central">{w.index + 1}</text>
            )}
            {showLengths && (
              <text x={outX} y={outY} className="mueble-plan__len" textAnchor="middle" dominantBaseline="central">
                {Math.round(w.lengthCm)}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}
