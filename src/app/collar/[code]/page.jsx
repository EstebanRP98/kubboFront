import CollarSummaryView from '@/components/collar/CollarSummaryView'

export const metadata = {
  title: 'Tu Pedido | MyKubbo',
}

export default function CollarCodePage({ params }) {
  return <CollarSummaryView code={params.code} />
}
