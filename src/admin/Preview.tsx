import { useEffect, useRef } from 'react'

type Props = {
  /** Variáveis aplicadas no elemento .site, que ainda não foram salvas. */
  css: string
  /** Classes ligadas ou desligadas no elemento .site. */
  classes?: Record<string, boolean>
  path?: string
}

/** Mostra uma página de verdade do site, com os ajustes ainda não salvos. */
export function Preview({ css, classes, path = '/' }: Props) {
  const frame = useRef<HTMLIFrameElement>(null)

  function paint() {
    const page = frame.current?.contentDocument
    if (!page?.head) return
    const style = page.getElementById('previa') ?? page.head.appendChild(page.createElement('style'))
    style.id = 'previa'
    style.textContent = `.site { ${css} }`
    for (const [name, on] of Object.entries(classes ?? {})) page.querySelector('.site')?.classList.toggle(name, on)
  }
  useEffect(paint)

  return <iframe ref={frame} className="preview" title="Prévia do site" src={`${path}#previa`} onLoad={paint} />
}
