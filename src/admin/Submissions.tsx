import { useEffect, useId, useState } from 'react'
import { useSearchParams } from 'react-router'
import { AdminPage } from './AdminPage.tsx'
import { api } from './api.ts'

type Submission = {
  id: string
  name: string
  email: string
  phone: string
  message: string | null
  createdAt: string
  area?: string
  hotel?: string | null
  resumeName?: string
  company?: string
  type?: string
}
type Result = { items: Submission[]; total: number; pageSize: number }

const dateFormat = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium', timeStyle: 'short' })

type Props = {
  kind: 'curriculos' | 'parceiros'
  title: string
  empty: string
  count: (total: number) => string
}

/** Lista o que chegou pelos formulários. A busca e as páginas são feitas no banco. */
export function Submissions({ kind, title, empty, count }: Props) {
  const id = useId()
  const [params, setParams] = useSearchParams()
  const search = params.get('busca') ?? ''
  const page = Math.max(1, Math.floor(Number(params.get('pagina'))) || 1)
  const [text, setText] = useState(search)
  const [result, setResult] = useState<Result | null>(null)
  const [failure, setFailure] = useState('')
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let current = true
    const query = new URLSearchParams({ busca: search, pagina: String(page) })
    api<Result>('GET', `${kind}?${query}`).then(
      (next) => {
        if (!current) return
        setResult(next)
        setFailure('')
      },
      (reason: Error) => {
        if (current) setFailure(reason.message)
      },
    )
    return () => {
      current = false
    }
  }, [kind, search, page, version])

  function open(nextPage: number, nextSearch = search) {
    setParams({ ...(nextSearch && { busca: nextSearch }), ...(nextPage > 1 && { pagina: String(nextPage) }) })
  }

  async function remove(item: Submission) {
    if (!window.confirm(`Apagar o envio de ${item.name}? Não dá para desfazer.`)) return
    try {
      await api('DELETE', `${kind}/${item.id}`)
      if (result?.items.length === 1 && page > 1) open(page - 1)
      else setVersion(version + 1)
    } catch (reason) {
      setFailure(reason instanceof Error ? reason.message : 'Não foi possível apagar.')
    }
  }

  const lastPage = result ? Math.max(1, Math.ceil(result.total / result.pageSize)) : 1

  return (
    <AdminPage title={title}>
      <form
        className="search-bar"
        role="search"
        onSubmit={(event) => {
          event.preventDefault()
          open(1, text.trim())
        }}
      >
        <div className="field">
          <label htmlFor={id}>Buscar por nome, contato ou qualquer texto</label>
          <input id={id} type="search" value={text} onChange={(event) => setText(event.target.value)} />
        </div>
        <button className="button" type="submit">
          Buscar
        </button>
        <p role="status">{result && count(result.total)}</p>
      </form>
      {failure && (
        <p role="alert" className="field-error">
          {failure}
        </p>
      )}
      {result?.items.length === 0 && <p>{search ? 'Nada combina com essa busca.' : empty}</p>}
      <ul className="submissions">
        {result?.items.map((item) => (
          <li key={item.id}>
            <div>
              <h2>{item.company ?? item.name}</h2>
              <p>
                {item.company ? `${item.type}, por ${item.name}` : [item.area, item.hotel].filter(Boolean).join(', ')}
              </p>
              <p>{dateFormat.format(new Date(item.createdAt))}</p>
            </div>
            <div>
              <p>
                <a href={`mailto:${encodeURIComponent(item.email)}`}>{item.email}</a>
              </p>
              <p>
                <a href={`tel:${item.phone.replace(/[^\d+]/g, '')}`}>{item.phone}</a>
              </p>
              {item.message && <p className="submission-message">{item.message}</p>}
            </div>
            <div className="submission-actions">
              {item.resumeName && (
                <a className="button" href={`/api/admin/curriculos/${item.id}/arquivo`}>
                  Baixar currículo
                </a>
              )}
              <button type="button" className="quiet-button danger" onClick={() => void remove(item)}>
                Apagar
              </button>
            </div>
          </li>
        ))}
      </ul>
      {lastPage > 1 && (
        <nav className="pages" aria-label="Páginas">
          <button type="button" className="quiet-button" disabled={page <= 1} onClick={() => open(page - 1)}>
            Mais novos
          </button>
          <span>
            Página {page} de {lastPage}
          </span>
          <button type="button" className="quiet-button" disabled={page >= lastPage} onClick={() => open(page + 1)}>
            Mais antigos
          </button>
        </nav>
      )}
    </AdminPage>
  )
}
