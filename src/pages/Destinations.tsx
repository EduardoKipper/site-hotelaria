import { DestinationList } from '../components/DestinationList.tsx'
import { PageHeader } from '../components/PageHeader.tsx'
import { site } from '../data/site.ts'

export function Destinations() {
  return (
    <>
      <PageHeader title="Destinos" intro={site.texts.destinationsIntro} />
      <DestinationList withPhoto />
    </>
  )
}
