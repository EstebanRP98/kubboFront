import { Store } from '@/app/Store'
import LibraryGallery from '@/components/inspirate/LibraryGallery'

export const metadata = {
  title: 'Inspírate con MyKubbo | MyKubbo',
  description: 'Ideas de espacios para gatos armados con muebles MyKubbo. Elige uno y personalízalo a tu gusto.',
}

export default function InspiratePage() {
  return (
    <Store>
      <LibraryGallery />
    </Store>
  )
}
