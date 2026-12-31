import { HotelGrid } from '../components/HotelGrid.tsx'
import { PageHeader } from '../components/PageHeader.tsx'
import { hotels } from '../data/hotels.ts'
import { site } from '../data/site.ts'

export function Hotels() {
  return (
    <>
      <PageHeader title="Hotéis" intro={site.texts.hotelsIntro} />
      <div className="wrap section">
        <HotelGrid hotels={hotels} />
      </div>
    </>
  )
}
