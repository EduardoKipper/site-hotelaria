import { DestinationList } from '../components/DestinationList.tsx'
import { DestinationWindows } from '../components/DestinationWindows.tsx'
import { Interlude } from '../components/Interlude.tsx'
import { SocialWindows } from '../components/SocialWindows.tsx'
import { site } from '../data/site.ts'

export function Home() {
  return (
    <>
      <title>{site.brand}</title>
      <div className="hero">
        <div className="hero-text">
          <h1>{site.texts.homeTitle}</h1>
          <p>{site.texts.homeIntro}</p>
        </div>
        <DestinationWindows />
      </div>
      <DestinationList />
      <Interlude />
      <SocialWindows />
    </>
  )
}
