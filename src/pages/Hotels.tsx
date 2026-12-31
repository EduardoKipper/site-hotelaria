import { HotelExplorer } from '../components/HotelExplorer.tsx'
import { PageHeader } from '../components/PageHeader.tsx'
import { site } from '../data/site.ts'

export function Hotels() {
  return (
    <>
      <PageHeader title="Hotéis" intro={site.texts.hotelsIntro} />
      <div className="wrap section">
        <HotelExplorer />
      </div>
    </>
  )
}
