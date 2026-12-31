import { useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
import * as m from 'motion/react-m'
import { useRef } from 'react'
import { site } from '../data/site.ts'
import type { SocialLink } from '../../shared/content.ts'
import { Picture } from './Picture.tsx'

const distances = [70, -50, 110]

function SocialWindow({ link, index, progress }: { link: SocialLink; index: number; progress: MotionValue<number> }) {
  const reduced = useReducedMotion()
  const distance = distances[index % distances.length]
  const y = useTransform(progress, [0, 1], [distance, -distance])

  return (
    <m.li style={{ y: reduced ? 0 : y }}>
      <a href={link.url} target="_blank" rel="noreferrer">
        <Picture photo={link.photo} sizes="(max-width: 48rem) 70vw, 25vw" decorative />
        <span className="social-label">
          <strong>{link.name}</strong>
          {link.handle}
        </span>
      </a>
    </m.li>
  )
}

export function SocialWindows() {
  const section = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: section, offset: ['start end', 'end start'] })

  return (
    <section ref={section} className="social wrap">
      <div className="social-text">
        <h2>{site.texts.socialTitle}</h2>
        <p>{site.texts.socialText}</p>
      </div>
      <ul className="social-windows">
        {site.social.map((link, index) => (
          <SocialWindow key={link.name} link={link} index={index} progress={scrollYProgress} />
        ))}
      </ul>
    </section>
  )
}
