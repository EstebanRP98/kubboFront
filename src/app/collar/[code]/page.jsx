import CollarSummaryView from '@/components/collar/CollarSummaryView'

export const metadata = {
  title: 'Tu Pedido | MyKubbo',
}

export default async function CollarCodePage({ params }) {
  const { code } = await params
  return <CollarSummaryView code={code} />
}
