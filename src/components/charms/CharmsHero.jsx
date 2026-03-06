'use client'

import React from 'react'

export const CharmsHero = () => {
  return (
    <section className="charms-hero">
      {/* Partículas flotantes decorativas */}
      <span className="charms-hero__float">🦴</span>
      <span className="charms-hero__float">🌈</span>
      <span className="charms-hero__float">☀️</span>
      <span className="charms-hero__float">🍯</span>

      <div className="container position-relative" style={{ zIndex: 2 }}>
        <div className="row justify-content-center">
          <div className="col-lg-10">

            <span className="charms-hero__eyebrow" data-aos="fade-down" data-aos-delay="100">
              Kubbo — Nueva Colección
            </span>

            <h1 className="charms-hero__title" data-aos="fade-up" data-aos-delay="200">
              Kubbo <span>Charms</span>
            </h1>

            <p className="charms-hero__subtitle" data-aos="fade-up" data-aos-delay="350">
              El accesorio que tu peludo merece. Diseñados para gatos y perros que lo tienen todo.
            </p>

          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="charms-hero__scroll">
        <span>Descubrir</span>
        <div className="charms-hero__scroll-line" />
      </div>
    </section>
  )
}
