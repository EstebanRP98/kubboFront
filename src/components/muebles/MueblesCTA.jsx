import React from 'react'
import Link from 'next/link'

export const MueblesCTA = () => {
  return (
    <section className="muebles-cta">
      <div className="container position-relative" style={{ zIndex: 2 }}>
        <div className="row justify-content-center">
          <div className="col-lg-8 text-center">

            <span className="muebles-cta__label" data-aos="fade-down" data-aos-delay="100">
              Colección completa
            </span>

            <h2 className="muebles-cta__title" data-aos="fade-up" data-aos-delay="200">
              El mueble perfecto<br />
              <span>está aquí.</span>
            </h2>

            <div data-aos="fade-up" data-aos-delay="340">
              <Link href="/muebles/catalogo" className="muebles-cta__btn">
                Ver todos los modelos →
              </Link>
            </div>

          </div>
        </div>
      </div>
    </section>
  )
}
