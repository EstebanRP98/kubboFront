import React from 'react'
import Link from 'next/link'

export const MueblesHero = () => {
  return (
    <section className="muebles-hero">
      {/* Decoración derecha */}
      <div className="muebles-hero__deco">
        <span className="muebles-hero__deco-emoji">🐱</span>
      </div>

      <div className="container">
        <div className="row">
          <div className="col-lg-7">
            <div className="muebles-hero__content">

              <span className="muebles-hero__eyebrow" data-aos="fade-down" data-aos-delay="100">
                Kubbo — Muebles para gatos
              </span>

              <h1 className="muebles-hero__title" data-aos="fade-up" data-aos-delay="200">
                Tu hogar,<br />
                <em>su reino.</em>
              </h1>

              <p className="muebles-hero__subtitle" data-aos="fade-up" data-aos-delay="340">
                Repisas y rascadores diseñados para integrarse con tu decoración. Porque el espacio de tu gato no tiene que arruinar el tuyo.
              </p>

              <div className="muebles-hero__ctas" data-aos="fade-up" data-aos-delay="460">
                <Link href="/muebles/catalogo" className="muebles-hero__cta">
                  Conocer modelos
                  <span className="muebles-hero__cta-arrow">→</span>
                </Link>
                {/* Entrada al configurador 3D "Arma tu Mueble" */}
                <Link href="/mueble" className="muebles-hero__cta muebles-hero__cta--outline">
                  Arma tu espacio
                  <span className="muebles-hero__cta-arrow">→</span>
                </Link>
              </div>

            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
