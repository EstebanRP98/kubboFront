import { Layout } from '@/layouts/Layout'
import { CharmsHero } from '@/components/charms/CharmsHero'
import { CharmsPresentation } from '@/components/charms/CharmsPresentation'
import { CharmsCatalog } from '@/components/charms/CharmsCatalog'
import { CharmsCTA } from '@/components/charms/CharmsCTA'

export const metadata = {
  title: 'Kubbo Charms — Accesorios para tu mascota',
  description:
    'Charms únicos para collares de perros y gatos. Diseñados con amor en Ecuador. Hueso, Miel, Arco Iris, Sol y más. Pide el tuyo por WhatsApp.',
}

export default function CharmsPage() {
  return (
    <Layout mainClass="fix" header={3} footer={3} hideNewsLetter={true}>
      {/* 1. Hero — pantalla completa de presentación */}
      <CharmsHero />

      {/* 2. Statement — gancho emocional */}
      <section className="charms-statement">
        <div className="container">
          <p
            className="charms-statement__text"
            data-aos="fade-up"
            data-aos-delay="100"
          >
            No es solo un charm.<br />
            Es su personalidad colgando.
          </p>
          <p
            className="charms-statement__sub"
            data-aos="fade-up"
            data-aos-delay="220"
          >
            Cada diseño cuenta una historia. ¿Cuál es la de tu mascota?
          </p>
        </div>
      </section>

      {/* 3. Presentación cinematic (Apple-style sticky scroll) */}
      <CharmsPresentation />

      {/* 4. Catálogo de productos — llamada al backend */}
      <CharmsCatalog />

      {/* 5. CTA WhatsApp */}
      <CharmsCTA />
    </Layout>
  )
}
