import type { ReactNode } from 'react'
import type { Photo } from '../../shared/content.ts'
import { PageHeader } from './PageHeader.tsx'
import { ParallaxPhoto } from './ParallaxPhoto.tsx'

type Props = { title: string; intro: string; photo: Photo; children: ReactNode }

export function FormPage({ title, intro, photo, children }: Props) {
  return (
    <>
      <PageHeader title={title} intro={intro} />
      <div className="wrap section form-page">
        <ParallaxPhoto photo={photo} sizes="(max-width: 60rem) 1px, 35vw" />
        {children}
      </div>
    </>
  )
}
