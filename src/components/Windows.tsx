import { useState, type CSSProperties, type ReactNode } from 'react'
import type { Photo } from '../../shared/content.ts'
import { Picture } from './Picture.tsx'

export type WindowItem = {
  key: string
  photo: Photo
  /** Nome na janela. Sem ele, a descrição da foto identifica a janela para quem usa leitor de tela. */
  name?: string
  content?: ReactNode
  /** Liga a foto à do cartão de onde a pessoa veio. */
  transitionName?: string
}

/** Fileira de janelas. A escolhida se abre. Para voltar à primeira, use outro key. */
export function Windows({ items }: { items: WindowItem[] }) {
  const [active, setActive] = useState(items[0]?.key)

  return (
    <ul className="windows">
      {items.map(({ key, photo, name, content, transitionName }, index) => {
        const open = key === active
        return (
          <li
            key={key}
            className={open ? 'window open' : 'window'}
            style={{ '--i': index, viewTransitionName: transitionName } as CSSProperties}
            onPointerEnter={(event) => {
              if (event.pointerType === 'mouse') setActive(key)
            }}
          >
            <Picture photo={photo} sizes="(max-width: 48rem) 100vw, 50vw" priority={index === 0} decorative={Boolean(name)} />
            <button
              type="button"
              aria-expanded={open}
              aria-label={name ?? photo.alt}
              onClick={() => setActive(key)}
            >
              {name && <span>{name}</span>}
            </button>
            {(name || content) && (
              <div className="window-content" inert={!open}>
                {name && <strong>{name}</strong>}
                {content}
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
