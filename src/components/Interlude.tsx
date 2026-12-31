import { useReducedMotion, useScroll, useTransform } from 'motion/react'
import * as m from 'motion/react-m'
import { useRef } from 'react'
import { Link } from 'react-router'
import { site } from '../data/site.ts'
import { Icon } from './Icon.tsx'
import { Picture } from './Picture.tsx'

/** A janela começa pequena e cresce com a rolagem até ocupar a tela. */
export function Interlude() {
  const section = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const clipPath = useTransform(
    scrollYProgress,
    [0, 0.65],
    ['inset(14% 36% 14% 36% round 600px)', 'inset(0% 0% 0% 0% round 0px)'],
  )
  const scale = useTransform(scrollYProgress, [0, 0.65], [1.25, 1])
  const opacity = useTransform(scrollYProgress, [0.5, 0.7], [0, 1])

  return (
    <section ref={section} className={reduced ? 'interlude still' : 'interlude'}>
      <div className="interlude-stage">
        <m.div className="fill" style={reduced ? undefined : { clipPath }}>
          <m.div className="fill" style={reduced ? undefined : { scale }}>
            <Picture photo={site.interludePhoto} sizes="100vw" />
          </m.div>
          <div className="fill shade" />
        </m.div>
        <m.div className="interlude-text" style={reduced ? undefined : { opacity }}>
          <h2>{site.texts.interludeTitle}</h2>
          <p>{site.texts.interludeText}</p>
          <Link className="button light" to="/hoteis">
            <Icon name="bed" />
            Escolher um hotel
          </Link>
        </m.div>
      </div>
    </section>
  )
}
