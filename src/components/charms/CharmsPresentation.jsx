'use client'

import React from 'react'

const SCENES = [
  {
    id: 'park',
    tag: 'En el parque',
    emoji: '🐕🌳',
    title: 'Cada paseo,\nuna declaración.',
    desc: 'Tu perro ya lo tiene todo: la energía, la actitud... y ahora el accesorio perfecto para lucirlo.',
    className: 'charms-scene--park',
  },
  {
    id: 'home',
    tag: 'En casa',
    emoji: '🐱✨',
    title: 'El charm que\nlos delata.',
    desc: 'Tu gato siempre ha sabido que es especial. El charm Kubbo solo lo hace oficial.',
    className: 'charms-scene--home',
  },
  {
    id: 'always',
    tag: 'Siempre contigo',
    emoji: '🦴💛',
    title: 'Un detalle\nque los une.',
    desc: 'Pequeño en tamaño, enorme en significado. Porque los detalles dicen lo que las palabras no pueden.',
    className: 'charms-scene--always',
  },
]

export const CharmsPresentation = () => {
  return (
    <div className="charms-presentation">
      {SCENES.map((scene, i) => (
        <div key={scene.id} className={`charms-scene-full ${scene.className}`}>
          <div className="charms-scene-full__inner" data-aos="fade-up" data-aos-delay={i * 100}>
            <span className="charms-scene__tag">{scene.tag}</span>
            <span className="charms-scene__emoji">{scene.emoji}</span>
            <h2 className="charms-scene__title">
              {scene.title.split('\n').map((line, j) => (
                <React.Fragment key={j}>{line}<br /></React.Fragment>
              ))}
            </h2>
            <p className="charms-scene__desc">{scene.desc}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
