import MuebleSummaryView from '@/components/mueble/MuebleSummaryView'

export const metadata = {
  title: 'Tu Pedido de Mueble | MyKubbo',
}

export default function MuebleCodePage({ params }) {
  return <MuebleSummaryView code={params.code} />
}
