import { Layout } from '@/layouts/Layout'
import MuebleConfigurator from '@/components/mueble/MuebleConfigurator'

export const metadata = {
  title: 'Arma tu Mueble | MyKubbo',
  description: 'Diseña cómo quedarían las repisas colgantes para gato en tu pared antes de pedirlas.',
}

export default function MueblePage() {
  return (
    <Layout header={1} footer={1}>
      <MuebleConfigurator />
    </Layout>
  )
}
