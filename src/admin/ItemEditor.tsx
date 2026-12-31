import { useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import type { Errors } from '../../shared/forms.ts'
import { AdminPage } from './AdminPage.tsx'
import { api } from './api.ts'
import { useContent } from './content.ts'
import { EditForm, type Change } from './EditForm.tsx'

type Props<T> = {
  kind: 'hoteis' | 'destinos' | 'eventos'
  /** Nome do tipo no meio de uma frase, como "hotel". */
  noun: string
  items: (T & { slug: string })[]
  blank: T
  title: (item: T) => string
  publicPath?: (slug: string) => string
  children: (draft: T, change: Change<T>, errors: Errors) => ReactNode
}

/** Cria ou edita um item. A lista de cada tipo leva até aqui. */
export function ItemEditor<T extends object>({ kind, noun, items, blank, title, publicPath, children }: Props<T>) {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { reload } = useContent()
  const [failure, setFailure] = useState('')
  const item = items.find((candidate) => candidate.slug === slug)

  if (slug && !item) {
    return (
      <AdminPage title="Item não encontrado">
        <p>
          Ele pode ter sido apagado. <Link to={`/${kind}`}>Voltar para a lista</Link>
        </p>
      </AdminPage>
    )
  }

  async function remove() {
    if (!item || !window.confirm(`Apagar "${title(item)}"? Não dá para desfazer.`)) return
    try {
      await api('DELETE', `${kind}/${item.slug}`)
      await navigate(`/${kind}`)
      await reload()
    } catch (reason) {
      setFailure(reason instanceof Error ? reason.message : 'Não foi possível apagar.')
    }
  }

  return (
    <AdminPage
      title={item ? title(item) : `Incluir ${noun}`}
      action={
        item && publicPath ? (
          <a href={publicPath(item.slug)} target="_blank" rel="noreferrer">
            Ver no site
          </a>
        ) : null
      }
    >
      <EditForm<T>
        key={slug ?? 'novo'}
        initial={item ?? blank}
        submitLabel={item ? 'Salvar' : `Incluir ${noun}`}
        save={async (draft) => {
          await api(item ? 'PUT' : 'POST', item ? `${kind}/${item.slug}` : kind, draft)
          await reload()
        }}
        onSaved={() => {
          if (!item) void navigate(`/${kind}`)
        }}
        extra={
          item && (
            <button type="button" className="quiet-button danger" onClick={remove}>
              Apagar {noun}
            </button>
          )
        }
      >
        {children}
      </EditForm>
      {failure && (
        <p role="alert" className="field-error">
          {failure}
        </p>
      )}
    </AdminPage>
  )
}
