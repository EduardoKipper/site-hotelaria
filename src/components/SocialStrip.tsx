import { destinations } from '../data/catalog.ts'
import { site } from '../data/site.ts'
import { Picture } from './Picture.tsx'

const PHOTOS = 10

// As fotos das redes e as dos destinos, sem repetir. Com poucas fotos, a volta se repete até encher a tela.
const photos = [
  ...new Map([...site.social, ...destinations].map(({ photo }) => [photo.src, photo])).values(),
].slice(0, PHOTOS)
const round = Array.from({ length: Math.max(PHOTOS, photos.length) }, (_, index) => photos[index % photos.length])

/** Convite para as redes sociais, com uma fita de fotos que anda sem parar. */
export function SocialStrip() {
  return (
    <section className="social">
      <div className="wrap social-top">
        <div>
          <h2>{site.texts.socialTitle}</h2>
          <p>{site.texts.socialText}</p>
        </div>
        <ul className="social-links">
          {site.social.map((link) => (
            <li key={link.name}>
              <a className="button" href={link.url} target="_blank" rel="noreferrer" title={link.handle}>
                {link.name}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="social-strip" aria-hidden="true">
        {[...round, ...round].map((photo, index) => (
          <div key={index}>
            <Picture photo={photo} sizes="13rem" decorative />
          </div>
        ))}
      </div>
    </section>
  )
}
