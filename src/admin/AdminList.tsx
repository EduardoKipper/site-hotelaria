import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { Photo } from '../../shared/content.ts'
import { Explorer } from '../components/Explorer.tsx'
import { Picture } from '../components/Picture.tsx'
import { AdminPage } from './AdminPage.tsx'

type ListItem = { slug: string; title: string; detail: string; photo: Photo }

type Props = {
  kind: string
  title: string
  addLabel: string
  searchLabel: string
  filterKey: string
  filterLabel: string
  allLabel: string
  options: ReactNode
  count: (total: number) => string
  search: (text: string, filter: string) => ListItem[]
}

export function AdminList({ kind, title, addLabel, options, ...explorer }: Props) {
  return (
    <AdminPage
      title={title}
      action={
        <Link className="button" to={`/${kind}/novo`}>
          {addLabel}
        </Link>
      }
    >
      <Explorer
        {...explorer}
        placeholder=""
        pageSize={50}
        render={(visible) => (
          <ul className="admin-list">
            {visible.map((item) => (
              <li key={item.slug}>
                <Link to={`/${kind}/editar/${item.slug}`}>
                  <span className="thumb">
                    <Picture photo={item.photo} sizes="4rem" decorative />
                  </span>
                  <span>
                    <strong>{item.title}</strong>
                    <span>{item.detail}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      >
        {options}
      </Explorer>
    </AdminPage>
  )
}
