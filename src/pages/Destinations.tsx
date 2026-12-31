import { DestinationExplorer } from '../components/DestinationExplorer.tsx'
import { PageHeader } from '../components/PageHeader.tsx'
import { site } from '../data/site.ts'

export function Destinations() {
  return (
    <>
      <PageHeader title="Destinos" intro={site.texts.destinationsIntro} />
      <div className="wrap section">
        <DestinationExplorer />
      </div>
    </>
  )
}
