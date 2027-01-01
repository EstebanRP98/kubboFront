import { Layout } from '@/layouts/Layout'
import MuebleSummaryView from '@/components/mueble/MuebleSummaryView'

export const metadata = {
  title: 'Tu Pedido de Mueble | MyKubbo',
}

export default async function MuebleCodePage({ params }) {
  const { code } = await params
  return (
    <Layout header={1} footer={1}>
      <MuebleSummaryView code={code} />
    </Layout>
  )
}
