import { DestinationList } from '../components/DestinationList.tsx'
import { site } from '../data/site.ts'

export function Home() {
  return (
    <>
      <h1>{site.texts.homeTitle}</h1>
      <p>{site.texts.homeIntro}</p>
      <DestinationList />
      <section>
        <h2>{site.texts.socialTitle}</h2>
        <p className="actions">
          {site.social.map((item) => (
            <a key={item.name} className="button" href={item.url} target="_blank" rel="noreferrer">
              {item.name}
            </a>
          ))}
        </p>
      </section>
    </>
  )
}
