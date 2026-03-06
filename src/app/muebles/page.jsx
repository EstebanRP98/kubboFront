import { Layout } from '@/layouts/Layout'
import { MueblesHero } from '@/components/muebles/MueblesHero'
import { MueblesPresentation } from '@/components/muebles/MueblesPresentation'
import { MueblesCTA } from '@/components/muebles/MueblesCTA'

export const metadata = {
  title: 'Kubbo Muebles — Repisas y rascadores para gatos',
  description:
    'Muebles para gatos que se integran con la decoración de tu hogar. Repisas de pared y rascadores elegantes. Diseñados en Ecuador.',
}

const BENEFITS = [
  {
    icon: '🎨',
    title: 'Diseño que combina',
    desc: 'Cada pieza está pensada para verse bien en tu hogar. No como un accesorio de mascota, sino como parte de tu decoración.',
  },
  {
    icon: '🪵',
    title: 'Materiales premium',
    desc: 'MDF de alta densidad, sisal 100% natural y herrajes de acero. Construidos para durar con el uso diario de tu gato.',
  },
  {
    icon: '🐱',
    title: 'Hecho para ellos',
    desc: 'Superficies antideslizantes, alturas pensadas para gatos y espacios que respetan su instinto natural.',
  },
  {
    icon: '🔧',
    title: 'Instalación simple',
    desc: 'Todo incluido: tornillos, tacos y plantilla. En 15 minutos tienes el mueble listo sin necesitar herramientas especiales.',
  },
]

export default function MueblesPage() {
  return (
    <Layout mainClass="fix" header={3} footer={3} hideNewsLetter={true}>

      {/* 1. Hero */}
      <MueblesHero />

      {/* 2. Beneficios */}
      <section className="muebles-benefits">
        <div className="container">
          <h2 className="muebles-benefits__title" data-aos="fade-up">
            Por qué elegir Kubbo Muebles
          </h2>
          <div className="row g-4">
            {BENEFITS.map((b, i) => (
              <div
                key={b.title}
                className="col-lg-3 col-md-6"
                data-aos="fade-up"
                data-aos-delay={i * 100}
              >
                <div className="muebles-benefit-card">
                  <span className="muebles-benefit-card__icon">{b.icon}</span>
                  <h3 className="muebles-benefit-card__title">{b.title}</h3>
                  <p className="muebles-benefit-card__desc">{b.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Escenas de presentación */}
      <MueblesPresentation />

      {/* 4. CTA → catálogo */}
      <MueblesCTA />

    </Layout>
  )
}
