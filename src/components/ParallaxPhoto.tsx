import { useReducedMotion, useScroll, useTransform } from 'motion/react'
import * as m from 'motion/react-m'
import { useRef } from 'react'
import type { Photo } from '../../shared/content.ts'
import { Picture } from './Picture.tsx'

type Props = { photo: Photo; sizes: string; className?: string; priority?: boolean }

/** A foto é mais alta que a moldura e desliza dentro dela com a rolagem. */
export function ParallaxPhoto({ photo, sizes, className = '', priority }: Props) {
  const frame = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: frame, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-8%', '8%'])

  return (
    <div ref={frame} className={`frame ${className}`}>
      <m.div className="frame-inner" style={{ y: reduced ? 0 : y }}>
        <Picture photo={photo} sizes={sizes} priority={priority} />
      </m.div>
    </div>
  )
}
