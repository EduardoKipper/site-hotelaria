import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'

type Props<T> = {
  /** Nome do filtro no endereço, como "destino" em /hoteis?destino=gramado. */
  filterKey: string
  filterLabel: string
  allLabel: string
  /** Opções do filtro. */
  children: ReactNode
  searchLabel: string
  placeholder: string
  pageSize: number
  search: (text: string, filter: string) => T[]
  count: (total: number) => string
  render: (visible: T[], total: number) => ReactNode
}

/** Busca, filtro e lista em partes. O estado fica no endereço, para voltar ou compartilhar do mesmo ponto. */
export function Explorer<T>(props: Props<T>) {
  const { filterKey, pageSize, count } = props
  const id = useId()
  const [params, setParams] = useSearchParams()
  const urlText = params.get('busca') ?? ''
  const [text, setText] = useState(urlText)
  const lastWritten = useRef(urlText)
  const filter = params.get(filterKey) ?? ''
  const pages = Math.max(1, Math.floor(Number(params.get('paginas'))) || 1)

  const found = props.search(text, filter)
  const visible = found.slice(0, pages * pageSize)
  const remaining = found.length - visible.length

  function update(changes: Record<string, string>) {
    setParams(
      (current) => {
        for (const [key, value] of Object.entries(changes)) {
          if (value) current.set(key, value)
          else current.delete(key)
        }
        return current
      },
      { replace: true, preventScrollReset: true },
    )
  }

  // O campo responde na hora, e o endereço acompanha quando a pessoa para de digitar.
  useEffect(() => {
    if (text === lastWritten.current) return
    const timer = setTimeout(() => {
      lastWritten.current = text
      update({ busca: text, paginas: '' })
    }, 300)
    return () => clearTimeout(timer)
  })

  // Se o endereço mudou por outro caminho, como um link ou o botão voltar, o campo acompanha.
  useEffect(() => {
    if (urlText === lastWritten.current) return
    lastWritten.current = urlText
    setText(urlText)
  }, [urlText])

  function clear() {
    lastWritten.current = ''
    setText('')
    update({ busca: '', [filterKey]: '', paginas: '' })
  }

  return (
    <>
      <form className="explorer-bar" role="search" onSubmit={(event) => event.preventDefault()}>
        <div className="field">
          <label htmlFor={`${id}-text`}>{props.searchLabel}</label>
          <input
            id={`${id}-text`}
            type="search"
            placeholder={props.placeholder}
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor={`${id}-filter`}>{props.filterLabel}</label>
          <select
            id={`${id}-filter`}
            value={filter}
            onChange={(event) => update({ [filterKey]: event.target.value, paginas: '' })}
          >
            <option value="">{props.allLabel}</option>
            {props.children}
          </select>
        </div>
        <p role="status">{count(found.length)}</p>
      </form>

      {found.length === 0 ? (
        <div className="explorer-empty">
          <p>Nada combina com essa busca. Tente outra palavra ou limpe os filtros.</p>
          <button className="button" type="button" onClick={clear}>
            Limpar busca
          </button>
        </div>
      ) : (
        props.render(visible, found.length)
      )}

      {remaining > 0 && (
        <p className="explorer-more">
          <button className="button" type="button" onClick={() => update({ paginas: String(pages + 1) })}>
            Mostrar mais {count(Math.min(remaining, pageSize))}
          </button>
        </p>
      )}
    </>
  )
}
