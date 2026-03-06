import { Layout } from '@/layouts/Layout'
import { CatalogoCombinado } from '@/components/muebles/CatalogoCombinado'

export const metadata = {
  title: 'Catálogo — Muebles y Charms | Kubbo',
  description:
    'Explora todos los muebles para gatos y Kubbo Charms. Repisas, rascadores y accesorios para tu mascota. Filtra por tipo, estilo y precio.',
}

export default function CatalogoPage() {
  return (
    <Layout mainClass="fix" header={3} footer={3} hideNewsLetter={true}>

      {/* Header del catálogo */}
      <div className="catalogo-header">
        <div className="container">
          <span className="catalogo-header__eyebrow">Kubbo — Colección completa</span>
          <h1 className="catalogo-header__title">Todos los modelos</h1>
          <p className="catalogo-header__sub">
            Muebles para gatos y Charms para collares. Todo en un solo lugar.
          </p>
        </div>
      </div>

      {/* Catálogo con filtros */}
      <CatalogoCombinado />

    </Layout>
  )
}
