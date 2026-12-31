import { EventList } from '../components/EventList.tsx'
import { PageHeader } from '../components/PageHeader.tsx'
import { site } from '../data/site.ts'

export function Events() {
  return (
    <>
      <PageHeader title="Eventos" intro={site.texts.eventsIntro} />
      <div className="wrap section">
        <EventList />
      </div>
    </>
  )
}
