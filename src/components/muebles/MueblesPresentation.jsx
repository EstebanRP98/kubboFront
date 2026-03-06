import React from 'react'

const SCENES = [
  {
    id: 'design',
    tag: 'Diseño que convive',
    emoji: '🪵',
    title: 'No arruina tu sala.\nLa completa.',
    desc: 'Cada pieza está pensada para verse bien en tu hogar antes de ser un mueble para tu gato. Líneas limpias, acabados elegantes, materiales que combinan con tu decoración.',
    variant: 'dark',
    reverse: false,
  },
  {
    id: 'instinct',
    tag: 'Hecho para ellos',
    emoji: '🐱',
    title: 'Su instinto,\ntu tranquilidad.',
    desc: 'Los gatos necesitan escalar, rascar y observar. Dales el espacio que necesitan y deja de preocuparte por tus muebles. Todos ganan.',
    variant: 'mid',
    reverse: true,
  },
  {
    id: 'quality',
    tag: 'Para el largo plazo',
    emoji: '✨',
    title: 'Una inversión\nque dura.',
    desc: 'Materiales de primera: MDF de alta densidad, sisal 100% natural, herrajes de acero. Muebles que resisten el tiempo y a los gatos más activos.',
    variant: 'light',
    reverse: false,
  },
]

export const MueblesPresentation = () => {
  return (
    <div className="muebles-presentation">
      {SCENES.map((scene) => (
        <div
          key={scene.id}
          className={`muebles-scene muebles-scene--${scene.variant} ${scene.reverse ? 'muebles-scene--reverse' : ''}`}
        >
          {/* Visual */}
          <div
            className="muebles-scene__visual"
            data-aos={scene.reverse ? 'fade-left' : 'fade-right'}
            data-aos-duration="800"
          >
            <span style={{ fontSize: 'clamp(6rem, 14vw, 12rem)' }}>{scene.emoji}</span>
          </div>

          {/* Texto */}
          <div
            className="muebles-scene__text"
            data-aos="fade-up"
            data-aos-delay="150"
            data-aos-duration="700"
          >
            <span className="muebles-scene__tag">{scene.tag}</span>
            <h2 className="muebles-scene__title">
              {scene.title.split('\n').map((line, i) => (
                <React.Fragment key={i}>{line}<br /></React.Fragment>
              ))}
            </h2>
            <p className="muebles-scene__desc">{scene.desc}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
